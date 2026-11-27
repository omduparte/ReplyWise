import os
import requests
from google_auth_oauthlib.flow import Flow
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
import json


# ======================================
# Configuration
# ======================================
SCOPES = [
    "https://www.googleapis.com/auth/gmail.modify",
    "https://www.googleapis.com/auth/gmail.send", 
    "https://www.googleapis.com/auth/userinfo.email",
    "openid"
]

CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI")


# ======================================
# OAuth: Exchange authorization code for tokens
# ======================================
def exchange_code_for_tokens(code: str) -> dict:
    """
    Exchanges OAuth authorization code for access/refresh tokens.
    """
    print("🔄 Starting token exchange...")
    
    if not CLIENT_ID or not CLIENT_SECRET or not REDIRECT_URI:
        error_msg = "Google OAuth env vars missing (CLIENT_ID, CLIENT_SECRET, REDIRECT_URI)"
        print(f"❌ {error_msg}")
        print(f"   CLIENT_ID: {'SET' if CLIENT_ID else 'MISSING'}")
        print(f"   CLIENT_SECRET: {'SET' if CLIENT_SECRET else 'MISSING'}")
        print(f"   REDIRECT_URI: {REDIRECT_URI}")
        raise Exception(error_msg)

    try:
        print("🔄 Creating OAuth flow...")
        flow = Flow.from_client_config(
            {
                "web": {
                    "client_id": CLIENT_ID,
                    "client_secret": CLIENT_SECRET,
                    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
                    "token_uri": "https://oauth2.googleapis.com/token",
                    "redirect_uris": [REDIRECT_URI],
                }
            },
            scopes=SCOPES,
            redirect_uri=REDIRECT_URI,
        )
        
        print("🔄 Fetching token with code...")
        flow.fetch_token(code=code)
        creds = flow.credentials
        
        print("✅ Token exchange successful")
        print(f"   Access token length: {len(creds.token)}")
        print(f"   Has refresh token: {bool(creds.refresh_token)}")
        print(f"   Expiry: {creds.expiry}")
        
        return {
            "access_token": creds.token,
            "refresh_token": creds.refresh_token,
            "expires_at": creds.expiry.isoformat(),
        }
        
    except Exception as e:
        print(f"❌ Token exchange failed: {str(e)}")
        raise Exception(f"Failed to exchange code for tokens: {str(e)}")


# ======================================
# Fetch Google user profile information
# ======================================
def get_user_info(access_token: str) -> dict:
    """
    Fetches user profile information from Google.
    """
    print(f"🔄 Fetching user info with token: {access_token[:30]}...")
    
    try:
        response = requests.get(
            "https://www.googleapis.com/oauth2/v2/userinfo",
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=10
        )
        
        print(f"✅ Google API response: {response.status_code}")
        
        if response.status_code != 200:
            print(f"❌ Google API error: {response.text}")
            raise Exception(f"Google API returned {response.status_code}: {response.text}")
        
        user_info = response.json()
        print(f"✅ User info received: {user_info.get('email', 'No email')}")
        
        return user_info
        
    except requests.RequestException as e:
        print(f"❌ Failed to fetch user info: {str(e)}")
        raise Exception(f"Failed to fetch user info from Google: {str(e)}")


# ======================================
# Gmail API service builder
# ======================================
def get_gmail_service(access_token: str, refresh_token: str = None):
    """
    Creates authenticated Gmail API service client.
    """
    if not CLIENT_ID or not CLIENT_SECRET:
        raise Exception("Google OAuth env vars missing (CLIENT_ID, CLIENT_SECRET)")

    creds = Credentials(
        token=access_token,
        refresh_token=refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=CLIENT_ID,
        client_secret=CLIENT_SECRET,
        scopes=SCOPES,
    )

    return build("gmail", "v1", credentials=creds)