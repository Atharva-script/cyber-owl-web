import requests
import json

BASE_URL = "http://127.0.0.1:5000/api"

def test_forgot_code_request(email):
    print(f"Testing Forgot Code Request for: {email}")
    url = f"{BASE_URL}/forgot-code/request"
    try:
        response = requests.post(url, json={'email': email})
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.json()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    # Use the email known to exist
    test_forgot_code_request("saqlain2210naik@gmail.com")
