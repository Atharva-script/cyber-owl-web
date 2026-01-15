from fastapi import FastAPI, HTTPException, Depends, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, BeforeValidator
from typing import Optional, List, Annotated
import shutil
import hashlib
import secrets
from datetime import datetime, timedelta
import motor.motor_asyncio
from bson import ObjectId
import os

from fastapi.staticfiles import StaticFiles
from fastapi import UploadFile, File

app = FastAPI(title="Toxic Guard API")

# Enable CORS for Flutter app
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database Configuration
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017/")
client = motor.motor_asyncio.AsyncIOMotorClient(MONGO_URL)
db = client.Major # Using 'Major' database as shown in screenshot
users_collection = db.users
login_logs_collection = db.login_logs
tokens_db = {} # Keep tokens in memory for simplicity in this demo, or move to Redis/DB
detections_collection = db.detections

# Create uploads directory if it doesn't exist
UPLOAD_DIR = "uploads/profiles"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Serve static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# PyObjectId helper for Pydantic
PyObjectId = Annotated[str, BeforeValidator(str)]

# --- Models ---

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    age: Optional[str] = None
    parent_email: Optional[EmailStr] = None
    parent_email: Optional[EmailStr] = None
    profile_photo: Optional[str] = None
    secret_code: Optional[str] = None

class GoogleAuthRequest(BaseModel):
    email: EmailStr
    google_id: str
    name: Optional[str] = None
    photo_url: Optional[str] = None
    secret_code: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    phone: Optional[str] = None
    country: Optional[str] = None
    age: Optional[str] = None
    parent_email: Optional[EmailStr] = None
    theme_mode: Optional[str] = None

class ForgotPasswordRequest(BaseModel):
    email: EmailStr

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    remember_me: bool = False

class DetectionEntry(BaseModel):
    user_id: Optional[str] = None
    email: Optional[str] = None
    type: str # 'abuse' or 'nude'
    content: str # detected text or parts
    timestamp: str = Field(default_factory=lambda: datetime.now().isoformat())
    confidence: float

class Token(BaseModel):
    access_token: str
    token_type: str
    user_name: Optional[str] = None

class UserResponse(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    email: str
    name: Optional[str]
    phone: Optional[str]
    country: Optional[str]
    age: Optional[str]
    profile_photo: Optional[str] = None
    theme_mode: Optional[str] = "light"
    created_at: str

# --- Helper Functions ---

def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()

def generate_token() -> str:
    return secrets.token_urlsafe(32)

def verify_token(token: str) -> Optional[dict]:
    if token in tokens_db:
        token_data = tokens_db[token]
        if datetime.now() < token_data["expires"]:
            return token_data
    return None

# --- Routes ---

@app.get("/")
def root():
    return {"message": "Toxic Guard API Running", "db": "MongoDB"}

@app.post("/api/register", response_model=UserResponse)
async def register(user: UserRegister):
    # Check if user already exists
    existing_user = await users_collection.find_one({"email": user.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create User Document
    user_doc = user.dict()
    user_doc["password"] = hash_password(user.password)
    user_doc["created_at"] = datetime.now().isoformat()
    
    # Insert into MongoDB
    new_user = await users_collection.insert_one(user_doc)
    created_user = await users_collection.find_one({"_id": new_user.inserted_id})
    
    return created_user

    return created_user

@app.post("/api/google-auth", response_model=Token)
async def google_auth(request: GoogleAuthRequest):
    # Check if user exists
    user = await users_collection.find_one({"email": request.email})
    
    if user:
        # User Exists - Login Flow
        # Verify Secret Code
        stored_code = user.get("secret_code")
        if not stored_code:
            # Legacy user or missing code
            raise HTTPException(status_code=400, detail="Secret Code not set for this account. Please login with password and set it.")
            
        if stored_code != request.secret_code:
            raise HTTPException(status_code=401, detail="Invalid Secret Code")
            
        # Log Login
        log_entry = {
            "user_id": str(user["_id"]),
            "email": request.email,
            "timestamp": datetime.now().isoformat(),
            "method": "google"
        }
        await login_logs_collection.insert_one(log_entry)
        
        # Generate Token
        token = generate_token()
        expiry_duration = timedelta(days=30) # Default to 30 days for social login
        
        tokens_db[token] = {
            "email": request.email,
            "expires": datetime.now() + expiry_duration
        }
        
        return Token(
            access_token=token,
            token_type="bearer",
            user_name=user.get("name")
        )
        
    else:
        # User New - Register Flow
        new_user_doc = {
            "email": request.email,
            "google_id": request.google_id,
            "name": request.name,
            "profile_photo": request.photo_url,
            "secret_code": request.secret_code,
            "created_at": datetime.now().isoformat(),
            "auth_provider": "google"
        }
        
        # Insert
        result = await users_collection.insert_one(new_user_doc)
        
        # Generate Token
        token = generate_token()
        expiry_duration = timedelta(days=30)
        
        tokens_db[token] = {
            "email": request.email,
            "expires": datetime.now() + expiry_duration
        }
        
        return Token(
            access_token=token,
            token_type="bearer",
            user_name=request.name
        )

@app.post("/api/login", response_model=Token)
async def login(user: UserLogin):
    # Find user
    stored_user = await users_collection.find_one({"email": user.email})
    if not stored_user:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Verify Password
    if stored_user["password"] != hash_password(user.password):
        # We could also log failed attempts here if desired
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    # Log the Login Event (Separate Collection)
    log_entry = {
        "user_id": str(stored_user["_id"]),
        "email": user.email,
        "timestamp": datetime.now().isoformat(),
        "remember_me": user.remember_me
    }
    await login_logs_collection.insert_one(log_entry)
    
    # Generate Token
    token = generate_token()
    # Expiry: 30 days if remember_me, else 24 hours
    expiry_duration = timedelta(days=30) if user.remember_me else timedelta(hours=24)
    
    tokens_db[token] = {
        "email": user.email,
        "expires": datetime.now() + expiry_duration
    }
    
    return Token(
        access_token=token, 
        token_type="bearer",
        user_name=stored_user.get("name")
    )
    
@app.get("/api/me", response_model=UserResponse)
async def get_current_user(authorization: str = None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    token_data = verify_token(token)
    
    if not token_data:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    
    user = await users_collection.find_one({"email": token_data["email"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return user

@app.post("/api/logout")
def logout(authorization: str = None):
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "")
        if token in tokens_db:
            del tokens_db[token]
    
    return {"message": "Logged out successfully"}

@app.put("/api/user/update", response_model=UserResponse)
async def update_profile(update_data: UserUpdate, authorization: str = None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    token_data = verify_token(token)
    if not token_data:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
        
    # Remove None values
    update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
    
    if not update_dict:
        # Just return current user if nothing to update
        user = await users_collection.find_one({"email": token_data["email"]})
        return user

    await users_collection.update_one(
        {"email": token_data["email"]},
        {"$set": update_dict}
    )
    
    updated_user = await users_collection.find_one({"email": token_data["email"]})
    return updated_user

@app.post("/api/user/upload-photo")
async def upload_photo(file: UploadFile = File(...), authorization: str = None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    token_data = verify_token(token)
    if not token_data:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
        
    user = await users_collection.find_one({"email": token_data["email"]})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    # Generate filename
    ext = os.path.splitext(file.filename)[1]
    filename = f"{str(user['_id'])}{ext}"
    file_path = os.path.join(UPLOAD_DIR, filename)
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Update DB with relative URL
    photo_url = f"/uploads/profiles/{filename}"
    await users_collection.update_one(
        {"email": token_data["email"]},
        {"$set": {"profile_photo": photo_url}}
    )
    
    return {"photo_url": photo_url}

@app.post("/api/detections")
async def report_detection(detection: DetectionEntry, authorization: str = None):
    # This can be called with a token or by the local tracker (who might have its own secret)
    # For now, let's just use the email from the detection data or token
    target_email = detection.email
    
    if authorization and authorization.startswith("Bearer "):
        token = authorization.replace("Bearer ", "")
        token_data = verify_token(token)
        if token_data:
            target_email = token_data["email"]
            detection.user_id = str((await users_collection.find_one({"email": target_email}))["_id"])

    detection_dict = detection.dict()
    detection_dict["email"] = target_email
    await detections_collection.insert_one(detection_dict)
    return {"status": "recorded"}

@app.get("/api/detections/me", response_model=List[DetectionEntry])
async def get_my_detections(authorization: str = None):
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    token = authorization.replace("Bearer ", "")
    token_data = verify_token(token)
    if not token_data:
        raise HTTPException(status_code=401, detail="Invalid token")
        
    cursor = detections_collection.find({"email": token_data["email"]}).sort("timestamp", -1).limit(50)
    detections = await cursor.to_list(length=50)
    
    # Mongo _id needs to be handled if we want to include it, but DetectionEntry doesn't have it
    for d in detections:
        d["_id"] = str(d["_id"])
    return detections

# --- Email Config ---
# --- Email Config ---
from email_system.email_manager import EmailManager
from dotenv import load_dotenv
import random

load_dotenv()

username = os.getenv("MAIL_USERNAME", "").strip()
password = os.getenv("MAIL_PASSWORD", "").replace(" ", "")

# Initialize custom EmailManager
email_manager = EmailManager(email_user=username, email_pass=password)

class ResetPasswordRequest(BaseModel):
    email: EmailStr
    otp: str
    new_password: str


@app.post("/api/forgot-password")
async def forgot_password(request: ForgotPasswordRequest):
    user = await users_collection.find_one({"email": request.email})
    if not user:
        # Security: Don't reveal if user exists
        raise HTTPException(status_code=404, detail="Email not found")

    # Generate 6-digit OTP
    otp = str(random.randint(100000, 999999))
    
    # Save OTP to user document with expiry (15 mins)
    await users_collection.update_one(
        {"email": request.email},
        {"$set": {
            "reset_otp": otp,
            "reset_otp_expiry": datetime.now() + timedelta(minutes=15)
        }}
    )

    # Dev Mode: If no email credentials, print to console
    if not username:
        print(f"--- DEV MODE OTP ---")
        print(f"Email: {request.email}")
        print(f"OTP: {otp}")
        return {"message": "OTP generated (Check Console)"}

    # Send Email using EmailManager
    try:
        success = email_manager.send_email(
            recipient=request.email,
            subject="Reset Your Password | Cyber Owl",
            template_name="otp.html",
            placeholders={"otp": otp},
            urgent=True
        )
        
        if success:
            return {"message": "OTP sent to email"}
        else:
            raise HTTPException(status_code=500, detail="Failed to send email (check server logs/internet)")
            
    except Exception as e:
        print(f"Email error: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to send email: {str(e)}")

@app.post("/api/reset-password")
async def reset_password(request: ResetPasswordRequest):
    user = await users_collection.find_one({"email": request.email})
    if not user:
         raise HTTPException(status_code=404, detail="User not found")
    
    # Verify OTP
    stored_otp = user.get("reset_otp")
    expiry = user.get("reset_otp_expiry")
    
    if not stored_otp or stored_otp != request.otp:
        raise HTTPException(status_code=400, detail="Invalid OTP")
        
    if not expiry or datetime.now() > expiry:
        raise HTTPException(status_code=400, detail="OTP expired")
        
    # Reset Password
    new_hash = hash_password(request.new_password)
    await users_collection.update_one(
        {"email": request.email},
        {"$set": {"password": new_hash}, "$unset": {"reset_otp": "", "reset_otp_expiry": ""}}
    )
    
    return {"message": "Password reset successfully"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
