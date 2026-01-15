"""
Robust screen monitor (verbose). Use TEST_MODE=True to force an alert immediately for debugging.
Saves logs to screen_monitor.log

Behavior:
- Samples screen at SAMPLE_FPS
- Resizes image to efficient size (e.g. 640x...)
- Puts image into a Queue
- Worker thread picks up image, runs NudeNet
- If unsafe, sends email (async) + local alert
"""

import os
import sys
import time
import tempfile
import mimetypes
import ssl
import smtplib
import platform
import traceback
from pathlib import Path
from email.message import EmailMessage
import threading
import queue
import logging
import json

# Ensure repo root is in sys.path
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

try:
    from email_system.email_manager import EmailManager
except ImportError:
    try:
        from components.email_system.email_manager import EmailManager
    except ImportError:
        EmailManager = None

import numpy as np
import cv2
import mss
import tkinter as tk
from tkinter import messagebox

# optional winsound for Windows bell
try:
    import winsound
except Exception:
    winsound = None

# third-party detectors
try:
    from nudenet import NudeDetector
except Exception:
    NudeDetector = None

try:
    from deepface import DeepFace
except Exception:
    DeepFace = None

# ---------------- CONFIG ----------------
LOGFILE = "screen_monitor.log"
# Dual logging: file for details + console for critical events
logger_nudity = logging.getLogger('nudity_detection')
logger_nudity.setLevel(logging.INFO)

# File handler for all events
file_handler = logging.FileHandler(LOGFILE, encoding="utf-8")
file_handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(message)s"))
logger_nudity.addHandler(file_handler)

# Console handler for critical events only
console_handler = logging.StreamHandler()
console_handler.setLevel(logging.WARNING)  # Only WARNING and above
console_handler.setFormatter(logging.Formatter("[NUDITY] %(message)s"))
logger_nudity.addHandler(console_handler)

SAMPLE_FPS = 10.0                # Capture speed
DETECT_RESIZE = (640, 480)       # Resize for detection speed (W, H)
CONF_THRESHOLD = 0.30  # Default sensitivity
MIN_BBOX_AREA_FRAC = 0.003       # Lowered to 0.3% of screen
COOLDOWN_SECONDS = 30            # seconds between alerts
RUN_GENDER_ON_SUSPICIOUS = False # DISABLED for speed
SCREEN_REGION = None             # None -> primary monitor

# Email config
EMAIL_CONFIG = {
    "enable": True,
    "username": os.getenv("MAIL_USERNAME", "cyberowl19@gmail.com").strip(),
    "password": os.getenv("MAIL_PASSWORD", "yndj pnhv bnbi sucd").replace(" ", ""),
    "to_addrs": [os.getenv("ALERT_EMAIL_TO", "")],
}

# Global Email Manager instance
email_manager = None
if EmailManager:
    email_manager = EmailManager(
        email_user=EMAIL_CONFIG["username"],
        email_pass=EMAIL_CONFIG["password"]
    )

MAX_EMAILS_BEFORE_POPUP = 3
BELL_REPEAT = 4
BELL_INTERVAL_SECONDS = 0.5
TEST_MODE = False

# keywords
FEMALE_UNSAFE = [
    'breast_exposed', 'nipple', 'areola', 'vagina', 'labia',
    'butt_exposed', 'buttocks_exposed', 'pubic', 'female_genitalia', 'anus'
]

MALE_UNSAFE = [
    'penis_exposed', 'penis', 'scrotum', 'male_genital', 'pubic',
    'butt_exposed', 'buttocks_exposed', 'male_genitalia', 'anus'
]

# ----------------------------------------
detector = None

def log(msg, level="info"):
    if level == "info":
        logger_nudity.info(msg)
    elif level == "warning":
        logger_nudity.warning(msg)
    elif level == "error":
        logger_nudity.error(msg)
    else:
        logger_nudity.debug(msg)

# Removed manual HTML generator (Using centralized EmailManager templates)

# ---------------- CORE LOGIC ----------------

def init_detector():
    global detector
    if detector is None:
        if NudeDetector is None:
            log("nudenet import failed", "error")
            raise RuntimeError("nudenet is not available")
        try:
            # We assume NudeDetector can handle file paths by default.
            detector = NudeDetector()
            log("NudeDetector initialized")
        except Exception as e:
            log(f"Failed to initialize NudeDetector: {e}", "error")
            raise
    return detector

def parse_nude_detections(detections, image_shape=None):
    out = []
    h = w = None
    if image_shape:
        h, w = image_shape[:2]
    
    if isinstance(detections, list):
        for item in detections:
            label = item.get('class') or item.get('label') or ""
            score = float(item.get('score') or item.get('confidence') or 0.0)
            box = item.get('box') or item.get('bbox')
            
            area_frac = None
            if box and len(box) >= 4 and w and h:
                # box format usually [x, y, w, h] or [x1, y1, x2, y2] depends on model
                # NudeNet often uses [x, y, w, h]. Use abs to be safe.
                bw = abs(box[2])
                bh = abs(box[3])
                area_frac = (bw * bh) / (w * h)
            
            out.append((str(label).lower(), score, area_frac, item))
    
    elif isinstance(detections, dict):
        # legacy/test mode format
        for k, v in detections.items():
            out.append((str(k).lower(), float(v), None, {k: v}))
            
    return out

def decide_safe_or_not(parsed_detections):
    # Combine lists for check
    unsafe_kw = set(FEMALE_UNSAFE + MALE_UNSAFE)
    unsafe_kw = {kw.lower() for kw in unsafe_kw}
    
    log(f"DEBUG: Checking {len(parsed_detections)} detections against {len(unsafe_kw)} unsafe keywords", "info")
    log(f"DEBUG: Unsafe keywords: {sorted(list(unsafe_kw))}", "info")
    
    reasons = []
    for label, score, area_frac, raw in parsed_detections:
        label_lower = label.lower()
        log(f"DEBUG: Processing label='{label_lower}', score={score:.3f}, area={area_frac}", "info")
        
        # skip SAFE tags or filtered tags
        if 'cover' in label_lower or 'safe' in label_lower:
            log(f"DEBUG: Skipped (safe/cover tag): {label}", "info")
            continue
            
        # skip tiny detections
        if area_frac is not None and area_frac < MIN_BBOX_AREA_FRAC:
            log(f"DEBUG: Skipped (too small): {label}, area={area_frac:.5f} < {MIN_BBOX_AREA_FRAC}", "info")
            continue
            
        if score >= CONF_THRESHOLD:
            # Check for generic "exposed" or specific keywords
            matched = False
            matched_kw = None
            for kw in unsafe_kw:
                if kw in label_lower:
                    matched = True
                    matched_kw = kw
                    break
            if not matched and 'exposed' in label_lower:
                matched = True
                matched_kw = 'exposed (generic)'
            
            if matched:
                reasons.append((label, score, area_frac))
                log(f"✓ UNSAFE DETECTED: '{label}' matched keyword '{matched_kw}' (score={score:.2f})", "warning")
            else:
                log(f"✗ No match for '{label}' (score={score:.2f}) - not in unsafe list", "warning")
        else:
            log(f"DEBUG: Score too low: {label}, score={score:.3f} < {CONF_THRESHOLD}", "info")
                
    is_safe = (len(reasons) == 0)
    log(f"DEBUG: Final result: is_safe={is_safe}, reasons={len(reasons)}", "warning")
    return is_safe, reasons

def pretty_reasons(reasons):
    return "; ".join([f"{lab}:{sc:.2f}" + (f"({af:.1%})" if af else "") for lab,sc,af in reasons])

def take_screenshot(region=None):
    try:
        with mss.mss() as s:
            if region:
                img = s.grab(region)
            else:
                monitor = s.monitors[1]
                img = s.grab(monitor)
            arr = np.array(img)
            bgr = arr[..., :3] # BGRA -> BGR
            return bgr
    except Exception as e:
        log(f"Screenshot failed: {e}", "error")
        raise

def save_temp_jpg_from_bgr(bgr_image):
    fd, tmp_path = tempfile.mkstemp(suffix=".jpg")
    os.close(fd)
    # Write at somewhat lower quality for speed if needed, but default is fine
    cv2.imwrite(tmp_path, bgr_image)
    return tmp_path

# ---------------- ACTIONS ----------------

def send_email_alert(screenshot_path, reasons_text):
    if not email_manager or not EMAIL_CONFIG.get("enable", False):
        return False, "disabled/not_initialized"

    to_addrs = EMAIL_CONFIG.get("to_addrs", [])
    if not to_addrs or not any(to_addrs):
        return False, "no_recipients"

    try:
        when = time.strftime("%Y-%m-%d %H:%M:%S", time.localtime())
        subject = f"ALERT: Unsafe Screen Content Detected - {when}"
        
        # We use the first recipient for simplicity or loop if needed
        # EmailManager currently takes one recipient in send_email
        success = email_manager.send_email(
            recipient=to_addrs[0],
            subject=subject,
            template_name="nude_content_detected.html",
            placeholders={
                "reasons": reasons_text,
                "report_url": "#" # Placeholder
            },
            image_path=screenshot_path,
            image_cid="nude_evidence",
            urgent=True
        )
        return success, "sent" if success else "failed"

    except Exception as e:
        log(f"Email send failed: {e}", "error")
        return False, str(e)

def local_alert_popup_and_ring(reason_text):
    def ring():
        for _ in range(BELL_REPEAT):
            try:
                if winsound:
                    # Generic beep or file if you have one
                    winsound.MessageBeep(winsound.MB_ICONHAND)
                else:
                    print('\a', end='', flush=True)
            except:
                pass
            time.sleep(BELL_INTERVAL_SECONDS)

    t = threading.Thread(target=ring, daemon=True)
    t.start()

    try:
        root = tk.Tk()
        root.withdraw()
        # Keep it top level
        root.attributes("-topmost", True)
        messagebox.showwarning("TOXI GUARD ALERT", f"Unsafe content detected:\n\n{reason_text}")
        root.destroy()
    except:
        pass

# ---------------- ASYNC WORKER ----------------

# Queue items: (timestamp, resized_bgr_image, full_res_bgr_image_or_None)
frame_queue = queue.Queue(maxsize=2)
result_queue = queue.Queue()

def detection_worker(on_alert=None):
    """Consumes frames, runs detection, triggers alerts."""
    log("Detection worker started.")
    print("[NUDITY DETECTION] Worker thread started", flush=True)
    try:
        init_detector() # Init once
        print("[NUDITY DETECTION] NudeDetector initialized and ready", flush=True)
    except Exception as e:
        log(f"Detector init failed: {e}. Worker exiting.", "error")
        print(f"[NUDITY DETECTION] ERROR: {e}", flush=True)
        return

    emails_sent = 0
    last_alert_time = 0

    while True:
        try:
            item = frame_queue.get(timeout=2.0)
        except queue.Empty:
            continue
            
        if item is None: # Sentinel
            break
            
        timestamp, small_bgr, full_bgr = item
        
        # 1. Save small to temp file for NudeNet
        tmp_path = save_temp_jpg_from_bgr(small_bgr)
        
        try:
            # 2. Detect
            start_t = time.time()
            detections = detector.detect(tmp_path)
            lat = (time.time() - start_t) * 1000
            
            # log(f"Inference latency: {lat:.1f}ms") 
            
            parsed = parse_nude_detections(detections, image_shape=small_bgr.shape)
            is_safe, reasons = decide_safe_or_not(parsed)
            
            if not is_safe:
                now = time.time()
                # Cooldown check
                if (now - last_alert_time) > COOLDOWN_SECONDS:
                    reason_str = pretty_reasons(reasons)
                    log(f"⚠️  ALERT TRIGGERED: {reason_str}", "warning")  # This will also print to console
                    print(f"[NUDITY DETECTION] ⚠️  ALERT: {reason_str}", flush=True)
                    
                    # ALERT LOGIC
                    # If we have the full image, save IT for the email/report
                    if full_bgr is not None:
                        # Overwrite temp with full res for the email report
                        cv2.imwrite(tmp_path, full_bgr)
                        
                    # Send async email
                    if emails_sent < MAX_EMAILS_BEFORE_POPUP:
                        # thread handled
                        threading.Thread(target=send_email_safe, args=(tmp_path, reason_str)).start()
                        emails_sent += 1
                        # Do NOT unlink tmp_path here, the thread needs it. 
                        tmp_path = None 

                    # Trigger Callback
                    if on_alert:
                        try:
                            # Pass processed reasons and potentially the full image path if we saved it?
                            # We don't have a persistent URL for the image yet unless we move it.
                            # For dashboard integration, we mainly need the metadata.
                            on_alert(reasons)
                        except Exception as e:
                            log(f"Callback error: {e}", "error")

                    else:
                        local_alert_popup_and_ring(reason_str)
                        if tmp_path: os.unlink(tmp_path)
                        tmp_path = None
                        
                    last_alert_time = now
                else:
                    # Cooling down
                    if tmp_path: os.unlink(tmp_path)
                    tmp_path = None
            else:
                # Safe
                if tmp_path: os.unlink(tmp_path)
                tmp_path = None
                
        except Exception as e:
            log(f"Detection error: {e}", "error")
            if tmp_path and os.path.exists(tmp_path):
                try: os.unlink(tmp_path)
                except: pass
        finally:
            frame_queue.task_done()

def send_email_safe(path, text):
    try:
        res, info = send_email_alert(path, text)
        log(f"Email result: {res} ({info})")
    finally:
        if path and os.path.exists(path):
            try: os.unlink(path)
            except: pass

def monitor_screen_forever(stop_flag=None, on_alert=None):
    log("Starting Optimized Monitor (Async + Resize)")
    print("[NUDITY DETECTION] Screen monitoring started (10 FPS, 640x480 resize, threshold=0.30)", flush=True)
    
    # Start worker
    t = threading.Thread(target=detection_worker, args=(on_alert,), daemon=True)
    t.start()
    
    # Capture loop
    with mss.mss() as s:
        # Pre-calculate monitor
        monitor = s.monitors[0] if len(s.monitors) == 1 else s.monitors[1]
        
        while True:
            # Check stop signal
            if stop_flag and stop_flag.is_set():
                log("Stop signal received. Exiting monitor loop.")
                break
            
            cycle_start = time.time()
            
            try:
                # 1. Grab
                img = s.grab(monitor)
                full_bgr = np.array(img)[..., :3]
                
                # 2. Resize
                small_bgr = cv2.resize(full_bgr, DETECT_RESIZE)
                
                # 3. Queue (Non-blocking put, drop if full)
                try:
                    # Put both. 
                    frame_queue.put_nowait((time.time(), small_bgr, full_bgr))
                except queue.Full:
                    # Drop frame if processing is too slow
                    pass
                
            except Exception as e:
                log(f"Capture loop error: {e}", "error")
                time.sleep(1)
            
            # Sleep to maintain FPS
            elapsed = time.time() - cycle_start
            target = 1.0 / SAMPLE_FPS
            if elapsed < target:
                time.sleep(target - elapsed)

if __name__ == "__main__":
    monitor_screen_forever()