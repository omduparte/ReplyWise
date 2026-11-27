from mongoengine import Document, StringField, DateTimeField, ReferenceField
from datetime import datetime
from bson import ObjectId

# FIX: Import User from schemas.py (not reply_wise.models.user)
from reply_wise.models.schemas import User


class GmailToken(Document):
    """
    Stores Gmail OAuth tokens for users.
    """
    user = ReferenceField(User, required=True, unique=True)
    access_token = StringField(required=True)
    refresh_token = StringField()  # Changed from required=True to optional
    expiry = DateTimeField(required=True)
    created_at = DateTimeField(default=datetime.utcnow)
    updated_at = DateTimeField(default=datetime.utcnow)
    
    meta = {
        'collection': 'gmail_tokens',
        'indexes': [
            'user',
            {'fields': ['expiry'], 'expireAfterSeconds': 0}  # Auto-delete expired tokens
        ]
    }
    
    def clean(self):
        """Validate before saving"""
        # Ensure user is a valid User document
        if self.user and isinstance(self.user, str):
            # If user is a string ID, convert to User object
            try:
                self.user = User.objects(id=ObjectId(self.user)).first()
            except:
                pass
        
        # Refresh token might be None for some OAuth flows
        if not self.refresh_token:
            # You might want to handle this case
            pass
    
    def is_expired(self):
        """Check if token is expired"""
        return datetime.utcnow() >= self.expiry
    
    def needs_refresh(self):
        """Check if token needs refresh (within 5 minutes of expiry)"""
        if not self.expiry:
            return True
        buffer = datetime.timedelta(minutes=5)
        return datetime.utcnow() >= (self.expiry - buffer)
    
    def to_dict(self):
        """Convert to dictionary for API responses"""
        return {
            "id": str(self.id),
            "user_id": str(self.user.id) if self.user else None,
            "has_refresh_token": bool(self.refresh_token),
            "expires_at": self.expiry.isoformat() if self.expiry else None,
            "is_expired": self.is_expired(),
            "created_at": self.created_at.isoformat() if self.created_at else None,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None
        }
    
    def save(self, *args, **kwargs):
        """Override save to update updated_at"""
        self.updated_at = datetime.utcnow()
        return super().save(*args, **kwargs)