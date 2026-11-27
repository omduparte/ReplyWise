
# # UPLOAD_DIR = "./upload"
# # PRIMARY_FOLDER = "uploaded-file"
# # class Config:
# #     BASE_URL =""
# #     OPENAI_API_KEY=""
# #     PINECONE_API_KEY=""
# #     PINECONE_ENV=""
# #     PINECONE_INDEX=""
# #     PINECONE_TEXT_FIELD=""
# #     EMBED_MODEL_NAME=""

# # SUPER_ADMIN_DATA = {
# #     "name" : "Super Admin",
# #     "email" : "Superadmin@gmail.com",
# #     "password" : "Admin@1234" ,
# #     "phone_number" : 9021929638,
# #     "company_name" : "S2P",
# #     "role": "SUPER_ADMIN"   
# # }    
 
# import os
# from dotenv import load_dotenv

# load_dotenv()

# # ============================
# # File Upload
# # ============================

# UPLOAD_DIR = "./upload"
# PRIMARY_FOLDER = "uploaded-file"

# # ============================
# # Database
# # ============================

# MONGODB_URL = os.getenv("MONGODB_URL")
# DB = os.getenv("DB")

# # ============================
# # Pinecone / AI
# # ============================

# PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
# PINECONE_ENV = os.getenv("PINECONE_ENV")
# PINECONE_INDEX = os.getenv("PINECONE_INDEX")
# PINECONE_TEXT_FIELD = os.getenv("PINECONE_TEXT_FIELD")

# MISTRAL_API_KEY = os.getenv("MISTRAL_API_KEY")
# MISTRAL_MODEL = os.getenv("MISTRAL_MODEL")
# MISTRAL_EMBED_MODEL = os.getenv("MISTRAL_EMBED_MODEL")

# # ============================
# # Auth
# # ============================

# JWT_SECRET = os.getenv("JWT_SECRET")
# JWT_ALGO = os.getenv("JWT_ALGO")
# ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 60))

# # ============================
# # Super Admin
# # ============================

# SUPER_ADMIN_DATA = {
#     "name": "Super Admin",
#     "email": "superadmin@gmail.com",
#     "password": "Admin@1234",
#     "phone_number": 9021929638,
#     "company_name": "S2P",
#     "role": "SUPER_ADMIN",
# }
import os
from dotenv import load_dotenv
from pathlib import Path

# Get the absolute path to the .env file
env_path = Path(__file__).parent.parent / '.env'
print(f"Looking for .env at: {env_path}")
print(f"File exists: {env_path.exists()}")

# Load the .env file
load_dotenv(dotenv_path=env_path)

# Debug - print values (remove in production)
print(f"JWT_SECRET_KEY loaded: {'YES' if os.getenv('JWT_SECRET_KEY') else 'NO'}")
print(f"MONGODB_URL loaded: {'YES' if os.getenv('MONGODB_URL') else 'NO'}")

# Database
MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017/")
DB = os.getenv("DB", "s2p_chat_bot")

# JWT - THESE MUST BE SET
JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY")
JWT_ALGORITHM = os.getenv("JWT_ALGO", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 1440))

# Google OAuth
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI")

# Frontend
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:3000")
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

# API
API_HOST = os.getenv("API_HOST", "0.0.0.0")
API_PORT = int(os.getenv("API_PORT", 8000))
DEBUG = os.getenv("DEBUG", "True").lower() == "true"

# Super Admin
SUPER_ADMIN_DATA = {
    "name": "Super Admin",
    "email": "superadmin@gmail.com",
    "password": "Admin@1234",
    "phone_number": 9021929638,
    "company_name": "S2P",
    "role": "super_admin",
}

# Validate critical settings
if not JWT_SECRET_KEY:
    raise ValueError("JWT_SECRET_KEY must be set in environment variables")