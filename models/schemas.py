from enum import Enum
from typing import Any, Optional
from reply_wise.models.dto import Product, Roles, Status
from datetime import datetime, timedelta
from mongoengine import Document, StringField, signals, ReferenceField, DateTimeField, IntField, ObjectIdField, DictField, BooleanField, ListField
import bcrypt
import re

from reply_wise.utils.jwt import JwtHandler

# =====================================================
# NEW: Communication Tone Enums
# =====================================================
class CommunicationStyle(str, Enum):
    FORMAL = "formal"
    CASUAL = "casual"
    TECHNICAL = "technical"
    FRIENDLY = "friendly"

class PreferredTone(str, Enum):
    PROFESSIONAL = "professional"
    CONVERSATIONAL = "conversational"
    ENTHUSIASTIC = "enthusiastic"
    NEUTRAL = "neutral"

class Designation(str, Enum):
    MANAGER = "manager"
    DEVELOPER = "developer"
    SALES = "sales"
    MARKETING = "marketing"
    HR = "hr"
    EXECUTIVE = "executive"
    CONSULTANT = "consultant"
    STUDENT = "student"
    OTHER = "other"

class Industry(str, Enum):
    TECHNOLOGY = "technology"
    FINANCE = "finance"
    HEALTHCARE = "healthcare"
    EDUCATION = "education"
    RETAIL = "retail"
    MANUFACTURING = "manufacturing"
    REAL_ESTATE = "real_estate"
    OTHER = "other"


# Mongo Schema Creation

class User(Document): 
    name = StringField(required=True)
    email = StringField(required=True, unique=True)  # Added unique constraint
    password = StringField(required=True)
    phone_number = StringField()  # Changed from IntField to StringField for flexibility
    
    # NEW: Enhanced profile fields
    designation = StringField(default=Designation.OTHER)  
    company = StringField()
    industry = StringField(default=Industry.OTHER)
    communication_style = StringField(default=CommunicationStyle.FORMAL)
    preferred_tone = StringField(default=PreferredTone.PROFESSIONAL)
    
    # Legacy fields (keep for compatibility)
    company_name = StringField() 
    status = StringField(default=Status.ACTIVE)  
    role = StringField(default=Roles.KNOWLEDGE_OWNER)  
    product = StringField(default=Product.KNOWLEDGE_MANAGER)

    gmail_connected = BooleanField(default=False)
    gmail_tokens = DictField()  # stores access + refresh tokens
    
    meta = {'collection': 'user'}
    
    def clean(self):
        """Validate fields before saving"""
        # Validate email format
        if not re.match(r"[^@]+@[^@]+\.[^@]+", self.email):
            raise ValueError("Invalid email format")
        
        # Validate phone number if provided
        if self.phone_number and not isinstance(self.phone_number, str):
            # Try to convert if it's a number
            try:
                self.phone_number = str(self.phone_number)
            except:
                raise ValueError("Phone number must be a string or number")
        
        # Validate status
        if self.status not in [Status.ACTIVE, Status.INACTIVE]:
            raise ValueError(f"Invalid status. Must be one of: {[Status.ACTIVE, Status.INACTIVE]}")
        
        # Validate role
        if self.role not in [Roles.KNOWLEDGE_OWNER, Roles.USER, Roles.ADMIN, Roles.SUPER_ADMIN]:
            raise ValueError(f"Invalid role. Must be one of: {[Roles.KNOWLEDGE_OWNER, Roles.USER, Roles.ADMIN, Roles.SUPER_ADMIN]}")
        
        # NEW: Validate communication style
        if self.communication_style not in [style.value for style in CommunicationStyle]:
            raise ValueError(f"Invalid communication style")
        
        # NEW: Validate preferred tone
        if self.preferred_tone not in [tone.value for tone in PreferredTone]:
            raise ValueError(f"Invalid preferred tone")
        
        # NEW: Validate designation
        if self.designation not in [designation.value for designation in Designation]:
            raise ValueError(f"Invalid designation")
        
        # NEW: Validate industry
        if self.industry not in [industry.value for industry in Industry]:
            raise ValueError(f"Invalid industry")
    
    # Pre-save signal for password encryption
    @classmethod
    def pre_save(cls, sender, document, **kwargs):
        if not document.password.startswith("$2b$"):
            document.password = bcrypt.hashpw(
                document.password.encode("utf-8"),
                bcrypt.gensalt()
            ).decode("utf-8")
            print(f"Pre-save: Password encrypted for {document.email}")

    # Method to compare a plain-text password with the hashed password
    def check_password(self, plain_password: str) -> bool:
        return bcrypt.checkpw(
            plain_password.encode("utf-8"),
            self.password.encode("utf-8")
        )

    def generate_token(self, payload: dict) -> str:
        return JwtHandler.encode(payload, timedelta(hours=12))

    def to_dict(self) -> dict:
        """Convert user to dictionary for API responses"""
        return {
            "id": str(self.id),
            "name": self.name,
            "email": self.email,
            "role": self.role,
            
            # NEW: Enhanced profile data
            "designation": self.designation,
            "company": self.company,
            "industry": self.industry,
            "communication_style": self.communication_style,
            "preferred_tone": self.preferred_tone,
            
            # Legacy fields
            "company_name": self.company_name,
            "phone_number": self.phone_number,
            "status": self.status,
            "product": self.product,
            "gmail_connected": self.gmail_connected
        }
    
    # NEW: Get tone preferences for AI generation
    def get_tone_prompt_context(self) -> str:
        """Generate context string for AI prompts based on user preferences"""
        return f"""
        User Profile:
        - Name: {self.name}
        - Designation: {self.designation}
        - Company: {self.company}
        - Industry: {self.industry}
        - Communication Style: {self.communication_style}
        - Preferred Tone: {self.preferred_tone}
        """

# Connect the pre_save signal to the User class
signals.pre_save.connect(User.pre_save, sender=User)


class KnowledgeBot(Document): 
    meta = {'collection': 'knowledgeBot'}
    user_id = ReferenceField(User, required=True)
    bot_name = StringField(required=True) 
    namespace_id = StringField(required=True)
    description = StringField() 
    created_at = DateTimeField(default=datetime.utcnow)
    
    def to_dict(self) -> dict:
        return {
            "id": str(self.id),
            "user_id": str(self.user_id.id),
            "bot_name": self.bot_name,
            "namespace_id": self.namespace_id,
            "description": self.description,
            "created_at": self.created_at.isoformat()
        }


class KnowledgeBotFiles(Document): 
    meta = {'collection': 'knowledgeBotFiles'}
    name = StringField(required=True) 
    namespace_id = StringField(required=True) 
    chatbot_id = ReferenceField(KnowledgeBot, required=True)
    size = IntField(required=True)  
    created_at = DateTimeField(default=datetime.utcnow)
    
    def to_dict(self) -> dict:
        return {
            "id": str(self.id),
            "name": self.name,
            "namespace_id": self.namespace_id,
            "chatbot_id": str(self.chatbot_id.id),
            "size": self.size,
            "created_at": self.created_at.isoformat()
        }


# =====================================================
# Pydantic Models for API Requests/Responses
# =====================================================
from pydantic import BaseModel, EmailStr, validator
from typing import Optional

# CHANGED: UserSignupRequest → UserCreate
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    phone_number: Optional[str] = None
    
    # NEW: Enhanced fields
    designation: Optional[str] = Designation.OTHER.value
    company: Optional[str] = None
    industry: Optional[str] = Industry.OTHER.value
    communication_style: Optional[str] = CommunicationStyle.FORMAL.value
    preferred_tone: Optional[str] = PreferredTone.PROFESSIONAL.value
    
    # Legacy fields
    company_name: Optional[str] = None

    @validator('password')
    def validate_password(cls, v):
        if len(v) < 6:
            raise ValueError('Password must be at least 6 characters')
        return v

class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str

# CHANGED: UserProfileUpdateRequest → UserUpdate
class UserUpdate(BaseModel):
    name: Optional[str] = None
    designation: Optional[str] = None
    company: Optional[str] = None
    industry: Optional[str] = None
    communication_style: Optional[str] = None
    preferred_tone: Optional[str] = None
    phone_number: Optional[str] = None

class UserResponse(BaseModel):
    id: str
    name: str
    email: str
    designation: str
    company: Optional[str]
    industry: str
    communication_style: str
    preferred_tone: str
    gmail_connected: bool
    created_at: Optional[datetime] = None

# =====================================================
# Backward Compatibility Aliases
# =====================================================
# Optional: Keep old names as aliases in case other files use them
UserSignupRequest = UserCreate
UserProfileUpdateRequest = UserUpdate