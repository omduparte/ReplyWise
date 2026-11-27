# services/user_service.py
from typing import Optional
from datetime import datetime
from bson import ObjectId
from ..models.dto import UserDTO  # FIXED: Changed to relative import
import logging

logger = logging.getLogger(__name__)

class UserService:
    def __init__(self, db):
        self.db = db
        self.users_collection = db["users"]
    
    async def get_user_by_email(self, email: str) -> Optional[UserDTO]:
        try:
            user_data = await self.users_collection.find_one({"email": email})
            if user_data:
                return UserDTO(**user_data)
            return None
        except Exception as e:
            logger.error(f"Error getting user by email: {e}")
            return None
    
    async def get_user_by_id(self, user_id: str) -> Optional[UserDTO]:
        try:
            user_data = await self.users_collection.find_one({"_id": ObjectId(user_id)})
            if user_data:
                return UserDTO(**user_data)
            return None
        except Exception as e:
            logger.error(f"Error getting user by id: {e}")
            return None
    
    async def create_user(self, user_dto: UserDTO) -> UserDTO:
        try:
            user_dict = user_dto.dict()
            result = await self.users_collection.insert_one(user_dict)
            user_dict["_id"] = result.inserted_id
            return UserDTO(**user_dict)
        except Exception as e:
            logger.error(f"Error creating user: {e}")
            raise
    
    async def update_user(self, user_id: str, update_data: dict) -> Optional[UserDTO]:
        try:
            update_data["updated_at"] = datetime.utcnow()
            result = await self.users_collection.update_one(
                {"_id": ObjectId(user_id)},
                {"$set": update_data}
            )
            if result.modified_count > 0:
                return await self.get_user_by_id(user_id)
            return None
        except Exception as e:
            logger.error(f"Error updating user: {e}")
            return None
    
    async def update_gmail_token(self, user_id: str, token: dict, connected: bool = True):
        try:
            update_data = {
                "gmail_token": token,
                "gmail_connected": connected,
                "updated_at": datetime.utcnow()
            }
            await self.users_collection.update_one(
                {"_id": ObjectId(user_id)},
                {"$set": update_data}
            )
            return True
        except Exception as e:
            logger.error(f"Error updating Gmail token: {e}")
            return False