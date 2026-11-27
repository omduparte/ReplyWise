import os
from reply_wise.config import constants
from reply_wise.models.schemas import User
from dotenv import load_dotenv
load_dotenv()
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from fastapi.openapi.utils import get_openapi
from fastapi import Depends

def save_uploaded_file(uploaded_file, namespace_id):
    upload_dir: str = os.path.join(constants.UPLOAD_DIR, namespace_id, constants.PRIMARY_FOLDER)

   # Create directories if they don't exist
    os.makedirs(upload_dir, exist_ok=True)

    file_path = os.path.join(upload_dir, uploaded_file.filename)
    with open(file_path, "wb") as f:
        f.write(uploaded_file.file.read())
    return file_path


def create_super_admin():
    # Check if super admin already exists
    user = User.objects(role="super_admin").first()
    if user: 
        print("Super admin already exists.")
        return
    else:
        superUser = User(**constants.SUPER_ADMIN_DATA)
        superUser.save()
        print("Super admin created successfully.")
        return
    
bearer_scheme = HTTPBearer()

def get_current_token(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)):
    return credentials.credentials    

from fastapi import Request, HTTPException

def get_current_user(request: Request):
    user = getattr(request.state, "user", None)

    if not user:
        raise HTTPException(status_code=401, detail="User not authenticated")

    return user
