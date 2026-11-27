from mongoengine import Document, StringField, DateTimeField, ObjectIdField, BooleanField
from datetime import datetime
from bson import ObjectId


class Draft(Document):
    """Model for storing draft emails"""
    user = ObjectIdField(required=True)
    recipient = StringField(required=True)
    subject = StringField(required=True)
    body = StringField(required=True)
    intent = StringField(default="")
    tone = StringField(default="professional")
    created_at = DateTimeField(default=datetime.utcnow)
    updated_at = DateTimeField(default=datetime.utcnow)
    is_composed = BooleanField(default=True)  # True for newly composed, False for reply drafts

    meta = {
        'collection': 'drafts',
        'indexes': [
            'user',
            'created_at',
        ]
    }

    def to_dict(self):
        """Convert document to dictionary"""
        return {
            'id': str(self.id),
            'recipient': self.recipient,
            'subject': self.subject,
            'body': self.body,
            'intent': self.intent,
            'tone': self.tone,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
            'is_composed': self.is_composed
        }
