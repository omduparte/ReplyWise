# models/dto.py
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from bson import ObjectId
from enum import Enum

# =============== ENUMS ===============
class Status(str, Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"

class Roles(str, Enum):
    KNOWLEDGE_OWNER = "knowledge_owner"
    USER = "user"
    ADMIN = "admin"
    MANAGER = "manager"
    GUEST = "guest"
    SUPER_ADMIN = "super_admin"

class Product(str, Enum):
    KNOWLEDGE_MANAGER = "knowledge_manager"
    BASIC = "basic"
    PREMIUM = "premium"
    ENTERPRISE = "enterprise"

class CommunicationStyle(str, Enum):
    FORMAL = "formal"
    CASUAL = "casual" 
    FRIENDLY = "friendly"
    PROFESSIONAL = "professional"

class PreferredTone(str, Enum):
    PROFESSIONAL = "professional"
    FRIENDLY = "friendly"
    ENTHUSIASTIC = "enthusiastic"
    NEUTRAL = "neutral"

# =============== MAIN DTOs ===============
class UserDTO(BaseModel):
    name: str
    email: EmailStr
    hashed_password: str
    phone_number: Optional[str] = None
    designation: Optional[str] = None
    company: Optional[str] = None
    industry: Optional[str] = None
    communication_style: str = "professional"
    preferred_tone: str = "professional"
    created_at: datetime
    updated_at: datetime
    gmail_connected: bool = False
    gmail_token: Optional[dict] = None
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

class EmailDTO(BaseModel):
    subject: str
    from_email: str
    to_email: str
    body: str
    snippet: Optional[str] = None
    date: datetime
    read: bool = False
    starred: bool = False
    important: bool = False
    labels: Optional[list] = []
    category: Optional[str] = None
    thread_id: Optional[str] = None
    message_id: Optional[str] = None
    user_id: str
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

# Chat Bot DTOs
class ChatMessageDTO(BaseModel):
    user_id: str
    message: str
    response: Optional[str] = None
    is_ai: bool = False
    timestamp: datetime
    context: Optional[dict] = None
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

class UploadFileDTO(BaseModel):
    filename: str
    file_type: str
    content: bytes
    user_id: str
    upload_date: datetime
    
    class Config:
        arbitrary_types_allowed = True

class FileMetadataDTO(BaseModel):
    filename: str
    file_type: str
    size: int
    user_id: str
    upload_date: datetime
    processed: bool = False
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

class DeleteFileDTO(BaseModel):
    file_id: str
    user_id: str
    
    class Config:
        arbitrary_types_allowed = True

# Gmail DTOs
class GmailTokenDTO(BaseModel):
    user_id: str
    token: dict
    email: str
    created_at: datetime
    expires_at: Optional[datetime] = None
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

class OAuthStateDTO(BaseModel):
    state: str
    user_id: str
    created_at: datetime
    expires_at: datetime
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

# AI Response DTOs
class AIResponseDTO(BaseModel):
    email_id: str
    user_id: str
    original_message: str
    ai_response: str
    tone: str
    style: str
    created_at: datetime
    sent: bool = False
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

class EmailThreadDTO(BaseModel):
    thread_id: str
    user_id: str
    emails: List[EmailDTO]
    summary: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

# =============== CHAT BOT DTOs ===============
# Add these classes for chat_bot.py router

class ChatRequest(BaseModel):
    message: str
    user_id: str
    conversation_id: Optional[str] = None
    chat_history: Optional[List[dict]] = None
    context: Optional[dict] = None
    stream: bool = False
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

class CreateBot(BaseModel):
    name: str
    description: Optional[str] = None
    user_id: str
    system_prompt: Optional[str] = None
    temperature: float = 0.7
    model: str = "gpt-3.5-turbo"
    is_active: bool = True
    created_at: datetime = datetime.now()
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }

# Note: This is DeleteFilesDTO (with 's'), not DeleteFileDTO
class DeleteFilesDTO(BaseModel):
    file_ids: List[str]
    user_id: str
    namespace_id: Optional[str] = None
    
    class Config:
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str,
            datetime: lambda v: v.isoformat()
        }