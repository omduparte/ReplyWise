# reply_wise/utils/jwt.py
import os
from datetime import datetime, timedelta
from jose import JWTError, jwt
from fastapi import HTTPException, Request, Depends
from fastapi.security import OAuth2PasswordBearer
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

# Get from environment variables
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

# OAuth2 scheme for token extraction
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

# ========================================
# NEW FUNCTIONS (for email OAuth)
# ========================================

def create_access_token(data: dict, expires_delta: timedelta = None) -> str:
    """
    Generate JWT access token.
    
    Args:
        data: Payload to encode (e.g., {"user_id": "...", "email": "..."})
        expires_delta: Optional custom expiration time
        
    Returns:
        str: Encoded JWT token
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return encoded_jwt


def decode_access_token(token: str) -> dict:
    """
    Decode and validate JWT token.
    
    Args:
        token: JWT token string
        
    Returns:
        dict: Decoded payload
        
    Raises:
        HTTPException: If token is invalid or expired
    """
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except JWTError:
        raise HTTPException(401, "Invalid or expired token")


def get_current_user(token: str = Depends(oauth2_scheme)):
    """
    Get current user from JWT token.
    Used as a dependency in protected routes.
    """
    try:
        # Decode JWT token
        payload = decode_access_token(token)
        
        # Extract user info
        user_id = payload.get("user_id") or payload.get("id")
        email = payload.get("email")
        
        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication credentials",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        return {"id": user_id, "email": email}
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=401,
            detail="Token has expired",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except jwt.JWTError:
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )


# ========================================
# OLD JWTHANDLER CLASS (for existing code)
# ========================================

class JwtHandler:
    """
    Legacy JWT handler class - kept for backward compatibility.
    Used by: schemas.py, user.py
    """
    
    @staticmethod
    def encode(payload: dict, expires_delta: timedelta = None) -> str:
        """
        Encode payload into JWT token.
        
        Args:
            payload: Data to encode
            expires_delta: Token expiration time
            
        Returns:
            str: JWT token
        """
        to_encode = payload.copy()
        
        if expires_delta:
            expire = datetime.utcnow() + expires_delta
        else:
            expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        
        to_encode.update({"exp": expire})
        encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
        
        return encoded_jwt
    
    @staticmethod
    def decode(token: str) -> dict:
        """
        Decode JWT token.
        
        Args:
            token: JWT token string
            
        Returns:
            dict: Decoded payload
            
        Raises:
            JWTError: If token is invalid or expired
        """
        try:
            payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
            return payload
        except JWTError as e:
            raise JWTError("Invalid or expired token") from e


# ========================================
# JWT MIDDLEWARE (FIXED VERSION)
# ========================================

class JwtMiddleware(BaseHTTPMiddleware):
    """
    Middleware to validate JWT tokens on protected routes.
    
    Usage in app.py:
        app.add_middleware(JwtMiddleware, exempt_routes=["/auth/login", "/docs"])
    """
    
    def __init__(self, app, exempt_routes: list = None):
        super().__init__(app)
        self.exempt_routes = exempt_routes or []
    
    async def dispatch(self, request: Request, call_next):
        # ========================================
        # 🔥 CRITICAL FIX: Skip OPTIONS requests (CORS preflight)
        # ========================================
        if request.method == "OPTIONS":
            print(f"✅ OPTIONS Preflight: {request.url.path} - Skipping JWT")
            return await call_next(request)
        
        # Print for debugging
        print(f"🔥 JWT MIDDLEWARE: {request.method} {request.url.path}")
        
        # Check if route is exempt from JWT validation
        is_exempt = False
        current_path = request.url.path
        
        for route in self.exempt_routes:
            # Match exact or starts with route
            if current_path == route or current_path.startswith(route + "/"):
                is_exempt = True
                break
        
        if is_exempt:
            print(f"✅ EXEMPTED: {request.url.path}")
            return await call_next(request)
        
        print(f"🔒 PROTECTED: {request.url.path}")
        
        # Get Authorization header
        auth_header = request.headers.get("Authorization")
        
        if not auth_header:
            print("❌ Missing Authorization header")
            return JSONResponse(
                status_code=401,
                content={
                    "status": False,
                    "message": "Authentication required",
                    "detail": "Missing Authorization header"
                }
            )
        
        # Extract token from "Bearer <token>"
        try:
            scheme, token = auth_header.split()
            if scheme.lower() != "bearer":
                print(f"❌ Invalid scheme: {scheme}")
                return JSONResponse(
                    status_code=401,
                    content={
                        "status": False,
                        "message": "Invalid authentication",
                        "detail": "Invalid authentication scheme. Use 'Bearer'"
                    }
                )
        except ValueError:
            print("❌ Invalid Authorization format")
            return JSONResponse(
                status_code=401,
                content={
                    "status": False,
                    "message": "Invalid authentication",
                    "detail": "Invalid Authorization header format. Expected: 'Bearer <token>'"  
                }
            )
        
        # Validate token
        try:
            payload = decode_access_token(token)
            
            # 🚨 CRITICAL FIX: Properly extract ALL fields from JWT
            user_id = payload.get("user_id") or payload.get("id")
            email = payload.get("email")
            
            # Attach user info to request state (ALL FIELDS)
            request.state.user = {
                "id": user_id,
                "user_id": user_id,
                "email": email
            }
            request.state.user_id = user_id
            request.state.user_email = email
            
            print(f"✅ JWT VALID: user_id={user_id}, email={email}")
            
        except HTTPException as e:
            print(f"❌ JWT Error: {e.detail}")
            return JSONResponse(
                status_code=e.status_code,
                content={
                    "status": False,
                    "message": "Authentication failed",
                    "detail": e.detail
                }
            )
        except Exception as e:
            print(f"❌ JWT Validation Exception: {str(e)}")
            return JSONResponse(
                status_code=401,
                content={
                    "status": False,
                    "message": "Authentication failed",
                    "detail": f"Token validation error: {str(e)}"
                }
            )
        
        # Continue to route handler
        return await call_next(request)