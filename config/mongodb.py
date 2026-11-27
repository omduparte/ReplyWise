# config/mongodb.py
import os
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from passlib.context import CryptContext
from dotenv import load_dotenv

load_dotenv()

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Database connection
MONGODB_URL = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
DATABASE_NAME = os.getenv("MONGODB_DB_NAME", "reply_wise")

# Create async MongoDB client
client = AsyncIOMotorClient(MONGODB_URL)
db = client[DATABASE_NAME]

def init_db():
    """
    Initialize database connection (for app.py)
    This is a synchronous function that just validates connection
    """
    try:
        # Try to get server info to validate connection
        client.admin.command('ping')
        print(f"✅ MongoDB connected: {DATABASE_NAME}")
        return True
    except Exception as e:
        print(f"❌ MongoDB connection error: {e}")
        return False

async def create_test_user():
    # Test user data
    test_user = {
        "name": "Demo User",
        "email": "demo@example.com",
        "hashed_password": pwd_context.hash("demo123"),
        "phone_number": "1234567890",
        "designation": "Developer",
        "company": "Demo Corp",
        "industry": "Technology",
        "communication_style": "professional",
        "preferred_tone": "friendly",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
        "gmail_connected": False,
        "gmail_token": None
    }
    
    # Check if user exists
    existing = await db.users.find_one({"email": "demo@example.com"})
    if existing:
        print("Test user already exists")
        return
    
    # Insert test user
    result = await db.users.insert_one(test_user)
    print(f"Test user created with ID: {result.inserted_id}")
    print("Login with: demo@example.com / demo123")

async def get_database():
    """Get database instance for dependency injection"""
    return db

async def close_database():
    """Close database connection"""
    client.close()

if __name__ == "__main__":
    import asyncio
    asyncio.run(create_test_user())