from fastapi import APIRouter, HTTPException, Request, Depends, status
from fastapi.responses import JSONResponse
from reply_wise.models.schemas import (
    User, 
    UserSignupRequest, 
    UserLoginRequest, 
    UserProfileUpdateRequest,
    UserResponse,
    Designation,
    Industry,
    CommunicationStyle,
    PreferredTone
)
from reply_wise.utils.jwt import JwtHandler
from bson import ObjectId
from datetime import datetime, timedelta
import re

router = APIRouter(prefix="/auth", tags=["Authentication"])

# =====================================================
# SIGNUP WITH ENHANCED PROFILE
# =====================================================
@router.post("/signup", response_model=dict)
async def signup(user_data: UserSignupRequest, request: Request):
    """
    Create new user with enhanced profile fields.
    """
    try:
        print(f"📝 Signup attempt for: {user_data.email}")
        
        # Check if user already exists
        existing_user = User.objects(email=user_data.email).first()
        if existing_user:
            print(f"❌ Email already exists: {user_data.email}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User with this email already exists"
            )
        
        # Create new user with all fields
        new_user = User(
            name=user_data.name,
            email=user_data.email,
            password=user_data.password,  # Will be hashed in pre_save

            # Enhanced profile fields
            designation=user_data.designation or Designation.OTHER.value,
            company=user_data.company or "",
            industry=user_data.industry or Industry.OTHER.value,
            communication_style=user_data.communication_style or CommunicationStyle.FORMAL.value,
            preferred_tone=user_data.preferred_tone or PreferredTone.PROFESSIONAL.value,

            # Legacy fields
            phone_number=user_data.phone_number or "",
            company_name=user_data.company_name or ""
        )

        # Validate and save
        new_user.save()
        
        print(f"✅ User created successfully: {user_data.email}")

        # 🔥 FIX: Return success without auto-login
        return {
            "success": True,
            "message": "Account created successfully. Please login.",
            "user": {
                "id": str(new_user.id),
                "name": new_user.name,
                "email": new_user.email,
                "designation": new_user.designation,
                "company": new_user.company,
                "industry": new_user.industry,
                "communication_style": new_user.communication_style,
                "preferred_tone": new_user.preferred_tone
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Signup error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error creating user: {str(e)}"
        )
    


# =====================================================
# LOGIN WITH PROPER REDIRECT
# =====================================================
@router.post("/login", response_model=dict)
async def login(login_data: UserLoginRequest, request: Request):
    """
    Login user and return JWT token.
    """
    try:
        print(f"🔐 Login attempt for: {login_data.email}")
        
        # Find user by email
        user = User.objects(email=login_data.email).first()
        if not user:
            print(f"❌ User not found: {login_data.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )

        # Check password
        if not user.check_password(login_data.password):
            print(f"❌ Invalid password for: {login_data.email}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid email or password"
            )

        # Check if user is active
        if user.status != "active":
            print(f"❌ Inactive account: {login_data.email}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Account is not active"
            )

        # Generate JWT token
        token_payload = {
            "user_id": str(user.id),
            "email": user.email,
            "name": user.name,
            "designation": user.designation,
            "preferred_tone": user.preferred_tone,
            "company": user.company,
            "gmail_connected": user.gmail_connected,
            "exp": datetime.utcnow() + timedelta(hours=24)
        }

        token = JwtHandler.encode(token_payload, timedelta(hours=24))

        print(f"✅ Login successful for: {login_data.email}")

        # 🔥 FIX: Return access_token (not token) to match frontend expectation
        return {
            "success": True,
            "message": "Login successful",
            "access_token": token,  # ← CHANGED from "token"
            "token_type": "bearer",
            "user_id": str(user.id),
            "email": user.email,
            "name": user.name,
            "user": {
                "id": str(user.id),
                "name": user.name,
                "email": user.email,
                "designation": user.designation,
                "company": user.company,
                "industry": user.industry,
                "communication_style": user.communication_style,
                "preferred_tone": user.preferred_tone,
                "gmail_connected": user.gmail_connected
            }
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Login error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Login error: {str(e)}"
        )
   
# =====================================================
# GET CURRENT USER PROFILE
# =====================================================
@router.get("/me", response_model=dict)
async def get_current_user(request: Request):
    """
    Get current authenticated user's profile.
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )
    
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    try:
        user = User.objects(id=ObjectId(user_id)).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        return {
            "success": True,
            "user": user.to_dict()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Get user error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error fetching user: {str(e)}"
        )


# =====================================================
# UPDATE USER PROFILE (TONES & PREFERENCES)
# =====================================================
@router.put("/profile", response_model=dict)
async def update_profile(profile_data: UserProfileUpdateRequest, request: Request):
    """
    Update user's profile and tone preferences.
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )
    
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    try:
        user = User.objects(id=ObjectId(user_id)).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        # Update fields if provided
        updates = {}
        
        if profile_data.name is not None:
            user.name = profile_data.name
            updates["name"] = profile_data.name
        
        if profile_data.designation is not None:
            user.designation = profile_data.designation
            updates["designation"] = profile_data.designation
        
        if profile_data.company is not None:
            user.company = profile_data.company
            updates["company"] = profile_data.company
        
        if profile_data.industry is not None:
            user.industry = profile_data.industry
            updates["industry"] = profile_data.industry
        
        if profile_data.communication_style is not None:
            user.communication_style = profile_data.communication_style
            updates["communication_style"] = profile_data.communication_style
        
        if profile_data.preferred_tone is not None:
            user.preferred_tone = profile_data.preferred_tone
            updates["preferred_tone"] = profile_data.preferred_tone
        
        if profile_data.phone_number is not None:
            user.phone_number = profile_data.phone_number
            updates["phone_number"] = profile_data.phone_number
        
        # Save updates
        if updates:
            user.save()
        
        return {
            "success": True,
            "message": "Profile updated successfully",
            "updates": updates,
            "user": user.to_dict()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Update profile error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error updating profile: {str(e)}"
        )


# =====================================================
# GET AVAILABLE OPTIONS FOR FRONTEND DROPDOWNS
# =====================================================
@router.get("/options", response_model=dict)
async def get_form_options():
    """
    Get all available options for signup form dropdowns.
    """
    return {
        "success": True,
        "options": {
            "designations": [designation.value for designation in Designation],
            "industries": [industry.value for industry in Industry],
            "communication_styles": [style.value for style in CommunicationStyle],
            "preferred_tones": [tone.value for tone in PreferredTone]
        }
    }


# =====================================================
# CHECK EMAIL AVAILABILITY
# =====================================================
@router.get("/check-email/{email}")
async def check_email_availability(email: str):
    """
    Check if email is available for registration.
    """
    try:
        # Validate email format
        if not re.match(r"[^@]+@[^@]+\.[^@]+", email):
            return {
                "available": False,
                "message": "Invalid email format"
            }
        
        # Check if email exists
        existing_user = User.objects(email=email).first()
        
        return {
            "available": existing_user is None,
            "message": "Email already registered" if existing_user else "Email available"
        }
        
    except Exception as e:
        print(f"❌ Check email error: {str(e)}")
        return {
            "available": False,
            "message": f"Error checking email: {str(e)}"
        }


# =====================================================
# UPDATE GMAIL CONNECTION STATUS
# =====================================================
@router.post("/update-gmail-status")
async def update_gmail_status(request: Request, connected: bool = True):
    """
    Update user's Gmail connection status.
    Called after successful Gmail OAuth connection.
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )
    
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid user ID"
        )
    
    try:
        user = User.objects(id=ObjectId(user_id)).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        
        user.gmail_connected = connected
        user.save()
        
        return {
            "success": True,
            "message": f"Gmail connection status updated to: {connected}",
            "gmail_connected": connected
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ Update Gmail status error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error updating Gmail status: {str(e)}"
        )


# =====================================================
# LOGOUT (INVALIDATE TOKEN ON FRONTEND)
# =====================================================
@router.post("/logout")
async def logout(request: Request):
    """
    Logout user (frontend should clear token).
    """
    return {
        "success": True,
        "message": "Logged out successfully",
        "redirect_to": "/login"
    }