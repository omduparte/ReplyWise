# routers/user.py
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from pymongo import MongoClient
from ..models.schemas import User, UserCreate, UserUpdate, UserResponse
from ..models.dto import UserDTO
from ..services.user_service import UserService
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/auth", tags=["Authentication"])

# Security
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-here-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# Database connection function (replacing the missing mongodb.py import)
def get_database():
    """Get MongoDB database connection"""
    mongo_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
    database_name = os.getenv("MONGODB_DB_NAME", "reply_wise")
    
    try:
        client = MongoClient(mongo_uri)
        db = client[database_name]
        print(f"Connected to MongoDB: {database_name}")
        return db
    except Exception as e:
        print(f"Error connecting to MongoDB: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database connection failed"
        )

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class TokenData(BaseModel):
    email: Optional[str] = None

class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    message: Optional[str] = None
    token: Optional[Token] = None
    error: Optional[str] = None

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(email=email)
    except JWTError:
        raise credentials_exception
    
    db = get_database()
    user_service = UserService(db)
    user = await user_service.get_user_by_email(token_data.email)
    if user is None:
        raise credentials_exception
    return user

@router.post("/signup", response_model=LoginResponse)
async def signup(user_data: UserCreate):
    try:
        db = get_database()
        user_service = UserService(db)
        
        # Check if user already exists
        existing_user = await user_service.get_user_by_email(user_data.email)
        if existing_user:
            return LoginResponse(
                success=False,
                error="Email already registered"
            )
        
        # Create new user
        user_dto = UserDTO(
            name=user_data.name,
            email=user_data.email,
            hashed_password=get_password_hash(user_data.password),
            phone_number=user_data.phone_number,
            designation=user_data.designation,
            company=user_data.company,
            industry=user_data.industry,
            communication_style=user_data.communication_style,
            preferred_tone=user_data.preferred_tone,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
            gmail_connected=False,
            gmail_token=None
        )
        
        created_user = await user_service.create_user(user_dto)
        
        # Create token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": created_user.email}, expires_delta=access_token_expires
        )
        
        user_response = UserResponse(
            id=str(created_user.id),
            name=created_user.name,
            email=created_user.email,
            phone_number=created_user.phone_number,
            designation=created_user.designation,
            company=created_user.company,
            industry=created_user.industry,
            communication_style=created_user.communication_style,
            preferred_tone=created_user.preferred_tone,
            gmail_connected=created_user.gmail_connected
        )
        
        return LoginResponse(
            success=True,
            message="User created successfully",
            token=Token(
                access_token=access_token,
                token_type="bearer",
                user=user_response
            )
        )
        
    except Exception as e:
        print(f"Signup error: {str(e)}")
        return LoginResponse(
            success=False,
            error=str(e)
        )

@router.post("/login", response_model=LoginResponse)
async def login(login_data: LoginRequest):
    try:
        print(f"Login attempt for: {login_data.email}")
        
        db = get_database()
        user_service = UserService(db)
        
        # Get user
        user = await user_service.get_user_by_email(login_data.email)
        print(f"User found: {user is not None}")
        
        if not user:
            return LoginResponse(
                success=False,
                error="Invalid email or password"
            )
        
        # Verify password
        if not verify_password(login_data.password, user.hashed_password):
            print("Password verification failed")
            return LoginResponse(
                success=False,
                error="Invalid email or password"
            )
        
        print("Password verified successfully")
        
        # Create token
        access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": user.email}, expires_delta=access_token_expires
        )
        
        user_response = UserResponse(
            id=str(user.id),
            name=user.name,
            email=user.email,
            phone_number=user.phone_number,
            designation=user.designation,
            company=user.company,
            industry=user.industry,
            communication_style=user.communication_style,
            preferred_tone=user.preferred_tone,
            gmail_connected=user.gmail_connected
        )
        
        print(f"Login successful for: {user.email}")
        
        return LoginResponse(
            success=True,
            message="Login successful",
            token=Token(
                access_token=access_token,
                token_type="bearer",
                user=user_response
            )
        )
        
    except Exception as e:
        print(f"Login error: {str(e)}")
        return LoginResponse(
            success=False,
            error=str(e)
        )

@router.get("/check-email/{email}")
async def check_email(email: str):
    try:
        db = get_database()
        user_service = UserService(db)
        user = await user_service.get_user_by_email(email)
        return {"available": user is None}
    except Exception as e:
        return {"available": False, "error": str(e)}

@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    return UserResponse(
        id=str(current_user.id),
        name=current_user.name,
        email=current_user.email,
        phone_number=current_user.phone_number,
        designation=current_user.designation,
        company=current_user.company,
        industry=current_user.industry,
        communication_style=current_user.communication_style,
        preferred_tone=current_user.preferred_tone,
        gmail_connected=current_user.gmail_connected
    )