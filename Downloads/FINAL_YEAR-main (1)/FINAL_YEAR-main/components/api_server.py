"""
TOXI GUARD - Real-time Abuse Detection API Server
Flask API server that exposes real-time abuse detection to Flutter frontend
"""

# print("Starting TOXI GUARD API Server...", flush=True)

from flask import Flask, jsonify, request
from flask_cors import CORS
import threading
import time
import os
import sys
from datetime import datetime
from collections import deque
from concurrent.futures import ThreadPoolExecutor
import sqlite3
import hashlib
from collections import deque
from concurrent.futures import ThreadPoolExecutor
import logging
import random
import string
from werkzeug.utils import secure_filename
from flask import send_from_directory
from dotenv import load_dotenv

# Import Email System
try:
    from email_system.email_manager import EmailManager
except ImportError:
    # Handle case where it might be imported differently depending on run context
    from components.email_system.email_manager import EmailManager

load_dotenv()

UPLOAD_FOLDER = os.path.abspath('uploads')
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER
CORS(app)  # Enable CORS for Flutter web/mobile
try:
    from test8 import (
        setup_nltk_and_model, predict_toxicity, ALERT_BUFFER,
        ALERT_LOCK, ALERT_EMAIL_TO, ALERT_EMAIL_FROM, ALERT_EMAIL_PASS,
        _send_alert_email, seconds_to_srt_time
    )
    import Call # Import Nudity Detection Module
    DETECTION_AVAILABLE = True
except Exception as e:
    # print(f"Warning: Could not import detection modules: {e}")
    DETECTION_AVAILABLE = False

# Configure logging - SUPPRESS EVERYTHING EXCEPT ERRORS
logging.getLogger('werkzeug').setLevel(logging.ERROR)
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)




# Database setup
DB_NAME = 'users.db'

def init_db():
    try:
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        c.execute('''
            CREATE TABLE IF NOT EXISTS users (
                email TEXT PRIMARY KEY,
                password TEXT NOT NULL,
                name TEXT,
                secret_code TEXT,
                google_id TEXT UNIQUE,
                profile_pic TEXT,
                auth_provider TEXT DEFAULT 'email'
            )
        ''')
        # Admin trapdoor removed for security
        
        # Migrations for existing tables
        try:
            c.execute("ALTER TABLE users ADD COLUMN google_id TEXT UNIQUE")
        except: pass
        try:
            c.execute("ALTER TABLE users ADD COLUMN profile_pic TEXT")
        except: pass
        try:
            c.execute("ALTER TABLE users ADD COLUMN auth_provider TEXT DEFAULT 'email'")
        except: pass
        
        # Migrations for existing tables
        try:
            c.execute("ALTER TABLE users ADD COLUMN google_id TEXT UNIQUE")
        except: pass
        try:
            c.execute("ALTER TABLE users ADD COLUMN profile_pic TEXT")
        except: pass
        try:
            c.execute("ALTER TABLE users ADD COLUMN auth_provider TEXT DEFAULT 'email'")
        except: pass
        
        # Ensure profile fields exist
        for col in ['name', 'phone', 'country', 'age', 'parent_email']:
            try:
                c.execute(f"ALTER TABLE users ADD COLUMN {col} TEXT")
            except: pass

        
        # OTP Table for password reset
        c.execute('''
            CREATE TABLE IF NOT EXISTS otp_codes (
                email TEXT PRIMARY KEY,
                otp TEXT NOT NULL,
                created_at REAL NOT NULL
            )
        ''')
        
        # Feedback Table
        c.execute('''
            CREATE TABLE IF NOT EXISTS feedback (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_email TEXT NOT NULL,
                message TEXT,
                rating REAL,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_email) REFERENCES users(email)
            )
        ''')


        # Detection History Table
        c.execute('''
            CREATE TABLE IF NOT EXISTS detection_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp TEXT NOT NULL,
                source TEXT,
                label TEXT,
                score REAL,
                latency_ms REAL,
                matched INTEGER,
                sentence TEXT,
                type TEXT
            )
        ''')

        conn.commit()
        conn.close()
    except Exception as e:
        logger.error(f"Database init failed: {e}")

# Global state for monitoring
monitoring_state = {
    'running': False,
    'start_time': None,
    'monitor_thread': None,
    'nudity_thread': None,      # New Nudity Thread
    'nudity_stop_event': None,  # New Stop Event
    'alerts': deque(maxlen=500),  # Keep last 500 alerts
    'transcripts': deque(maxlen=1000),  # Keep last 1000 transcripts
    'models_loaded': False,
    'loading_status': 'Not started'
}



# Email configuration
username = os.getenv("MAIL_USERNAME", "").strip()
password = os.getenv("MAIL_PASSWORD", "").replace(" ", "")
email_manager = EmailManager(email_user=username, email_pass=password)

# Persistent email config for alerts (syncs with .env)
# This dictionary is used across the API to manage email settings
email_config = {
    'from': username if username else os.getenv("ALERT_EMAIL_FROM", "cyberowl19@gmail.com"),
    'pass': password if password else os.getenv("ALERT_EMAIL_PASS", "yndj pnhv bnbi sucd"),
    'to': os.getenv("ALERT_EMAIL_TO", "")
}

# Sync with test8 defaults if needed
if 'ALERT_EMAIL_TO' in globals() and not email_config['to']:
    email_config['to'] = ALERT_EMAIL_TO

def send_otp_email(to_email, otp):
    """Send OTP via email using EmailManager"""
    print(f"DEBUG_OTP_SEND: Starting send_otp_email for {to_email}", flush=True)
    try:
        success = email_manager.send_email(
            recipient=to_email,
            subject=f"Verification Code - Cyber Owl PO [{int(time.time())}]",
            template_name="otp.html", 
            placeholders={"otp": otp},
            urgent=True
        )
        if success:
            logger.info(f"OTP sent to {to_email}")
            return True
        else:
            logger.error(f"Failed to send OTP to {to_email}")
            return False
    except Exception as e:
        logger.error(f"Failed to send OTP: {e}")
        return False


def init_detection_models_async():
    """Initialize the ML models and NLTK resources in background"""
    global monitoring_state
    if DETECTION_AVAILABLE:
        try:
            monitoring_state['loading_status'] = 'Initializing models...'
            logger.info("Initializing abuse detection models (background)...")
            
            # This might take a while (BERT, NLTK)
            setup_nltk_and_model()

            # --- START PRELOAD NUDENET ---
            logger.info("Initializing NudeNet detector (background)...")
            try:
                Call.init_detector()
                logger.info("✓ NudeNet initialized successfully")
            except Exception as e:
                logger.error(f"Failed to analyze NudeNet: {e}")
            # --- END PRELOAD NUDENET ---
            
            monitoring_state['models_loaded'] = True
            monitoring_state['loading_status'] = 'Ready'
            logger.info("✓ Models initialized successfully")
            return True
        except Exception as e:
            logger.error(f"Failed to initialize models: {e}")
            monitoring_state['loading_status'] = f"Failed: {e}"
            return False
    else:
        monitoring_state['loading_status'] = 'Detection module not available'
    return False


def monitoring_worker():
    """Background worker that simulates real-time audio monitoring"""
    logger.info("=" * 60)
    logger.info("MONITORING WORKER STARTED")
    logger.info("=" * 60)
    
    try:
        import soundcard as sc
        import speech_recognition as sr
        import io
        import wave
        import numpy as np
        
        SAMPLE_RATE = 16000
        CHUNK_SECONDS = 2.5 
        LANGUAGE = "en-US"
        
        recognizer = sr.Recognizer()
        session_start = time.time()
        
        # Initialize audio backend
        try:
            speaker = sc.default_speaker()
            mic = sc.get_microphone(id=speaker.id, include_loopback=True)
            logger.info(f"✓ Audio initialized: {speaker.name}")
        except Exception as e:
            logger.error(f"✗ Audio initialization failed: {e}")
            logger.info("Falling back to TEST MODE")
            monitoring_state['running'] = False
            _run_test_mode()
            return
        
        idx = 1
        logger.info("Starting audio capture loop (Non-Blocking Mode)...")
        
        executor = ThreadPoolExecutor(max_workers=6)

        def process_audio_chunk(data, chunk_idx, chunk_start_rel):
            """Process audio chunk in background thread"""
            try:
                # Convert to PCM
                if data.ndim == 1:
                    data = data.reshape(-1, 1)
                pcm = (data * 32767).astype(np.int16)
                
                buf = io.BytesIO()
                with wave.open(buf, "wb") as wf:
                    wf.setnchannels(pcm.shape[1])
                    wf.setsampwidth(2)
                    wf.setframerate(SAMPLE_RATE)
                    wf.writeframes(pcm.tobytes())
                buf.seek(0)
                
                # Convert to text
                with sr.AudioFile(buf) as source:
                    audio = recognizer.record(source)
                
                try:
                    text = recognizer.recognize_google(audio, language=LANGUAGE).strip()
                    # logger.info(f"[{chunk_idx}] Transcribed: {text}")
                except sr.UnknownValueError:
                    return # No speech
                except Exception:
                    return

                if not text:
                    return
                
                # Add to transcripts
                ts = seconds_to_srt_time(chunk_start_rel)
                transcript = {
                    'timestamp': ts,
                    'text': text,
                    'type': 'live'
                }
                monitoring_state['transcripts'].append(transcript)
                
                # Detect abuse
                label, is_bullying, score, latency_ms, matched = predict_toxicity(text)
                
                if is_bullying:
                    # Add to alerts
                    alert = {
                        'timestamp': ts,
                        'source': 'live',
                        'label': label,
                        'score': score,
                        'latency_ms': latency_ms,
                        'matched': matched,
                        'sentence': text,
                        'type': 'abuse'
                    }
                    monitoring_state['alerts'].append(alert)
                    
                    # Persist to DB
                    try:
                        conn = sqlite3.connect(DB_NAME)
                        c = conn.cursor()
                        c.execute('''
                            INSERT INTO detection_history (timestamp, source, label, score, latency_ms, matched, sentence, type)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                        ''', (ts, 'live', label, score, latency_ms, 1 if matched else 0, text, 'abuse'))
                        conn.commit()
                        conn.close()
                    except Exception as e:
                        logger.error(f"Failed to persist alert: {e}")
                    
                    # Try to send email alert
                    try:
                        if email_config['from'] and email_config['pass'] and email_config['to']:
                            # Check alert buffer threshold
                            alert_count = len(monitoring_state['alerts'])
                            high_conf = score >= 0.95
                            
                            if alert_count >= 2 or high_conf:
                                alerts_to_send = list(monitoring_state['alerts'])[-2:]
                                subject = "[Alert] Cyber Owl: Abusive Content Detected"
                                
                                body_parts = ["User is consuming abusive content. The following alerts were detected:\n"]
                                for i, a in enumerate(alerts_to_send, 1):
                                    body_parts.append(f"\n--- Alert #{i} ---")
                                    body_parts.append(f"Timestamp: {a.get('timestamp')}")
                                    body_parts.append(f"Source: {a.get('source')}")
                                    body_parts.append(f"Label: {a.get('label')}")
                                    body_parts.append(f"Score: {a.get('score')}")
                                    body_parts.append(f"Sentence: {a.get('sentence')}")
                                
                                body = '\n'.join(body_parts)
                                
                                # Send email using EmailManager
                                # Send email using centralized system
                                _send_alert_email(
                                    subject="[Alert] Cyber Owl: Abusive Content Detected",
                                    body="Abusive content detected (see details in template)",
                                    to=email_config['to'],
                                    alerts_data=alerts_to_send
                                )
                        else:
                            pass
                    except Exception as e:
                        logger.error(f"Failed to send alert email: {e}")

                else:
                    pass
            except Exception as e:
                # logger.error(f"Error processing chunk {chunk_idx}: {e}")
                pass

        with mic.recorder(samplerate=SAMPLE_RATE) as recorder:
            while monitoring_state['running']:
                try:
                    start_abs = time.time()
                    start_rel = start_abs - session_start
                    
                    # Capture audio - this blocks only for CHUNK_SECONDS
                    # We want to minimize time between records
                    data = recorder.record(numframes=int(SAMPLE_RATE * CHUNK_SECONDS))
                    
                    # Offload processing to thread pool immediately
                    executor.submit(process_audio_chunk, data, idx, start_rel)
                    
                    idx += 1
                    
                except Exception as e:
                    logger.error(f"Error in monitoring loop: {e}", exc_info=True)
                    time.sleep(0.1)
        
        executor.shutdown(wait=False)
    
    except ImportError as e:
        logger.warning(f"Audio libraries not available: {e}. Using test mode.")
        # Fallback to test mode with simulated data
        _run_test_mode()
    
    logger.info("=" * 60)
    logger.info("MONITORING WORKER STOPPED")
    logger.info("=" * 60)


def _run_test_mode():
    """Run in test mode with simulated text inputs"""
    logger.info("=" * 60)
    logger.info("RUNNING IN TEST MODE (simulated abuse detection)")
    logger.info("=" * 60)
    
    # Simulated texts that will loop
    sample_texts = [
        "Hello everyone, how are you doing today?",
        "The weather is really nice outside.",
        "I think we should focus on our work.",
        "You are an idiot and I hate you",  # toxic
        "Let's have a productive day.",
        "This project is going well.",
        "You are so stupid",  # toxic
        "Great teamwork everyone!",
    ]
    
    session_start = time.time()
    idx = 0
    
    logger.info(f"Test mode starting with {len(sample_texts)} sample texts")
    logger.info("Will cycle through samples every 3 seconds")
    
    while monitoring_state['running']:
        try:
            # Get next sample
            text = sample_texts[idx % len(sample_texts)]
            sample_num = idx % len(sample_texts) + 1
            idx += 1
            
            logger.info(f"[TEST {idx}] Processing sample #{sample_num}: {text}")
            
            # Calculate timestamp
            elapsed = time.time() - session_start
            ts = seconds_to_srt_time(elapsed)
            
            # Add to transcripts
            transcript = {
                'timestamp': ts,
                'text': text,
                'type': 'test'
            }
            monitoring_state['transcripts'].append(transcript)
            logger.debug(f"[TEST {idx}] Added transcript")
            
            # Detect abuse
            label, is_bullying, score, latency_ms, matched = predict_toxicity(text)
            
            if is_bullying:
                alert = {
                    'timestamp': ts,
                    'source': 'test',
                    'label': label,
                    'score': score,
                    'latency_ms': latency_ms,
                    'matched': matched,
                    'sentence': text,
                    'type': 'abuse'
                }
                monitoring_state['alerts'].append(alert)
                
                # Persist to DB (Test Mode)
                try:
                    conn = sqlite3.connect(DB_NAME)
                    c = conn.cursor()
                    c.execute('''
                        INSERT INTO detection_history (timestamp, source, label, score, latency_ms, matched, sentence, type)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    ''', (ts, 'test', label, score, latency_ms, 1 if matched else 0, text, 'abuse'))
                    conn.commit()
                    conn.close()
                except Exception as e:
                    logger.error(f"Failed to persist test alert: {e}")
                
                logger.warning("!" * 60)
                logger.warning(f"TEST ALERT #{len(monitoring_state['alerts'])}: {label} detected!")
                logger.warning(f"  Score: {score:.2f}")
                logger.warning(f"  Matched: {matched}")
                logger.warning(f"  Sentence: {text}")
                logger.warning("!" * 60)
                
                # Try to send email alert
                try:
                    if email_config['from'] and email_config['pass'] and email_config['to']:
                        logger.info("Attempting to send email alert...")
                        alert_count = len(monitoring_state['alerts'])
                        high_conf = score >= 0.95
                        
                        if alert_count >= 2 or high_conf:
                            alerts_to_send = list(monitoring_state['alerts'])[-2:]
                            subject = "[Alert] Cyber Owl: Abusive Content Detected"
                            
                            body_parts = ["[TEST MODE] User is consuming abusive content. The following alerts were detected:\n"]
                            for i, a in enumerate(alerts_to_send, 1):
                                body_parts.append(f"\n--- Alert #{i} ---")
                                body_parts.append(f"Timestamp: {a.get('timestamp')}")
                                body_parts.append(f"Source: {a.get('source')}")
                                body_parts.append(f"Label: {a.get('label')}")
                                body_parts.append(f"Score: {a.get('score')}")
                                body_parts.append(f"Sentence: {a.get('sentence')}")
                            
                            body = '\n'.join(body_parts)
                            
                            # Async send for test mode too
                            formatted_alerts = ""
                            for a in alerts_to_send:
                                formatted_alerts += f"<li><b>{a.get('timestamp')}</b>: {a.get('sentence')} (Score: {a.get('score'):.2f})</li>"
                            
                            # Send email using centralized system
                            _send_alert_email(
                                subject="[TEST Alert] Cyber Owl: Abusive Content Detected",
                                body="[TEST MODE] Abusive content detected",
                                to=email_config['to'],
                                alerts_data=alerts_to_send
                            )
                    else:
                        pass
                except Exception as e:
                    pass
            else:
                pass
                # logger.info(f"[TEST {idx}] Clean: {label} (score={score:.2f})")
            
            # Sleep between samples (simulate real-time)
            time.sleep(3)
            
        except Exception as e:
            logger.error(f"Error in test mode: {e}", exc_info=True)
            time.sleep(1)
    
    logger.info("=" * 60)
    logger.info("TEST MODE STOPPED")
    logger.info("=" * 60)


# ==================== API ENDPOINTS ====================

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'detection_available': DETECTION_AVAILABLE,
        'models_loaded': monitoring_state.get('models_loaded', False),
        'loading_status': monitoring_state.get('loading_status', 'Unknown'),
        'timestamp': datetime.now().isoformat()
    })


@app.route('/api/login', methods=['POST'])
def login():
    """Login and verify secret code (Mandatory)"""
    try:
        data = request.json
        email = data.get('email')
        password = data.get('password')
        secret_code = data.get('secret_code')
        
        if not email or not password:
             return jsonify({'error': 'Email and password required'}), 400
        
        if not secret_code:
             return jsonify({'error': 'Secret code is required for all users'}), 400
             
        # Simple Logic: 
        # 1. Verify credentials
        
        conn = sqlite3.connect(DB_NAME)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        
        # Check user
        c.execute("SELECT password, secret_code FROM users WHERE email=?", (email,))
        row = c.fetchone()
        
        if row:
             # User exists, verify pass
             stored_password, stored_code = row
             if stored_password != password:
                 conn.close()
                 return jsonify({'error': 'Invalid credentials'}), 401
             
             # Verify Secret Code
             if stored_code != secret_code:
                 conn.close()
                 return jsonify({'error': 'Invalid secret code'}), 401
                 
             # Success
        else:
             # User doesn't exist - STRICT SECURITY: Return 401
             conn.close()
             return jsonify({'error': 'Invalid credentials'}), 401

        
        # Return a mock token encoding the email
        token = f"val_token_{email}_{int(time.time())}"
        
        # Get user details for response
        c.execute("SELECT * FROM users WHERE email=?", (email,))
        user_row = c.fetchone()
        user_data = dict(user_row) if user_row else {}
        conn.close()

        return jsonify({
            'access_token': token,
            'token_type': 'bearer',
            'user': {
                'email': email, 
                'name': user_data.get('name', 'User'),
                'profile_pic': user_data.get('profile_pic'),
                'phone': user_data.get('phone'),
                'country': user_data.get('country'),
                'age': user_data.get('age'),
                'parent_email': user_data.get('parent_email'),
                'has_secret_code': True
            }
        })
        
    except Exception as e:
        logger.error(f"Login error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/register', methods=['POST'])
def register():
    """Register a new user (Manual)"""
    try:
        data = request.json
        print(f"DEBUG_REGISTER_PAYLOAD: {data}", flush=True) # Force print to stdout
        email = data.get('email')
        password = data.get('password')
        secret_code = data.get('secret_code')
        
        # Optional fields
        name = data.get('name', 'User')
        phone = data.get('phone', '')
        country = data.get('country', '')
        age = data.get('age', '')
        parent_email = data.get('parent_email', '')
        
        if not email or not password or not secret_code:
             return jsonify({'error': 'Email, password, and secret code are required'}), 400
             
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        
        # Check if user exists
        c.execute("SELECT 1 FROM users WHERE email=?", (email,))
        if c.fetchone():
            conn.close()
            return jsonify({'error': 'User already exists'}), 400
            
        # Create User
        c.execute('''
            INSERT INTO users (email, password, secret_code, name, phone, country, age, parent_email, auth_provider)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'email')
        ''', (email, password, secret_code, name, phone, country, age, parent_email))
        
        conn.commit()
        conn.close()
        
        # Auto-login: Generate Token
        token = f"val_token_{email}_{int(time.time())}"
        
        return jsonify({
            'message': 'Registration successful',
            'access_token': token,
            'token_type': 'bearer',
            'user': {
                'email': email,
                'name': name,
                'profile_pic': None
            }
        })
        
    except Exception as e:
        logger.error(f"Registration error: {e}")
        return jsonify({'error': str(e)}), 500






@app.route('/api/me', methods=['GET'])
def get_current_user():
    """Get current logged-in user details (via Token)"""
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing or invalid token'}), 401
        
        token = auth_header.split(' ')[1]
        
        # Validate Mock Token (Simple implementation matching login)
        email = None
        if token.startswith('mock-token-'):
            email = token.replace('mock-token-', '')
        elif token.startswith('val_token_'):
            # Format: val_token_{email}_{timestamp}
            # We need to extract just the email.
            # Split by '_' and join everything between index 2 and last
            parts = token.split('_')
            # val, token, [email parts...], timestamp
            if len(parts) >= 4:
                email = "_".join(parts[2:-1])
            else:
                 return jsonify({'error': 'Invalid token format'}), 401
        else:
             return jsonify({'error': 'Invalid token type'}), 401
        
        conn = sqlite3.connect(DB_NAME)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        
        # Verify user exists and get all details
        c.execute("SELECT * FROM users WHERE email=?", (email,))
        row = c.fetchone()
        
        if not row:
            conn.close()
            return jsonify({'error': 'User not found'}), 404
            
        user_data = dict(row)
        print(f"DEBUG_ME_RESPONSE for {email}: {user_data}", flush=True) # Debug
        conn.close()
        
        # safely get fields
        return jsonify({
            'user': {
                'email': user_data.get('email'),
                'name': user_data.get('name'),
                'phone': user_data.get('phone'),
                'country': user_data.get('country'),
                'age': user_data.get('age'),
                'parent_email': user_data.get('parent_email'),
                'profile_pic': user_data.get('profile_pic'),
                'auth_provider': user_data.get('auth_provider'),
                'has_secret_code': bool(user_data.get('secret_code'))
            }
        })
        
    except Exception as e:
        logger.error(f"Get user error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/user/update', methods=['PUT'])
def update_user_profile():
    """Update user profile details"""
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing or invalid token'}), 401
        
        token = auth_header.split(' ')[1]
        
        # Token Validation Logic (Same as get_current_user)
        email = None
        if token.startswith('mock-token-'):
            email = token.replace('mock-token-', '')
        elif token.startswith('val_token_'):
            parts = token.split('_')
            if len(parts) >= 4:
                email = "_".join(parts[2:-1])
            else:
                 return jsonify({'error': 'Invalid token format'}), 401
        else:
             return jsonify({'error': 'Invalid token type'}), 401

        data = request.json
        
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        
        # Verify user exists
        c.execute("SELECT 1 FROM users WHERE email=?", (email,))
        if not c.fetchone():
            conn.close()
            return jsonify({'error': 'User not found'}), 404

        # Update fields (only those provided)
        update_fields = []
        params = []
        
        allowed_fields = ['name', 'phone', 'country', 'age', 'parent_email']
        
        for field in allowed_fields:
            if field in data:
                # Lazy migration check
                try:
                    c.execute(f"SELECT {field} FROM users LIMIT 1")
                except:
                    # Column likely missing, add it
                    try:
                        c.execute(f"ALTER TABLE users ADD COLUMN {field} TEXT")
                    except: pass
                
                update_fields.append(f"{field}=?")
                params.append(data[field])
        
        if not update_fields:
            conn.close()
            return jsonify({'message': 'No changes provided'}), 200
            
        params.append(email)
        c.execute(f"UPDATE users SET {', '.join(update_fields)} WHERE email=?", params)
        conn.commit()
        
        # Return updated user
        conn.row_factory = sqlite3.Row
        c = conn.cursor() # re-cursor for row factory
        c.execute("SELECT * FROM users WHERE email=?", (email,))
        user_data = dict(c.fetchone())
        conn.close()
        
        return jsonify({
            'message': 'Profile updated successfully',
             'user': {
                'email': user_data.get('email'),
                'name': user_data.get('name'),
                'phone': user_data.get('phone'),
                'country': user_data.get('country'),
                'age': user_data.get('age'),
                'parent_email': user_data.get('parent_email'),
                'profile_pic': user_data.get('profile_pic'),
                'auth_provider': user_data.get('auth_provider'),
                'has_secret_code': bool(user_data.get('secret_code'))
            }
        })

    except Exception as e:
        logger.error(f"Update profile failed: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/feedback', methods=['POST'])
def submit_feedback():
    """Submit user feedback"""
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing or invalid token'}), 401
        
        token = auth_header.split(' ')[1]
        
        # Token Validation Logic
        email = None
        if token.startswith('mock-token-'):
            email = token.replace('mock-token-', '')
        elif token.startswith('val_token_'):
            parts = token.split('_')
            if len(parts) >= 4:
                email = "_".join(parts[2:-1])
            else:
                 return jsonify({'error': 'Invalid token format'}), 401
        else:
             return jsonify({'error': 'Invalid token type'}), 401

        data = request.json
        message = data.get('message')
        rating = data.get('rating')
        
        print(f"DEBUG_FEEDBACK: {email} - {rating} - {message}", flush=True)

        if not message and not rating:
            return jsonify({'error': 'Message or rating is required'}), 400
            
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        
        # Verify user exists
        c.execute("SELECT 1 FROM users WHERE email=?", (email,))
        if not c.fetchone():
            conn.close()
            return jsonify({'error': 'User not found'}), 404

        c.execute("INSERT INTO feedback (user_email, message, rating) VALUES (?, ?, ?)", (email, message, rating))
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Feedback submitted successfully'}), 200
        
    except Exception as e:
        logger.error(f"Feedback submission error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/user/delete', methods=['DELETE'])
def delete_user_account():
    """Permanently delete user account"""
    try:
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing or invalid token'}), 401
        
        token = auth_header.split(' ')[1]
        
        # Token Validation Logic
        email = None
        if token.startswith('mock-token-'):
            email = token.replace('mock-token-', '')
        elif token.startswith('val_token_'):
            parts = token.split('_')
            if len(parts) >= 4:
                email = "_".join(parts[2:-1])
            else:
                 return jsonify({'error': 'Invalid token format'}), 401
        else:
             return jsonify({'error': 'Invalid token type'}), 401

        data = request.json
        secret_code = data.get('secret_code')
        
        if not secret_code:
            return jsonify({'error': 'Secret code is required to delete account'}), 400

        conn = sqlite3.connect(DB_NAME)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        
        # Verify user and secret code
        c.execute("SELECT secret_code FROM users WHERE email=?", (email,))
        row = c.fetchone()
        
        if not row:
            conn.close()
            return jsonify({'error': 'User not found'}), 404
            
        stored_code = row['secret_code']
        if stored_code != secret_code:
            conn.close()
            return jsonify({'error': 'Invalid secret code'}), 403 # Forbidden
            
        # Perform Deletion
        c.execute("DELETE FROM users WHERE email=?", (email,))
        conn.commit()
        conn.close()
        
        logger.warning(f"User {email} deleted their account.")
        return jsonify({'message': 'Account permanently deleted'}), 200

    except Exception as e:
        logger.error(f"Account deletion failed: {e}")
        return jsonify({'error': str(e)}), 500





def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in {'png', 'jpg', 'jpeg', 'gif'}

@app.route('/uploads/<path:filename>')
def uploaded_file(filename):
    print(f"DEBUG: Request for file: {filename}", flush=True)
    print(f"DEBUG: UPLOAD_FOLDER: {app.config['UPLOAD_FOLDER']}", flush=True)
    full_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    print(f"DEBUG: Full path: {full_path}, Exists: {os.path.exists(full_path)}", flush=True)
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/api/user/upload-photo', methods=['POST'])
def upload_profile_photo():
    """Upload user profile photo"""
    try:
        # Auth check
        auth_header = request.headers.get('Authorization')
        if not auth_header or not auth_header.startswith('Bearer '):
            return jsonify({'error': 'Missing or invalid token'}), 401
        
        token = auth_header.split(' ')[1]
        
        # Token Validation (Reused logic - should ideally be a decorator)
        email = None
        if token.startswith('mock-token-'):
            email = token.replace('mock-token-', '')
        elif token.startswith('val_token_'):
            parts = token.split('_')
            if len(parts) >= 4:
                email = "_".join(parts[2:-1])
            else:
                 return jsonify({'error': 'Invalid token format'}), 401
        else:
             return jsonify({'error': 'Invalid token type'}), 401

        if 'file' not in request.files:
            return jsonify({'error': 'No file part'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No selected file'}), 400
            
        if file and allowed_file(file.filename):
            filename = secure_filename(f"{email}_{int(time.time())}_{file.filename}")
            file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
            
            # Save RELATIVE path to DB (e.g., uploads/filename.jpg)
            # Actually, just saving filename is enough if we rely on the route logic
            # But earlier we decided to match frontend expectation:
            # Frontend appends 'http://.../' to the value if it doesn't start with http.
            # If I return 'uploads/filename', frontend logic makes 'http://.../uploads/filename'
            # My route is /uploads/<filename>.
            # So DB should store 'uploads/filename'.
            
            db_path = f"uploads/{filename}"
            
            conn = sqlite3.connect(DB_NAME)
            c = conn.cursor()
            c.execute("UPDATE users SET profile_pic=? WHERE email=?", (db_path, email))
            conn.commit()
            conn.close()
            
            return jsonify({
                'message': 'Photo uploaded successfully',
                'photo_url': db_path
            })
            
        return jsonify({'error': 'Invalid file type'}), 400

    except Exception as e:
        logger.error(f"Upload failed: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/forgot-code/request', methods=['POST'])
def request_secret_code_reset():
    """Step 1: Request Secret Code Reset (Send OTP)"""
    try:
        data = request.json
        email = data.get('email')
        
        if not email:
            return jsonify({'error': 'Email required'}), 400
            
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        
        # Check if user exists and get parent email
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT parent_email FROM users WHERE email=?", (email,))
        row = c.fetchone()
        
        if not row:
            conn.close()
            # Security: Don't reveal user existence
            return jsonify({'message': 'If an account exists, an OTP has been sent.'}), 200
            
        parent_email = row['parent_email']
        recipient_email = parent_email if parent_email and parent_email.strip() else email
        print(f"DEBUG_OTP_CODE_RESET: Found User={email}, Parent={parent_email} -> Sending to {recipient_email}", flush=True)
            
        # Generate 6-digit OTP
        otp = ''.join(random.choices(string.digits, k=6))
        
        # Save to DB (upsert) - linked to USER email for verification lookup
        created_at = time.time()
        c.execute("INSERT OR REPLACE INTO otp_codes (email, otp, created_at) VALUES (?, ?, ?)",
                  (email, otp, created_at))
        conn.commit()
        conn.close()
        
        # Send Email to PARENT (or self if no parent)
        threading.Thread(target=send_otp_email, args=(recipient_email, otp), daemon=True).start()
        
        return jsonify({'message': f'OTP sent successfully to {recipient_email}'}), 200
        
    except Exception as e:
        logger.error(f"Forgot code request failed: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/forgot-code/reset', methods=['POST'])
def reset_secret_code():
    """Step 2: Reset Secret Code (Verify OTP)"""
    try:
        data = request.json
        email = data.get('email')
        otp = data.get('otp')
        new_secret_code = data.get('new_secret_code')
        
        if not email or not otp or not new_secret_code:
            return jsonify({'error': 'Missing required fields'}), 400
            
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        
        # Verify OTP
        c.execute("SELECT otp, created_at FROM otp_codes WHERE email=?", (email,))
        row = c.fetchone()
        
        if not row:
            conn.close()
            return jsonify({'error': 'Invalid or expired OTP'}), 400
            
        stored_otp, created_at = row
        
        # Check expiry (10 mins = 600s)
        if time.time() - created_at > 600:
            c.execute("DELETE FROM otp_codes WHERE email=?", (email,))
            conn.commit()
            conn.close()
            return jsonify({'error': 'OTP expired'}), 400
            
        if str(stored_otp).strip() != str(otp).strip():
             conn.close()
             return jsonify({'error': 'Invalid OTP'}), 400
             
        # Reset Code
        c.execute("UPDATE users SET secret_code=? WHERE email=?", (new_secret_code, email))
        
        # Delete used OTP
        c.execute("DELETE FROM otp_codes WHERE email=?", (email,))
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Secret code reset successfully'}), 200
        
    except Exception as e:
        logger.error(f"Reset code failed: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/forgot-password/request', methods=['POST'])
def request_password_reset():
    """Step 1: Request Password Reset (Send OTP)"""
    try:
        data = request.json
        email = data.get('email')
        
        if not email:
            return jsonify({'error': 'Email required'}), 400
            
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        
        # Check if user exists and get parent email
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT parent_email FROM users WHERE email=?", (email,))
        row = c.fetchone()
        
        if not row:
            conn.close()
            # Security: Don't reveal user existence
            return jsonify({'message': 'If an account exists, an OTP has been sent.'}), 200
            
        parent_email = row['parent_email']
        recipient_email = parent_email if parent_email and parent_email.strip() else email
        print(f"DEBUG_OTP_PASS_RESET: Found User={email}, Parent={parent_email} -> Sending to {recipient_email}", flush=True)
            
        # Generate 6-digit OTP
        otp = ''.join(random.choices(string.digits, k=6))
        
        # Save to DB (upsert)
        created_at = time.time()
        c.execute("INSERT OR REPLACE INTO otp_codes (email, otp, created_at) VALUES (?, ?, ?)",
                  (email, otp, created_at))
        conn.commit()
        conn.close()
        
        # Send Email
        threading.Thread(target=send_otp_email, args=(recipient_email, otp), daemon=True).start()
        
        return jsonify({'message': f'OTP sent successfully to {recipient_email}'}), 200
        
    except Exception as e:
        logger.error(f"Forgot password request failed: {e}")
        return jsonify({'error': 'Internal server error'}), 500


@app.route('/api/reset-password', methods=['POST'])
def reset_password():
    """Step 2: Reset Password (Verify OTP)"""
    try:
        data = request.json
        email = data.get('email')
        otp = data.get('otp')
        new_password = data.get('new_password')
        
        if not email or not otp or not new_password:
            return jsonify({'error': 'Missing required fields'}), 400
            
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        
        # Verify OTP
        c.execute("SELECT otp, created_at FROM otp_codes WHERE email=?", (email,))
        row = c.fetchone()
        
        if not row:
            conn.close()
            return jsonify({'error': 'Invalid or expired OTP'}), 400
            
        stored_otp, created_at = row
        
        # Check expiry (10 mins = 600s)
        if time.time() - created_at > 600:
            c.execute("DELETE FROM otp_codes WHERE email=?", (email,))
            conn.commit()
            conn.close()
            return jsonify({'error': 'OTP expired'}), 400
            
        if str(stored_otp).strip() != str(otp).strip():
             conn.close()
             return jsonify({'error': 'Invalid OTP'}), 400
             
        # Reset Password
        c.execute("UPDATE users SET password=? WHERE email=?", (new_password, email))
        
        # Delete used OTP
        c.execute("DELETE FROM otp_codes WHERE email=?", (email,))
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Password reset successfully'}), 200
        
    except Exception as e:
        logger.error(f"Reset password failed: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/change-secret-code', methods=['POST'])
def change_secret_code():
    """Change Secret Code (Requires Old Code)"""
    try:
        data = request.json
        email = data.get('email')
        old_code = data.get('old_code')
        new_code = data.get('new_code')
        
        if not email or not old_code or not new_code:
            return jsonify({'error': 'Missing required fields'}), 400
            
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        
        # Verify User and Old Code
        c.execute("SELECT secret_code FROM users WHERE email=?", (email,))
        row = c.fetchone()
        
        if not row:
            conn.close()
            return jsonify({'error': 'User not found'}), 404
            
        stored_code = row[0]
        if stored_code != old_code:
            conn.close()
            return jsonify({'error': 'Incorrect old secret code'}), 401
            
        # Update Code
        c.execute("UPDATE users SET secret_code=? WHERE email=?", (new_code, email))
        conn.commit()
        conn.close()
        
        return jsonify({'message': 'Secret code updated successfully'}), 200
        
    except Exception as e:
        logger.error(f"Change code failed: {e}")
        return jsonify({'error': str(e)}), 500



@app.route('/api/start', methods=['POST'])
def start_monitoring():
    """Start audio monitoring"""
    if not DETECTION_AVAILABLE:
        return jsonify({'error': 'Detection module not available'}), 500
    
    if monitoring_state['running']:
        return jsonify({'message': 'Already monitoring'}), 200
    
    try:
        # Start monitoring thread
        monitoring_state['running'] = True
        monitoring_state['start_time'] = datetime.now()
        monitoring_state['monitor_thread'] = threading.Thread(
            target=monitoring_worker,
            daemon=True
        )
        monitoring_state['monitor_thread'].start()
        
        # Start Nudity Detection Thread
        try:
             # Sync Email Config to Nudity Module
             Call.EMAIL_CONFIG['enable'] = True  # CRITICAL: Enable email alerts
             Call.EMAIL_CONFIG['username'] = email_config['from']
             Call.EMAIL_CONFIG['password'] = email_config['pass']
             Call.EMAIL_CONFIG['from_addr'] = email_config['from']
             
             # Call module expects a list for 'to_addrs'
             targets = email_config['to']
             if isinstance(targets, str):
                 targets = [t.strip() for t in targets.split(',') if t.strip()]
             Call.EMAIL_CONFIG['to_addrs'] = targets
             
             logger.info(f"Nudity detection email config synced: {email_config['from']} -> {targets}")
             
             
             # Callback for Nudity Detection
             def on_nudity_alert(reasons):
                 try:
                     # reasons is list of (label, score, area_frac)
                     labels = [r[0] for r in reasons]
                     description = f"Visual content detected: {', '.join(labels)}"
                     
                     # Simple timestamp
                     ts = datetime.now().strftime("%H:%M:%S")
                     max_score = max([r[1] for r in reasons]) if reasons else 1.0
                     
                     alert = {
                        'timestamp': ts,
                        'source': 'screen',
                        'label': 'nudity',
                        'score': float(max_score),
                        'latency_ms': 0,
                        'matched': True,
                        'sentence': description,
                        'type': 'abuse' # kept as abuse to ensure it shows in main charts
                     }
                     
                     monitoring_state['alerts'].append(alert)
                     
                     # Persist to DB (Nudity)
                     try:
                         conn = sqlite3.connect(DB_NAME)
                         c = conn.cursor()
                         c.execute('''
                             INSERT INTO detection_history (timestamp, source, label, score, latency_ms, matched, sentence, type)
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                         ''', (ts, 'screen', 'nudity', float(max_score), 0, 1, description, 'abuse'))
                         conn.commit()
                         conn.close()
                     except Exception as e:
                         logger.error(f"Failed to persist nudity alert: {e}")
                         
                     logger.warning(f"Dashboard Alert Added: {description}")
                 except Exception as e:
                     logger.error(f"Failed to add nudity alert to dashboard: {e}")

             monitoring_state['nudity_stop_event'] = threading.Event()
             monitoring_state['nudity_thread'] = threading.Thread(
                 target=Call.monitor_screen_forever,
                 args=(monitoring_state['nudity_stop_event'], on_nudity_alert),
                 daemon=True
             )
             monitoring_state['nudity_thread'].start()
             logger.info("✓ Started nudity detection thread successfully")
             print("[NUDITY DETECTION] Thread started, monitoring at 10 FPS", flush=True)
        except Exception as e:
             logger.error(f"Failed to start nudity detection: {e}")
             print(f"[NUDITY DETECTION] ERROR: Failed to start - {e}", flush=True)
        
        # Send start notification
        def send_start_email():
             try:
                 ts = monitoring_state['start_time'].strftime("%I:%M:%S %p")
                 print(f"DEBUG_EMAIL_START: Generated timestamp: {ts}", flush=True)
                 subject = "CYBER OWL - Monitoring Started ▶"
                 _send_alert_email(subject, "Monitoring Started", email_config['to'], 
                                   is_status_update=True, status_type='started', timestamp=ts)
             except Exception as e:
                 print(f"DEBUG_EMAIL_START_ERROR: {e}", flush=True)
        
        threading.Thread(target=send_start_email, daemon=True).start()
        
        logger.info("Started abuse monitoring")
        return jsonify({
            'message': 'Monitoring started',
            'start_time': monitoring_state['start_time'].isoformat()
        })
    except Exception as e:
        monitoring_state['running'] = False
        logger.error(f"Failed to start monitoring: {e}")
        return jsonify({'error': str(e)}), 500





@app.route('/api/stop', methods=['POST'])
def stop_monitoring():
    """Stop audio monitoring (requires secret code)"""
    if not monitoring_state['running']:
        return jsonify({'message': 'Not monitoring'}), 200
        
    try:
        data = request.json or {}
        secret_code = data.get('secret_code')
        
        # Verify secret code against DB (using admin's code or the current user's?)
        # For simplicity, we check if ANY user has this secret code (or specifically 'admin'?)
        # The requirement says "let the user add the secret code ... stop monitoring"
        # We'll check if the code exists in DB for 'admin' or general validity.
        
        if not secret_code:
             return jsonify({'error': 'Secret code required to stop monitoring'}), 403
             
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        # Check if code acts as a master key (matches any user? or specifically admin?)
        # Let's match against 'admin' or just existence
        c.execute("SELECT email FROM users WHERE secret_code=?", (secret_code,))
        row = c.fetchone()
        conn.close()
        
        if not row:
             return jsonify({'error': 'Invalid secret code'}), 403

        monitoring_state['running'] = False

        # Stop Nudity Detection
        if monitoring_state.get('nudity_stop_event'):
            monitoring_state['nudity_stop_event'].set()
            logger.info("Signaled nudity detection to stop")
        
        # Calculate uptime
        uptime_seconds = 0
        if monitoring_state['start_time']:
            uptime_seconds = int((datetime.now() - monitoring_state['start_time']).total_seconds())
        
        logger.info(f"Stopped abuse monitoring (uptime: {uptime_seconds}s)")
        
        # Send stop notification
        def send_stop_email():
             try:
                 # Force 12-hour format
                 ts = datetime.now().strftime("%I:%M:%S %p") 
                 print(f"DEBUG_EMAIL_STOP: Generated timestamp: {ts}", flush=True)
                 subject = "CYBER OWL - Monitoring Stopped ⏹"
                 _send_alert_email(subject, "Monitoring Stopped", email_config['to'], 
                                   is_status_update=True, status_type='stopped', timestamp=ts)
             except Exception as e:
                 print(f"DEBUG_EMAIL_STOP_ERROR: {e}", flush=True)

        threading.Thread(target=send_stop_email, daemon=True).start()
        
        return jsonify({
            'message': 'Monitoring stopped',
            'uptime_seconds': uptime_seconds
        })
    except Exception as e:
        logger.error(f"Error stopping monitoring: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/status', methods=['GET'])
def get_status():
    """Get current monitoring status"""
    uptime_seconds = 0
    if monitoring_state['running'] and monitoring_state['start_time']:
        uptime_seconds = int((datetime.now() - monitoring_state['start_time']).total_seconds())
    
    return jsonify({
        'running': monitoring_state['running'],
        'start_time': monitoring_state['start_time'].isoformat() if monitoring_state['start_time'] else None,
        'alerts_count': len(monitoring_state['alerts']),
        'uptime_seconds': uptime_seconds
    })


@app.route('/api/alerts', methods=['GET'])
def get_alerts():
    """Get recent alerts from DB"""
    limit = request.args.get('limit', default=50, type=int)
    
    try:
        conn = sqlite3.connect(DB_NAME)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        # Order by ID desc to get latest
        c.execute("SELECT * FROM detection_history ORDER BY id DESC LIMIT ?", (limit,))
        rows = c.fetchall()
        
        alerts_list = []
        for row in rows:
            alerts_list.append(dict(row))
        
        # Reverse to show chronological if needed, typically UI likes newest first or last?
        # If the UI appends, it might expect chronological. But logs are usually reverse chron.
        # "Activity Overview" usually wants latest.
        # Let's return them as they are from DB (Reverse Chronological: Newest First) 
        # But wait, original 'deque' behavior was appending, so `list(deque)[-limit:]` returned OLD -> NEW.
        # So we should reverse this list to match old behavior: OLD -> NEW.
        alerts_list.reverse()

        conn.close()
        return jsonify({
            'alerts': alerts_list,
            'count': len(alerts_list)
        })
    except Exception as e:
        logger.error(f"Error fetching alerts: {e}")
        # Fallback to memory
        alerts_list = list(monitoring_state['alerts'])[-limit:]
        return jsonify({
            'alerts': alerts_list,
            'count': len(alerts_list)
        })


@app.route('/api/alerts/clear', methods=['POST'])
def clear_alerts():
    """Clear all alerts from DB"""
    try:
        conn = sqlite3.connect(DB_NAME)
        c = conn.cursor()
        c.execute("DELETE FROM detection_history")
        conn.commit()
        conn.close()
        monitoring_state['alerts'].clear()
        logger.info("Alerts cleared from DB")
        return jsonify({'message': 'Alerts cleared'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/api/alerts/stats', methods=['GET'])
def get_alert_stats():
    """Get alert statistics from DB"""
    try:
        conn = sqlite3.connect(DB_NAME)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT * FROM detection_history")
        rows = c.fetchall()
        
        alerts_list = [dict(row) for row in rows]
        conn.close()
        
        # Calculate stats
        by_source = {}
        by_type = {}
        high_confidence = 0
        
        for alert in alerts_list:
            # By source
            source = alert.get('source', 'unknown')
            by_source[source] = by_source.get(source, 0) + 1
            
            # By type
            alert_type = alert.get('type', 'unknown')
            by_type[alert_type] = by_type.get(alert_type, 0) + 1
            
            # High confidence
            if alert.get('score', 0) >= 0.9:
                high_confidence += 1
        
        return jsonify({
            'total': len(alerts_list),
            'high_confidence': high_confidence,
            'by_source': by_source,
            'by_type': by_type
        })
    except Exception as e:
        logger.error(f"Error stats: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/transcripts', methods=['GET'])
def get_transcripts():
    """Get recent transcripts"""
    limit = request.args.get('limit', default=100, type=int)
    transcripts_list = list(monitoring_state['transcripts'])[-limit:]
    
    return jsonify({
        'transcripts': transcripts_list,
        'count': len(transcripts_list)
    })


@app.route('/api/config', methods=['POST', 'GET'])
def update_config():
    """Update or get email configuration"""
    if request.method == 'GET':
        # Return current config (masked password)
        masked_pass = '***' if email_config['pass'] else ''
        return jsonify({
            'email_from': email_config['from'],
            'email_to': email_config['to'],
            'email_pass_set': bool(email_config['pass']),
            'email_pass_masked': masked_pass
        })
    
    try:
        data = request.json
        logger.info(f"Updating email config: {data.keys()}")
        
        # Update in-memory config - Only allow receiver email update
        if 'email_to' in data:
            email_config['to'] = data['email_to']
            os.environ['ALERT_EMAIL_TO'] = data['email_to']
            logger.info(f"Email TO updated: {data['email_to']}")
        
        # Save to .env file
        # Save to .env file safely
        env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
        try:
            # Read existing lines
            lines = []
            if os.path.exists(env_path):
                with open(env_path, 'r', encoding='utf-8') as f:
                    lines = f.readlines()

            # Update or Append ALERT_EMAIL_TO
            updated = False
            new_lines = []
            for line in lines:
                if line.strip().startswith('ALERT_EMAIL_TO='):
                    new_lines.append(f"ALERT_EMAIL_TO={email_config['to']}\n")
                    updated = True
                else:
                    new_lines.append(line)
            
            if not updated:
                if new_lines and not new_lines[-1].endswith('\n'):
                    new_lines.append('\n')
                new_lines.append(f"ALERT_EMAIL_TO={email_config['to']}\n")

            # Write back
            with open(env_path, 'w', encoding='utf-8') as f:
                f.writelines(new_lines)
                
            logger.info(f"Email configuration saved to {env_path}")
        except Exception as e:
            logger.warning(f"Could not save to .env file: {e}")
        
        # Update test8 module's global variables
        try:
            import test8
            test8.ALERT_EMAIL_TO = email_config['to']
            logger.info("Updated test8 module email config")
        except Exception as e:
            logger.warning(f"Could not update test8 config: {e}")
        
        return jsonify({
            'message': 'Configuration updated and saved',
            'saved_to_env': True
        })
    except Exception as e:
        logger.error(f"Failed to update config: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/test-email', methods=['POST'])
def test_email():
    """Send a test email"""
    try:
        subject = "🧪 CYBER OWL - Test Email"
        body = f"""This is a test email from CYBER OWL.

Timestamp: {datetime.now().isoformat()}
Email configuration is working correctly!

This is an automated message from the CYBER OWL abuse detection system."""
        
        success = _send_alert_email(subject, body, email_config['to'])
        
        if success:
            return jsonify({'message': 'Test email sent successfully'})
        else:
            return jsonify({'error': 'Failed to send test email'}), 500
    except Exception as e:
        logger.error(f"Test email failed: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/api/google-auth', methods=['POST'])
def google_auth():
    """Handle Google Login/Signup"""
    try:
        data = request.json
        email = data.get('email')
        google_id = data.get('google_id')
        name = data.get('name')
        photo_url = data.get('photo_url')
        secret_code = data.get('secret_code')

        if not email or not google_id:
            return jsonify({'error': 'Missing required Google data'}), 400
        
        if not secret_code:
            return jsonify({'error': 'Secret Code is required'}), 400

        conn = sqlite3.connect(DB_NAME)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()

        # Check if user exists by email or google_id
        c.execute("SELECT * FROM users WHERE email=? OR google_id=?", (email, google_id))
        user = c.fetchone()
        
        is_register = data.get('is_register', False)

        if user:
            # User exists: Verify Secret Code first
            stored_code = user['secret_code']
            update_code = False

            if is_register:
                # User intends to Register/Reset: overwrite code
                update_code = True
            else:
                # User intends to Login: Verify Code
                if stored_code and str(stored_code).strip():
                    # Code exists, must match
                    if stored_code != secret_code:
                        conn.close()
                        return jsonify({'error': 'Invalid Secret Code'}), 401
                else:
                    # No code set (legacy/partial), allow setting it now
                    update_code = True

            # Update Google ID/Photo if missing
            found_email = user['email']
            existing_pic = user['profile_pic']
            
            # Prepare Update Query
            updates = ["google_id=?", "auth_provider='google'", "name=?"]
            params = [google_id, name]
            
            if not existing_pic or not str(existing_pic).startswith('uploads/'):
                 updates.append("profile_pic=?")
                 params.append(photo_url)
            
            if update_code:
                 updates.append("secret_code=?")
                 params.append(secret_code)
                 
            # Construct Query
            query = f"UPDATE users SET {', '.join(updates)} WHERE email=?"
            params.append(found_email)
            
            c.execute(query, tuple(params))
            
            conn.commit()
            c.execute("SELECT * FROM users WHERE email=?", (found_email,))
            row = c.fetchone()
            user_data = dict(row)
        else:
            # User NOT found
            if not is_register:
                # Login attempted but user doesn't exist
                conn.close()
                return jsonify({'error': 'Account not found. Please Sign Up.', 'code': 'USER_NOT_FOUND'}), 404

            # New User: Create with Secret Code
            c.execute('''INSERT INTO users 
                         (email, password, name, google_id, profile_pic, auth_provider, secret_code) 
                         VALUES (?, ?, ?, ?, ?, ?, ?)''', 
                      (email, 'GOOGLE_AUTH_USER', name, google_id, photo_url, 'google', secret_code))
            conn.commit()
            c.execute("SELECT * FROM users WHERE email=?", (email,))
            row = c.fetchone()
            user_data = dict(row)

        conn.close()

        # Generate Token
        token = f"val_token_{user_data['email']}_{int(time.time())}"
        
        return jsonify({
            'message': 'Google Auth Successful',
            'access_token': token,
            'token_type': 'bearer',
            'user': {
                'email': user_data['email'],
                'name': user_data['name'],
                'profile_pic': user_data['profile_pic'],
                'has_secret_code': True
            }
        })

    except Exception as e:
        logger.error(f"Google Auth Error: {e}")
        return jsonify({'error': str(e)}), 500


@app.route('/uploads/<path:filename>')
def serve_uploads(filename):
    """Serve uploaded files"""
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

# ==================== STARTUP ====================



if __name__ == '__main__':
    logger.info("=" * 50)
    logger.info("TOXI GUARD - Abuse Detection API Server")
    logger.info("=" * 50)
    
    # Initialize detection models in background
    logger.info("Starting model initialization in background...")
    threading.Thread(target=init_detection_models_async, daemon=True).start()
    
    # Init DB
    init_db()
    
    # Display email configuration status
    if email_config['from'] and email_config['pass']:
        status = "✓ Email alerts configured"
        if not os.getenv("MAIL_USERNAME") or not os.getenv("MAIL_PASSWORD"):
            status += " (using default fallback)"
        logger.info(f"{status}: {email_config['from']}")
    else:
        logger.warning("✗ Email alerts not configured (set MAIL_USERNAME and MAIL_PASSWORD env vars)")
    
    logger.info("Starting Flask server on http://localhost:5000")
    logger.info("=" * 50)
    
    # Run Flask app
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
