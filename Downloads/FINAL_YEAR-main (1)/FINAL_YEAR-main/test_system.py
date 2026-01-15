import requests
import json
import time
import os
from dotenv import load_dotenv

def test_api_health():
    print("--- Testing API Health ---")
    try:
        response = requests.get("http://localhost:5000/api/config", timeout=5)
        print(f"Status: {response.status_code}")
        print(f"Config: {json.dumps(response.json(), indent=2)}")
        return True
    except Exception as e:
        print(f"API Health Check Failed: {e}")
        return False

def test_email_system_direct():
    print("\n--- Testing Email System Direct ---")
    # Load env for credentials
    load_dotenv()
    
    # Try to import from the project structure
    import sys
    sys.path.append(os.getcwd())
    
    try:
        from email_system.email_manager import EmailManager
        
        user = os.getenv("MAIL_USERNAME", "cyberowl19@gmail.com").strip()
        pw = os.getenv("MAIL_PASSWORD", "yndj pnhv bnbi sucd").replace(" ", "")
        target = os.getenv("ALERT_EMAIL_TO", "naikmuhammadsaqlain@gmail.com")
        
        print(f"Using Sender: {user}")
        print(f"Targeting: {target}")
        
        em = EmailManager(user, pw)
        
        # Test 1: OTP Template
        print("Sending Test OTP Email...")
        success_otp = em.send_email(
            recipient=target,
            subject="[TEST] Verification Code",
            template_name="otp.html",
            placeholders={"otp": "999888"},
            urgent=True
        )
        print(f"OTP Email Success: {success_otp}")
        
        # Test 2: Abuse Template
        print("Sending Test Abuse Detection Email...")
        alerts_html = """
        <div style="background-color: #ffffff; border: 1px solid #fee2e2; padding: 20px; margin-bottom: 16px; border-radius: 12px; position: relative; overflow: hidden;">
            <div style="position: absolute; top: 0; left: 0; width: 4px; height: 100%; background: #ef4444;"></div>
            <p style="margin: 0; color: #0f172a; font-size: 16px;">"This is a automated test alert from the Cyber Owl System."</p>
        </div>
        """
        success_abuse = em.send_email(
            recipient=target,
            subject="[TEST] Abuse Content Alert",
            template_name="abuse_content_detected.html",
            placeholders={"alert_details": alerts_html},
            urgent=True
        )
        print(f"Abuse Email Success: {success_abuse}")
        
        return success_otp and success_abuse
    except Exception as e:
        print(f"Email System Test Failed: {e}")
        import traceback
        traceback.print_exc()
        return False

if __name__ == "__main__":
    api_ok = test_api_health()
    email_ok = test_email_system_direct()
    
    print("\n" + "="*30)
    print(f"API SERVER: {'PASSED' if api_ok else 'FAILED'}")
    print(f"EMAIL SYSTEM: {'PASSED' if email_ok else 'FAILED'}")
    print("="*30)
