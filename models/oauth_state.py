from mongoengine import Document, StringField, DateTimeField
from datetime import datetime, timedelta


class OAuthState(Document):
    state_token = StringField(required=True, unique=True)
    user_id = StringField()  # Optional - only set if user is logged in
    created_at = DateTimeField(default=datetime.utcnow)
    expires_at = DateTimeField(required=True)
    
    meta = {
        "collection": "oauth_states",
        "indexes": [
            {
                "fields": ["expires_at"],
                "expireAfterSeconds": 0  # TTL index - auto-delete expired docs
            }
        ]
    }
    
    @classmethod
    def create_state(cls, user_id: str = None, ttl_minutes: int = 10):
        """
        Create and save a new OAuth state token.
        
        Args:
            user_id: Optional user ID if OAuth initiated by logged-in user
            ttl_minutes: Time-to-live in minutes (default 10)
            
        Returns:
            str: The generated state token
        """
        import secrets
        state_token = secrets.token_urlsafe(32)
        
        state = cls(
            state_token=state_token,
            user_id=user_id,
            expires_at=datetime.utcnow() + timedelta(minutes=ttl_minutes)
        )
        state.save()
        
        return state_token
    
    @classmethod
    def get_and_delete(cls, state_token: str):
        """
        Retrieve and immediately delete state (one-time use).
        
        Args:
            state_token: The state token to validate
            
        Returns:
            dict or None: {"user_id": str} if valid, None if invalid/expired
        """
        try:
            # Find non-expired state
            state = cls.objects(
                state_token=state_token,
                expires_at__gt=datetime.utcnow()
            ).first()
            
            if not state:
                return None
            
            # Extract data before deleting
            result = {
                "user_id": state.user_id,
                "created_at": state.created_at.isoformat(),
                "expires_at": state.expires_at.isoformat()
            }
            
            # Delete immediately (one-time use)
            state.delete()
            
            return result
            
        except Exception:
            return None