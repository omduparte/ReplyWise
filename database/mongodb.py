# database/mongodb.py
from pymongo import MongoClient
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

# Database connection singleton
_client: Optional[MongoClient] = None
_db = None

def get_database():
    """Get MongoDB database connection"""
    global _client, _db
    
    if _db is None:
        # Get MongoDB URI from environment or use default
        mongo_uri = os.getenv("MONGODB_URI", "mongodb://localhost:27017/")
        database_name = os.getenv("MONGODB_DB_NAME", "reply_wise")
        
        try:
            _client = MongoClient(mongo_uri)
            _db = _client[database_name]
            print(f"Connected to MongoDB: {database_name}")
        except Exception as e:
            print(f"Error connecting to MongoDB: {e}")
            raise
    
    return _db

async def get_database_async():
    """Async version of get_database (for FastAPI dependency injection)"""
    return get_database()

def close_database():
    """Close MongoDB connection"""
    global _client
    if _client:
        _client.close()
        print("MongoDB connection closed")