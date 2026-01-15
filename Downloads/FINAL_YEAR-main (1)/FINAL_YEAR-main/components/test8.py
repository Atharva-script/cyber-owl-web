import sys
import time
import warnings
import io
import wave
import numpy as np
import math
import re
import os
import csv
import glob
import unicodedata
import pickle
import nltk
import threading
from functools import lru_cache
import smtplib
import ssl
from email.message import EmailMessage
try:
    import ahocorasick
    HAVE_AHO = True
except Exception:
    HAVE_AHO = False
import importlib
import time as _time
from sklearn.feature_extraction.text import TfidfVectorizer
from dotenv import load_dotenv


# --- Ensure Majorproject venv site-packages are available (if present) ---
def _add_majorproject_venv_sitepackages():
    # components directory parent should be the repo root
    comp_dir = os.path.dirname(__file__)
    repo_root = os.path.abspath(os.path.join(comp_dir, '..'))
    venv_paths = [
        os.path.join(repo_root, '.venv'),
        os.path.join(repo_root, 'venv'),
    ]
    for v in venv_paths:
        if os.path.isdir(v):
            # Windows venv layout
            if sys.platform.startswith('win'):
                sp = os.path.join(v, 'Lib', 'site-packages')
                if os.path.isdir(sp):
                    sys.path.insert(0, sp)
                    return
            # Unix-like venv layout
            lib = os.path.join(v, 'lib')
            if os.path.isdir(lib):
                for name in os.listdir(lib):
                    if name.startswith('python'):
                        sp = os.path.join(lib, name, 'site-packages')
                        if os.path.isdir(sp):
                            sys.path.insert(0, sp)
                            return


# Base paths for locating project resources when scripts run from different CWDs
_add_majorproject_venv_sitepackages()
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SECURITY_DIR = os.path.join(BASE_DIR, 'security')
COMPONENTS_DIR = os.path.abspath(os.path.dirname(__file__))
# Ensure component and base directories are on sys.path so local imports work
if COMPONENTS_DIR not in sys.path:
    sys.path.insert(0, COMPONENTS_DIR)
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)
# Load environment variables from .env if present
try:
    load_dotenv()
except Exception:
    pass

# Import Email System
try:
    from email_system.email_manager import EmailManager
except ImportError:
    # Handle direct run vs module run
    try:
        from components.email_system.email_manager import EmailManager
    except ImportError:
        EmailManager = None

# --- CRITICAL LIBRARY CHECK ---
# Ensure Windows console can print Unicode (prevents cp1252 encode errors)
try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

# Test/dry-run mode (skip audio hardware)
TEST_MODE = ('--dry-run' in sys.argv) or ('--test' in sys.argv)
INPUT_FILE = None
for i, a in enumerate(sys.argv):
    if a in ("--input-file", "-i") and i + 1 < len(sys.argv):
        INPUT_FILE = sys.argv[i + 1]

try:
    import soundcard as sc
    from soundcard import SoundcardRuntimeWarning
    import speech_recognition as sr
    HAVE_SOUNDCARD = True
    HAVE_SOUNDDEVICE = False
except ImportError:
    # Try a more permissive import strategy: SpeechRecognition is required,
    # but prefer soundcard and fall back to sounddevice if available.
    HAVE_SOUNDCARD = False
    HAVE_SOUNDDEVICE = False
    try:
        import speech_recognition as sr
    except ImportError:
        print("ERROR: Missing Required Libraries\nInstall using:\n   pip install SpeechRecognition\n")
        sys.exit(1)
    try:
        import sounddevice as sd
        HAVE_SOUNDDEVICE = True
    except ImportError:
        HAVE_SOUNDDEVICE = False

    if not HAVE_SOUNDDEVICE and not TEST_MODE:
        print("ERROR: No supported audio backend found.\nInstall one of:\n   pip install soundcard\nor\n   pip install sounddevice")
        sys.exit(1)


class UnsafeContentDetected(Exception):
    pass


if HAVE_SOUNDCARD:
    warnings.filterwarnings("ignore", category=SoundcardRuntimeWarning)
warnings.filterwarnings("ignore", message="Your stop_words may be inconsistent*")

SAMPLE_RATE = 16000
CHUNK_SECONDS = 1
LANGUAGE = "en-US"
SUBTITLE_FILE = os.path.join(BASE_DIR, "assets", "live_subtitles.srt")

# CLI-controlled: support `--only-alerts` and `--no-only-alerts`.
# Priority: `--no-only-alerts` takes precedence if both are provided.
if '--no-only-alerts' in sys.argv:
    ONLY_SHOW_BULLY_ALERTS = False
elif '--only-alerts' in sys.argv:
    ONLY_SHOW_BULLY_ALERTS = True
else:
    # default: show only bully alerts during normal runs
    # Default changed to show all transcripts (no bully-only filtering)
    ONLY_SHOW_BULLY_ALERTS = False

# Async BERT verbosity: by default only print bullying async results.
# Pass `--verbose-async` to show all async results (including Non-Bullying).
ASYNC_VERBOSE = ('--verbose-async' in sys.argv)

UNSAFE_WORDS = {"bully", "hate", "kill", "harass", "threaten"}

MODELS_LOADED = False
content_list = None
vocab = None
trained_model = None
# abuse word containers: per-language sets and a combined set
ABUSE_DICT = {
    'english': set(),
    'hindi': set(),
    'chinese': set(),
    'hinglish': set(),
    'default': set(),
}
ABUSE_SET = set()
ABUSE_PATTERNS = {}
ABUSE_COMBINED = {}
ABUSE_CONCAT_COMBINED = {}
ABUSE_AHO = {}

# Fast nudity detection resources (high-precision keywords)
NUDITY_SET = set()
NUDITY_COMBINED = None
NUDITY_AHO = None

# Optional GUI status callback. When set, `update_status` will call this
# callback with signature (message, percent). During import/startup we
# buffer messages to `STARTUP_STATUS_BUFFER` until `set_status_callback`
# is called by the application to replay them into the GUI loader.
STATUS_CALLBACK = None
PRINT_SUPPRESS = True
STARTUP_STATUS_BUFFER = []

def update_status(msg):
    """Simple status logger used during setup.

    Accepts either a string or a tuple (message, percent).
    """
    try:
        # Normalize inputs
        if isinstance(msg, (list, tuple)) and len(msg) >= 2:
            m, p = str(msg[0]), int(msg[1])
        else:
            m, p = str(msg), None

        # If application registered a GUI callback, use it
        if STATUS_CALLBACK is not None:
            try:
                STATUS_CALLBACK(m, p if p is not None else 0)
                return
            except Exception:
                # fall back to printing
                pass

        # If prints are suppressed during import/startup buffer them
        if PRINT_SUPPRESS:
            try:
                STARTUP_STATUS_BUFFER.append((m, p))
                return
            except Exception:
                return

        # Fallback: print to console
        if p is not None:
            pass # print(f"[SETUP {p}%] {m}")
        else:
            pass # print(m)
    except Exception:
        pass


def set_status_callback(cb, replay=True):
    """Register a GUI callback to receive status updates.

    `cb` should accept `(message, percent)`. If `replay` is True any
    buffered startup messages will be sent to the callback.
    """
    global STATUS_CALLBACK, PRINT_SUPPRESS, STARTUP_STATUS_BUFFER
    try:
        STATUS_CALLBACK = cb
        # Un-suppress prints now that GUI can receive updates
        PRINT_SUPPRESS = False
        if replay and STARTUP_STATUS_BUFFER:
            for m, p in STARTUP_STATUS_BUFFER:
                try:
                    STATUS_CALLBACK(m, p if p is not None else 0)
                except Exception:
                    pass
            STARTUP_STATUS_BUFFER.clear()
    except Exception:
        pass


# Prefer package-relative imports when run as part of the `components` package.
try:
    from .bert_detector import BertDetector
    from .async_detector import DetectorQueue
    HAVE_BERT = True
except Exception:
    # Fallback to absolute imports when the script is executed directly.
    try:
        from bert_detector import BertDetector
        from async_detector import DetectorQueue
        HAVE_BERT = True
    except Exception:
        BertDetector = None
        DetectorQueue = None
        HAVE_BERT = False


# ===========================
#   MODEL & TEXT HELPERS
# ===========================

# --- Alert email configuration and buffer ---
# Sends email to ALERT_EMAIL_TO when two bullying alerts have been observed.
ALERT_EMAIL_TO = os.environ.get('ALERT_EMAIL_TO', '')
# Configure sender credentials via environment variables
ALERT_EMAIL_FROM = os.getenv("MAIL_USERNAME", "cyberowl19@gmail.com").strip()
ALERT_EMAIL_PASS = os.getenv("MAIL_PASSWORD", "yndj pnhv bnbi sucd").replace(" ", "")

# Global Email Manager instance
email_manager = None
if EmailManager:
    email_manager = EmailManager(email_user=ALERT_EMAIL_FROM, email_pass=ALERT_EMAIL_PASS)

# Debug info: show masked sender and whether a password is present
try:
    if ALERT_EMAIL_FROM:
        try:
            local, dom = ALERT_EMAIL_FROM.split('@', 1)
            masked = local[0] + '***@' + dom
        except Exception:
            masked = ALERT_EMAIL_FROM
        try:
            update_status((f"Email sender configured: {masked} -> will send to {ALERT_EMAIL_TO}", 0))
        except Exception:
            pass
    else:
        try:
            update_status(("Email sender not configured (ALERT_EMAIL_FROM missing)", 0))
        except Exception:
            pass
    if ALERT_EMAIL_PASS:
        try:
            update_status(("Email password is set in env (ALERT_EMAIL_PASS present)", 0))
        except Exception:
            pass
    else:
        try:
            update_status(("Email password not set in env (ALERT_EMAIL_PASS missing)", 0))
        except Exception:
            pass
except Exception:
    pass

# In-memory buffer to accumulate alert details (thread-safe)
ALERT_BUFFER = []
ALERT_LOCK = threading.Lock()

def send_email_notification(subject, body, to=ALERT_EMAIL_TO, alerts_data=None, is_status_update=False, status_type=None, timestamp=None):
    """
    Sends an email notification using the centralized EmailManager.
    """
    if not email_manager or not ALERT_EMAIL_FROM or not ALERT_EMAIL_PASS:
        return False
    
    if not to:
        to = ALERT_EMAIL_TO
    
    if not to:
        return False

    template_name = "abuse_content_detected.html"
    placeholders = {}

    if is_status_update:
        if status_type == 'started':
            template_name = "start_monitoring.html"
        else:
            template_name = "stop_monitoring.html"
        # Use 12-hour format with AM/PM
        current_time = timestamp or time.strftime("%I:%M:%S %p")
        placeholders = {"timestamp": current_time}
    elif alerts_data:
        template_name = "abuse_content_detected.html"
        # Pass raw data to template's Jinja2 loop
        placeholders = {"alerts_data": alerts_data} 
    else:
        # Fallback to a basic template or just use abuse one with body
        placeholders = {"alert_details": f"<p>{body}</p>"}

    try:
        return email_manager.send_email(
            recipient=to,
            subject=subject,
            template_name=template_name,
            placeholders=placeholders,
            urgent=True
        )
    except Exception:
        return False

def _format_alert_body(alerts):
    parts = []
    parts.append("User is consuming abusive content. The following alerts were detected:")
    for i, a in enumerate(alerts, 1):
        parts.append(f"\n--- Alert #{i} ---")
        parts.append(f"Timestamp: {a.get('timestamp')}")
        parts.append(f"Source: {a.get('source')}")
        parts.append(f"Label: {a.get('label')}")
        parts.append(f"Score: {a.get('score')}")
        parts.append(f"Latency_ms: {a.get('latency_ms')}")
        parts.append(f"Matched: {a.get('matched')}")
        parts.append(f"Sentence: {a.get('sentence')}")
    return '\n'.join(parts)

def setup_nltk_and_model():
    global MODELS_LOADED, content_list, vocab, trained_model
    update_status(("Initializing resources...", 5))

    # Load abuse word lists (txt/csv) from disk into ABUSE_DICT and ABUSE_SET
    def load_abuse_lists():
        global ABUSE_DICT, ABUSE_SET
        # Look for abuse word lists in multiple candidate locations
        candidate_dirs = [
            os.path.join(BASE_DIR, 'abuse_words'),
            os.path.join(BASE_DIR, 'csv'),
        ]

        # gather files from any existing candidate directories
        found_any = False
        patterns = ["**/*.txt", "**/*.csv"]
        paths = []
        for base in candidate_dirs:
            if not os.path.isdir(base):
                continue
            found_any = True
            for pattern in patterns:
                for path in glob.glob(os.path.join(base, pattern), recursive=True):
                    paths.append(path)

        if not found_any:
            # nothing to load
            ABUSE_SET = set()
            return

        # iterate collected paths
        for path in paths:
                fname = os.path.basename(path).lower()
                # guess language from filename
                lang = 'default'
                if 'eng' in fname or 'english' in fname:
                    lang = 'english'
                elif 'hin' in fname or 'hindi' in fname:
                    lang = 'hindi'
                elif 'chi' in fname or 'zh' in fname or 'chinese' in fname:
                    lang = 'chinese'
                elif 'hinglish' in fname or 'roman' in fname:
                    lang = 'hinglish'

                try:
                    if path.lower().endswith('.csv'):
                        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
                            reader = csv.reader(f)
                            for row in reader:
                                if not row:
                                    continue
                                w = str(row[0]).strip()
                                if not w or w.startswith('#'):
                                    continue
                                ABUSE_DICT.setdefault(lang, set()).add(w.lower())
                    else:
                        with open(path, 'r', encoding='utf-8', errors='ignore') as f:
                            for line in f:
                                w = line.strip()
                                if not w or w.startswith('#'):
                                    continue
                                ABUSE_DICT.setdefault(lang, set()).add(w.lower())
                except Exception:
                    continue

        # build combined set (include simple variants without spaces)
        combined = set()
        for k, s in ABUSE_DICT.items():
            combined.update(s)
        # include concatenated variants (remove spaces) so 'behen chod' also
        # matches 'behenchod' if speech output collapses the space/punctuation
        combined_with_variants = set()
        for w in combined:
            combined_with_variants.add(w)
            if ' ' in w:
                combined_with_variants.add(w.replace(' ', ''))
        ABUSE_SET = combined_with_variants

        # build compiled regex patterns per language for safer matching
        ABUSE_PATTERNS.clear()
        ABUSE_COMBINED.clear()
        ABUSE_CONCAT_COMBINED.clear()
        for lang, s in ABUSE_DICT.items():
            patterns = []
            tokens = []
            concat_tokens = []
            for w in s:
                if not w:
                    continue
                # normalize token
                token = unicodedata.normalize('NFKC', w.strip().lower())
                if not token:
                    continue
                tokens.append(token)
                if ' ' in token:
                    concat_tokens.append(token.replace(' ', ''))
                # also prepare automaton entries (add concat variants)
                # we'll add to Aho automaton after tokens list is complete
                try:
                    if lang == 'chinese':
                        # Chinese: substring match (no word boundaries)
                        pat = re.compile(re.escape(token))
                        patterns.append(pat)
                    else:
                        # Allow flexible separators between words so variants like
                        # 'behen-chod', 'behen chod', 'behen   chod' will match.
                        token_esc = re.escape(token)
                        token_esc = token_esc.replace(r'\ ', r'[\s\W_]+')
                        pat = re.compile(r'(?<!\w)'+token_esc+r'(?!\w)', re.IGNORECASE)
                        patterns.append(pat)
                        # also add a strict concatenated pattern for tokens with spaces
                        if ' ' in token:
                            try:
                                concat = token.replace(' ', '')
                                pat2 = re.compile(r'(?<!\w)'+re.escape(concat)+r'(?!\w)', re.IGNORECASE)
                                patterns.append(pat2)
                            except Exception:
                                pass
                except Exception:
                    continue
            ABUSE_PATTERNS[lang] = patterns

            # Build Aho-corasick automaton for this language when available
            if HAVE_AHO:
                try:
                    A = ahocorasick.Automaton()
                    added = False
                    for t in tokens:
                        if not t:
                            continue
                        A.add_word(t, t)
                        added = True
                        if ' ' in t:
                            s = t.replace(' ', '')
                            A.add_word(s, s)
                    if added:
                        A.make_automaton()
                        ABUSE_AHO[lang] = A
                    else:
                        ABUSE_AHO[lang] = None
                except Exception:
                    ABUSE_AHO[lang] = None

            # Build a combined regex for faster search: longer tokens first
            try:
                if tokens:
                    if lang == 'chinese':
                        combined = '|'.join(sorted((re.escape(t) for t in tokens), key=len, reverse=True))
                        ABUSE_COMBINED[lang] = re.compile(combined)
                    else:
                        # replace spaces with flexible separator class in combined pattern
                        parts = []
                        for t in sorted(tokens, key=len, reverse=True):
                            p = re.escape(t)
                            p = p.replace(r'\ ', r'[\s\W_]+')
                            parts.append(p)
                        ABUSE_COMBINED[lang] = re.compile('(?:' + '|'.join(parts) + ')', re.IGNORECASE)
                else:
                    ABUSE_COMBINED[lang] = None
            except Exception:
                ABUSE_COMBINED[lang] = None

            # Combined concatenated tokens regex (for collapsed ASR outputs)
            try:
                if concat_tokens and lang != 'chinese':
                    cat = '|'.join(sorted((re.escape(t) for t in concat_tokens), key=len, reverse=True))
                    ABUSE_CONCAT_COMBINED[lang] = re.compile('(?:' + cat + ')', re.IGNORECASE)
                else:
                    ABUSE_CONCAT_COMBINED[lang] = None
            except Exception:
                ABUSE_CONCAT_COMBINED[lang] = None
        # debug/info
        try:
            print(f"Loaded abuse words: total={len(ABUSE_SET)} english={len(ABUSE_DICT.get('english',()))} hindi={len(ABUSE_DICT.get('hindi',()))} chinese={len(ABUSE_DICT.get('chinese',()))} hinglish={len(ABUSE_DICT.get('hinglish',()))}")
        except Exception:
            pass

        # Build a global Aho-corasick automaton covering all languages
        if HAVE_AHO:
            try:
                Aall = ahocorasick.Automaton()
                added = False
                for lang, s in ABUSE_DICT.items():
                    for t in s:
                        if not t:
                            continue
                        token = unicodedata.normalize('NFKC', t.strip().lower())
                        if not token:
                            continue
                        Aall.add_word(token, (lang, token))
                        added = True
                        if ' ' in token:
                            Aall.add_word(token.replace(' ', ''), (lang, token.replace(' ', '')))
                if added:
                    Aall.make_automaton()
                    ABUSE_AHO['all'] = Aall
                else:
                    ABUSE_AHO['all'] = None
            except Exception:
                ABUSE_AHO['all'] = None

    try:
        nltk.data.find('corpora/wordnet')
    except LookupError:
        update_status(("Downloading NLTK data...", 20))
        try:
            nltk.download('wordnet')
        except Exception:
            pass

    try:
        # stopwords file lives under the repo assets directory
        sw_path = os.path.join(BASE_DIR, "assets", "stopwords.txt")
        with open(sw_path, "r", encoding="utf-8") as f:
            content_list = f.read().splitlines()

        # model artifacts: prefer SECURITY_DIR but fall back to repo root files
        tfidf_path = os.path.join(SECURITY_DIR, "tfidfVectorizer.pkl")
        model_path = os.path.join(SECURITY_DIR, "LinearSVC.pkl")
        if not os.path.isfile(tfidf_path):
            tfidf_path = os.path.join(BASE_DIR, "tfidfVectorizer.pkl")
        if not os.path.isfile(model_path):
            model_path = os.path.join(BASE_DIR, "LinearSVC.pkl")

        with open(tfidf_path, "rb") as f:
            vocab = pickle.load(f)
        with open(model_path, "rb") as f:
            trained_model = pickle.load(f)
        MODELS_LOADED = True
        update_status(("AI model loaded.", 50))
    except Exception:
        MODELS_LOADED = False
        update_status(("Model not found; using keyword detection only.", 50))

    # Initialize BERT-based multilingual detector (zero-shot)
    global detector, detector_queue
    detector = None
    detector_queue = None
    if HAVE_BERT and BertDetector is not None:
        try:
            # prefer_fast=True will try lightweight models first for lower latency
            update_status(("Initializing BERT detector...", 65))
            detector = BertDetector(prefer_fast=True, device="cpu")
            update_status(("BERT detector initialized.", 75))
            if DetectorQueue is not None:
                detector_queue = DetectorQueue(detector, max_workers=2, callback=_bert_callback)
                update_status(("Async detector queue created.", 80))
        except Exception as e:
            detector = None
            detector_queue = None
            update_status(f"Failed to initialize BERT detector: {e}")

    # load abuse lists after model init attempt
    update_status(("Loading abuse word lists...", 85))
    load_abuse_lists()
    update_status(("Abuse word lists loaded.", 90))

    # Initialize a small, high-precision nudity keyword set for fast checks
    global NUDITY_SET, NUDITY_COMBINED, NUDITY_AHO
    try:
        # conservative list: high-precision nudity/sex keywords (avoid ambiguous words)
        nudity_keywords = [
            'porn', 'pornography', 'pornhub', 'xxx', 'nude', 'naked', 'breast', 'boobs',
            'tits', 'penis', 'vagina', 'sex', 'sexual', 'sexy', 'cum', 'orgasm'
        ]
        NUDITY_SET = set(nudity_keywords)
        # compile combined regex (word-boundary aware for latin scripts)
        parts = [r'(?<!\w)'+re.escape(w)+r'(?!\w)' for w in sorted(NUDITY_SET, key=len, reverse=True)]
        if parts:
            NUDITY_COMBINED = re.compile('(?:' + '|'.join(parts) + ')', re.IGNORECASE)
        else:
            NUDITY_COMBINED = None

        # Aho automaton for nudity if available
        if HAVE_AHO:
            try:
                A = ahocorasick.Automaton()
                added = False
                for t in NUDITY_SET:
                    if not t:
                        continue
                    A.add_word(t, t)
                    added = True
                if added:
                    A.make_automaton()
                    NUDITY_AHO = A
                else:
                    NUDITY_AHO = None
            except Exception:
                NUDITY_AHO = None
    except Exception:
        NUDITY_SET = set()
        NUDITY_COMBINED = None
        NUDITY_AHO = None
    update_status(("Nudity rules initialized.", 95))
    # final step
    update_status(("Setup complete.", 100))


def _bert_callback(result):
    # Called asynchronously when BERT detection completes.
    try:
        text = result.get('text')
        label = result.get('label')
        score = result.get('score')
        latency_ms = result.get('latency_ms')
        wall_ms = result.get('wall_ms')
        meta = result.get('meta')
        # Default: only print async results when BERT labels 'Bullying'.
        # Use `--verbose-async` to print all async results (including Non-Bullying).
        if ASYNC_VERBOSE:
            # verbose async output
            print(f"[ASYNC] Text: {text}\n    -> BERT: {label} (score={score:.2f}) model_latency={latency_ms:.1f}ms wall={wall_ms:.1f}ms")
            if label == 'Bullying':
                _report_detection(label, True, score, latency_ms, matched=None, timestamp=None, source='bert-async', sentence=text, prefix="    ")
        else:
            # quiet async mode: only show bullying confirmations
            if label == 'Bullying':
                _report_detection(label, True, score, latency_ms, matched=None, timestamp=None, source='bert-async', sentence=text, prefix="    ")
    except Exception:
        pass


def preprocess(text):
    text = re.sub('[^a-zA-Z ]', ' ', text)
    text = ' '.join(w for w in text.split() if len(w) > 3)
    return text


def predict_toxicity(text):
    # Add a small LRU cache to avoid recomputing identical texts repeatedly
    text_str = text if isinstance(text, str) else ""

    if not text_str or not text_str.strip():
        return ("Non-Bullying", False, 0.0, 0.0, None)

    try:
        return _predict_cached(text_str)
    except Exception:
        return ("Non-Bullying", False, 0.0, 0.0, None)


@lru_cache(maxsize=1024)
def _predict_cached(text_str):
    text_lower = text_str.lower()
    normalized_text = unicodedata.normalize('NFKC', text_lower)

    # Narrow candidate languages to reduce checking work
    def _candidate_languages(t):
        if not t:
            return list(ABUSE_DICT.keys())
        # Devanagari (Hindi) script
        if re.search(r'[\u0900-\u097F]', t):
            return ['hindi']
        # CJK
        if re.search(r'[\u4e00-\u9fff]', t):
            return ['chinese']
        # prefer configured recognizer language when it implies Hindi
        if LANGUAGE and LANGUAGE.lower().startswith('hi'):
            return ['hindi']
        # default to latin/roman text: check English and Hinglish and default
        return ['english', 'hinglish', 'default']

    candidate_langs = _candidate_languages(text_str)

    # 0) Fast nudity checks (high precision) — return immediately on hit
    try:
        if NUDITY_AHO:
            for end_index, found in NUDITY_AHO.iter(normalized_text):
                return ("Nudity", True, 0.99, 0.0, found)
        if NUDITY_COMBINED:
            m = NUDITY_COMBINED.search(normalized_text)
            if m:
                return ("Nudity", True, 0.95, 0.0, m.group(0))
    except Exception:
        pass

    # 1) Prefer per-language Aho/combined regex for abuse words
    if ABUSE_SET:
        for lang in candidate_langs:
            try:
                if HAVE_AHO:
                    aho = ABUSE_AHO.get(lang)
                    if aho:
                        for end_index, found in aho.iter(normalized_text):
                            matched = found
                            label = f"Bullying ({lang})"
                            return (label, True, 0.95, 0.0, matched)
                cre = ABUSE_COMBINED.get(lang)
                if cre:
                    m = cre.search(normalized_text)
                    if m:
                        label = f"Bullying ({lang})"
                        matched = m.group(0)
                        return (label, True, 0.95, 0.0, matched)
            except Exception:
                pass

        # 2) Global Aho automaton (fast multi-pattern match)
        try:
            if HAVE_AHO:
                Aall = ABUSE_AHO.get('all')
                if Aall:
                    for end_index, found in Aall.iter(normalized_text):
                        try:
                            lang_found, token_found = found
                        except Exception:
                            token_found = found
                        label = f"Bullying"
                        return (label, True, 0.95, 0.0, token_found)
        except Exception:
            pass

        # 3) Concatenated token check (ASR collapse cases)
        try:
            normalized_nopunct = re.sub(r'[\W_]+', '', normalized_text)
            for lang in candidate_langs:
                try:
                    ccre = ABUSE_CONCAT_COMBINED.get(lang)
                    if ccre and ccre.search(normalized_nopunct):
                        m = ccre.search(normalized_nopunct)
                        return ("Bullying", True, 0.90, 0.0, m.group(0))
                except Exception:
                    pass
        except Exception:
            pass

        # 4) Fast ML fallback: TF-IDF + LinearSVC with a higher precision threshold
        if MODELS_LOADED and vocab is not None and trained_model is not None:
            try:
                X = vocab.transform([text_str])
                # prefer predict_proba if available
                if hasattr(trained_model, 'predict_proba'):
                    prob = trained_model.predict_proba(X)[0]
                    pos = prob[1] if len(prob) > 1 else max(prob)
                    if pos >= 0.70:
                        return ("Bullying (model)", True, float(pos), 0.0, None)
                elif hasattr(trained_model, 'decision_function'):
                    df = trained_model.decision_function(X)
                    score = float(df[0]) if hasattr(df, '__len__') else float(df)
                    prob = 1.0 / (1.0 + math.exp(-score))
                    if prob >= 0.70:
                        return ("Bullying (model)", True, prob, 0.0, None)
                else:
                    pred = trained_model.predict(X)[0]
                    if str(pred).lower() in ('bullying', 'toxic', 'abuse', '1', 'true', 'y'):
                        return ("Bullying (model)", True, 0.85, 0.0, None)
            except Exception:
                pass

    # Fallback small, non-explicit keyword set for safety
    FALLBACK_KEYWORDS = {"bully", "hate", "kill", "harass", "threaten", "idiot", "dumb", "stupid"}
    for w in FALLBACK_KEYWORDS:
        if w in text_lower:
            return ("Bullying", True, 0.9, 0.0, w)

    # Enqueue for BERT classification (async) if available — do not enqueue repeated identical texts
    try:
        if detector_queue is not None:
            detector_queue.enqueue(text_str, meta=None)
    except Exception:
        pass

    # Return non-bullying immediately if no hit
    return ("Non-Bullying", False, 0.0, 0.0, None)


def _report_detection(label, is_bullying, score, latency_ms, matched=None, timestamp=None, source=None, sentence=None, prefix="    "):
    """Centralize console output for detection results.

    When `ONLY_SHOW_BULLY_ALERTS` is True we print a concise alert line
    containing: timestamp, matched token, score, and source.
    If `timestamp` is provided it should be a float seconds relative to
    session start (used with `seconds_to_srt_time`), otherwise wall time
    is printed.
    """
    if ONLY_SHOW_BULLY_ALERTS:
        if is_bullying:
            # Build timestamp string
            ts = None
            try:
                if timestamp is not None:
                    ts = seconds_to_srt_time(timestamp)
                else:
                    ts = time.strftime("%H:%M:%S")
            except Exception:
                ts = ""

            token = matched or label
            src = source or "keyword"
            sent = None
            try:
                if sentence:
                    sent = ' '.join(str(sentence).split())
            except Exception:
                sent = None
            # Print concise alert line with timestamp, token, score, source and sentence
            try:
                if sent:
                    print(f"[{ts}] TOXIC: {token} score={score:.2f} source={src} sentence=\"{sent}\"")
                else:
                    print(f"[{ts}] TOXIC: {token} score={score:.2f} source={src}")
            except Exception:
                if sent:
                    print(f"[{ts}] TOXIC: {token} source={src} sentence=\"{sent}\"")
                else:
                    print(f"[{ts}] TOXIC: {token} source={src}")
            # record alert and trigger email when two alerts accumulate
            try:
                alert = {'timestamp': ts, 'source': src, 'label': token or label, 'score': score, 'latency_ms': latency_ms, 'matched': matched, 'sentence': sent}
                with ALERT_LOCK:
                    ALERT_BUFFER.append(alert)
                    # Immediate send for very high-confidence hits, otherwise send after two alerts
                    try:
                        high_confidence = (isinstance(score, (int, float)) and float(score) >= 0.95)
                    except Exception:
                        high_confidence = False
                    if high_confidence or len(ALERT_BUFFER) >= 2:
                        alerts_to_send = ALERT_BUFFER[:2] if len(ALERT_BUFFER) >= 2 else ALERT_BUFFER[:1]
                        subject = "🚨 Abuse Alert: abusive content detected"
                        body = _format_alert_body(alerts_to_send)
                        _send_alert_email(subject, body)
                        # remove the sent alerts from buffer
                        del ALERT_BUFFER[:len(alerts_to_send)]
            except Exception:
                pass
    else:
        # verbose: show detection label and optional alert
        if latency_ms and latency_ms > 0.0:
            print(f"{prefix}-> {label} (score={score:.2f}) latency={latency_ms:.1f}ms")
        else:
            print(f"{prefix}-> {label} (score={score:.2f})")
        if is_bullying:
            if timestamp is not None:
                ts = seconds_to_srt_time(timestamp)
            else:
                ts = time.strftime("%H:%M:%S")
            sent = None
            try:
                if sentence:
                    sent = ' '.join(str(sentence).split())
            except Exception:
                sent = None
            if sent:
                print(f"{prefix}!!! ALERT: Bullying detected at {ts} (score={score:.2f}) source={source or 'keyword'} sentence=\"{sent}\"")
            else:
                print(f"{prefix}!!! ALERT: Bullying detected at {ts} (score={score:.2f}) source={source or 'keyword'}")
            # record alert and trigger email when two alerts accumulate
                try:
                    alert = {'timestamp': ts, 'source': source or 'keyword', 'label': label, 'score': score, 'latency_ms': latency_ms, 'matched': matched, 'sentence': sent}
                    with ALERT_LOCK:
                        ALERT_BUFFER.append(alert)
                        try:
                            high_confidence = (isinstance(score, (int, float)) and float(score) >= 0.95)
                        except Exception:
                            high_confidence = False
                        if high_confidence or len(ALERT_BUFFER) >= 2:
                            alerts_to_send = ALERT_BUFFER[:2] if len(ALERT_BUFFER) >= 2 else ALERT_BUFFER[:1]
                            subject = "🚨 Abuse Alert: abusive content detected"
                            body = _format_alert_body(alerts_to_send)
                            _send_alert_email(subject, body)
                            del ALERT_BUFFER[:len(alerts_to_send)]
                except Exception:
                    pass


def check_for_unsafe(text):
    label, is_bullying, _, _, _ = predict_toxicity(text)
    if is_bullying:
        raise UnsafeContentDetected(f"Bullying detected: {label}")
    return label, is_bullying


def seconds_to_srt_time(sec):
    millis = int((sec - int(sec)) * 1000)
    s = int(sec) % 60
    m = (int(sec) // 60) % 60
    h = int(sec) // 3600
    return f"{h:02}:{m:02}:{s:02},{millis:03}"


def write_subtitle(idx, start, end, text):
    with open(SUBTITLE_FILE, "a", encoding="utf-8") as f:
        f.write(f"{idx}\n{seconds_to_srt_time(start)} --> {seconds_to_srt_time(end)}\n{text}\n\n")


# ===========================
#      MAIN PROGRAM
# ===========================

def main():
    load_dotenv()
    setup_nltk_and_model()
    if ONLY_SHOW_BULLY_ALERTS:
        print("Only-alerts mode enabled (showing abusive tokens only). Use --no-only-alerts to disable.")

    with open(SUBTITLE_FILE, "w", encoding="utf-8") as f:
        f.write("")

    # If running in dry-run/test mode, simulate audio input via sample texts
    if TEST_MODE:
        print("Running in --dry-run mode: simulating audio input.")
        sample_texts = [
            "Hello everyone, welcome to the meeting.",
            "I will not harass anyone here.",
            "You are an idiot and I will kill your chances",  # contains toxic keywords
            "You are stupid and I hate you",  # second toxic line to trigger email
            "Let's keep this productive and kind."
        ]
        session_start = time.time()
        idx = 1
        for i, text in enumerate(sample_texts):
            start_rel = i * CHUNK_SECONDS
            end_rel = start_rel + CHUNK_SECONDS
            if not ONLY_SHOW_BULLY_ALERTS:
                print(f"[{seconds_to_srt_time(start_rel)}] {text}")
            write_subtitle(idx, start_rel, end_rel, text)
            # Immediate low-latency check + async BERT enqueue
            try:
                label, is_bullying, score, latency_ms, matched = predict_toxicity(text)
                _report_detection(label, is_bullying, score, latency_ms, matched=matched, timestamp=start_rel, source='immediate', sentence=text, prefix="    ")
            except Exception:
                pass
            idx += 1
        print("Dry-run complete. Subtitles saved to live_subtitles.srt")
        return

    recognizer = sr.Recognizer()
    session_start = time.time()

    # If an input WAV file was provided, process it in CHUNK_SECONDS slices
    if INPUT_FILE:
        print(f"Processing input file: {INPUT_FILE}")
        try:
            wf = wave.open(INPUT_FILE, 'rb')
        except Exception as e:
            print("Error opening input file:", e)
            sys.exit(1)

        frames_per_chunk = int(CHUNK_SECONDS * wf.getframerate())
        idx = 1
        while True:
            frames = wf.readframes(frames_per_chunk)
            if not frames:
                break

            buf = io.BytesIO()
            with wave.open(buf, 'wb') as out:
                out.setnchannels(wf.getnchannels())
                out.setsampwidth(wf.getsampwidth())
                out.setframerate(wf.getframerate())
                out.writeframes(frames)
            buf.seek(0)

            with sr.AudioFile(buf) as source:
                audio = recognizer.record(source)

            try:
                text = recognizer.recognize_google(audio, language=LANGUAGE).strip()
            except:
                continue

            start_rel = (idx - 1) * CHUNK_SECONDS
            end_rel = start_rel + CHUNK_SECONDS
            if not ONLY_SHOW_BULLY_ALERTS:
                print(f"[{seconds_to_srt_time(start_rel)}] {text}")
            write_subtitle(idx, start_rel, end_rel, text)
            # BERT detection for live/text input
            try:
                label, is_bullying, score, latency_ms, matched = predict_toxicity(text)
                _report_detection(label, is_bullying, score, latency_ms, matched=matched, timestamp=start_rel, source='file', sentence=text, prefix="    ")
            except Exception:
                pass
            idx += 1

        wf.close()
        print("Input-file processing complete. Subtitles saved to live_subtitles.srt")
        return

    # Initialize audio backend depending on availability
    if HAVE_SOUNDCARD:
        try:
            speaker = sc.default_speaker()
            mic = sc.get_microphone(id=speaker.id, include_loopback=True)
        except Exception as e:
            print("Error initializing soundcard audio:", e)
            sys.exit(1)
    else:
        # `sd` was imported earlier when soundcard was unavailable
        try:
            sd.default.samplerate = SAMPLE_RATE
        except Exception:
            pass

    print("\nRunning...\n")

    idx = 1

    if HAVE_SOUNDCARD:
        with mic.recorder(samplerate=SAMPLE_RATE) as recorder:
            while True:
                start_abs = time.time()
                start_rel = start_abs - session_start
                end_rel = start_rel + CHUNK_SECONDS

                # Capture audio
                data = recorder.record(numframes=int(SAMPLE_RATE * CHUNK_SECONDS))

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
                except:
                    continue

                if not text:
                    continue

                if not ONLY_SHOW_BULLY_ALERTS:
                    print(f"[{seconds_to_srt_time(start_rel)}] {text}")

                # Write subtitle entry
                write_subtitle(idx, start_rel, end_rel, text)
                # Immediate low-latency check + async BERT enqueue
                try:
                    label, is_bullying, score, latency_ms, matched = predict_toxicity(text)
                    _report_detection(label, is_bullying, score, latency_ms, matched=matched, timestamp=start_rel, source='live', sentence=text, prefix="    ")
                except Exception:
                    pass
                idx += 1
    else:
        while True:
            start_abs = time.time()
            start_rel = start_abs - session_start
            end_rel = start_rel + CHUNK_SECONDS

            # Capture audio using sounddevice
            data = sd.rec(int(SAMPLE_RATE * CHUNK_SECONDS), samplerate=SAMPLE_RATE, channels=1, dtype='float32')
            sd.wait()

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
            except:
                continue

            if not text:
                continue

            if not ONLY_SHOW_BULLY_ALERTS:
                print(f"[{seconds_to_srt_time(start_rel)}] {text}")

            # Write subtitle entry
            write_subtitle(idx, start_rel, end_rel, text)
            # Immediate low-latency check + async BERT enqueue
            try:
                label, is_bullying, score, latency_ms, matched = predict_toxicity(text)
                _report_detection(label, is_bullying, score, latency_ms, matched=matched, timestamp=start_rel, source='live', sentence=text, prefix="    ")
            except Exception:
                pass
            idx += 1

    print("👋 Exiting. Subtitles saved to live_subtitles.srt")


if __name__ == "__main__":
    main()

# Alias for backward compatibility
_send_alert_email = send_email_notification
