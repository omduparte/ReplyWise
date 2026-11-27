# cleanup_db.py
import os
import sys
from dotenv import load_dotenv

# Add project to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

load_dotenv()

from mongoengine import connect
from reply_wise.config import constants
from reply_wise.models.user import User
from reply_wise.models.gmail_token import GmailToken
from reply_wise.models.oauth_state import OAuthState
from reply_wise.models.email import Email

print("🔧 Starting database cleanup...")

# Connect to database
connect(
    db=constants.DB,
    host=constants.MONGODB_URL,
)

# Delete ALL data
print("🗑️  Deleting all users...")
User.objects().delete()
print(f"✅ Deleted all users")

print("🗑️  Deleting all Gmail tokens...")
GmailToken.objects().delete()
print(f"✅ Deleted all Gmail tokens")

print("🗑️  Deleting all OAuth states...")
OAuthState.objects().delete()
print(f"✅ Deleted all OAuth states")

print("🗑️  Deleting all emails...")
Email.objects().delete()
print(f"✅ Deleted all emails")

print("\n🎉 Database cleanup complete!")
print("🎯 Now you have a fresh database.")
print("\nNext steps:")
print("1. Run: python -c \"from reply_wise.utils.helper import create_super_admin; create_super_admin()\"")
print("2. Start your server: uvicorn app:app --reload")
print("3. Register a new user through your frontend")