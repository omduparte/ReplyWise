from datetime import datetime
from mongoengine import Document, StringField, DateTimeField, BooleanField
from pydantic import BaseModel, EmailStr


# ========================================
# Pydantic Models (for API requests/responses)
# ========================================
class EmailRequest(BaseModel):
    """
    Request model for generating email replies.
    """
    agent_id: str
    sender: EmailStr
    subject: str
    body: str


class EmailResponse(BaseModel):
    """
    Response model for email operations.
    """
    gmail_id: str
    sender: EmailStr
    subject: str
    body: str
    category: str = None
    generated_reply: str = None


# ========================================
# MongoEngine Models (for database storage)
# ========================================
class Email(Document):
    """
    Stored email document in MongoDB.
    """
    gmail_id = StringField(required=True, unique=True)
    sender = StringField(required=True)
    subject = StringField(required=True)
    body = StringField(required=True)
    category = StringField()  # e.g., "work", "personal", "urgent"
    generated_reply = StringField()
    is_sent = BooleanField(default=False)
    created_at = DateTimeField(default=datetime.utcnow)
    sent_at = DateTimeField()
    
    meta = {
        "collection": "emails"
    }