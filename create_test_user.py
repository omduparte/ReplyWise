# create_test_user.py
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def create_test_user():
    # Connect to MongoDB
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["s2p_chat_bot"]
    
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
    
    client.close()

if __name__ == "__main__":
    asyncio.run(create_test_user())