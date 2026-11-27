# # reply_wise/routers/email.py
# import os
# import urllib.parse
# from datetime import datetime
# from typing import List, Optional
# from fastapi import APIRouter, HTTPException, Request, Depends
# from fastapi.responses import RedirectResponse, JSONResponse
# import traceback
# from pydantic import BaseModel, EmailStr
# from bson import ObjectId  

# from reply_wise.models.gmail_token import GmailToken
# # FIX: Import User from schemas.py (not reply_wise.models.user)
# from reply_wise.models.schemas import User
# from reply_wise.models.oauth_state import OAuthState
# from reply_wise.services.gmail_auth import exchange_code_for_tokens, get_user_info
# from reply_wise.services.gmail_service import (
#     get_user_emails,
#     send_gmail,
#     create_gmail_draft,
#     get_gmail_service_for_user,
#     refresh_token_if_needed
# )
# from reply_wise.utils.jwt import create_access_token, get_current_user

# router = APIRouter()

# # ==============================================
# # Configuration
# # ==============================================
# GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
# GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
# GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI")
# FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

# SCOPES = (
#     "https://www.googleapis.com/auth/gmail.modify "
#     "https://www.googleapis.com/auth/gmail.send "
#     "https://www.googleapis.com/auth/userinfo.email "
#     "openid"
# )

# # ==================== PYDANTIC MODELS ====================

# class EmailRequest(BaseModel):
#     to_email: EmailStr
#     subject: str
#     body: str

# class SendEmailResponse(BaseModel):
#     message: str
#     message_id: str
#     thread_id: Optional[str] = None

# class GmailStatusResponse(BaseModel):
#     connected: bool
#     email: Optional[str] = None
#     token_expiry: Optional[str] = None
#     has_refresh_token: bool
#     requires_refresh: bool = False

# # ==============================================
# # ORIGINAL ENDPOINTS (KEEP THESE)
# # ==============================================

# @router.get("/gmail/connect")
# def gmail_connect(request: Request):
#     """
#     Initiates Gmail OAuth flow.
#     Returns JSON with auth_url for frontend to redirect.
#     """
#     print("🔥 /gmail/connect called")
    
#     # 🚨 CRITICAL FIX: Get user_id from JWT middleware
#     user_id = None
#     user_email = None
    
#     # Method 1: Direct from request.state (set by JWT middleware)
#     if hasattr(request.state, 'user_id') and request.state.user_id:
#         user_id = str(request.state.user_id)
#         print(f"✅ [FIXED] User authenticated via user_id: {user_id}")
    
#     # Method 2: Get from user object
#     if not user_id and hasattr(request.state, 'user') and request.state.user:
#         user_obj = request.state.user
#         user_id = str(user_obj.get("user_id") or user_obj.get("id"))
#         user_email = user_obj.get("email")
#         if user_id:
#             print(f"✅ [FIXED] User authenticated via user object: {user_id}, email: {user_email}")
    
#     # Method 3: If still no user_id, check Authorization header directly
#     if not user_id:
#         auth_header = request.headers.get("Authorization")
#         if auth_header and auth_header.startswith("Bearer "):
#             try:
#                 token = auth_header.split(" ")[1]
#                 from reply_wise.utils.jwt import decode_access_token
#                 payload = decode_access_token(token)
#                 user_id = str(payload.get("user_id") or payload.get("id"))
#                 user_email = payload.get("email")
#                 if user_id:
#                     print(f"✅ [FIXED] Extracted user from token: {user_id}, email: {user_email}")
#             except:
#                 pass
    
#     if not user_id:
#         print("⚠️ No user authenticated - will create new user on callback")
    
#     # Create and store state token in MongoDB
#     state_token = OAuthState.create_state(user_id=user_id, ttl_minutes=10)
#     print(f"✅ State token created with user_id: {user_id}")
    
#     # Build OAuth authorization URL
#     auth_url = (
#         "https://accounts.google.com/o/oauth2/v2/auth"
#         f"?client_id={GOOGLE_CLIENT_ID}"
#         f"&redirect_uri={urllib.parse.quote(GOOGLE_REDIRECT_URI, safe='')}"
#         f"&response_type=code"
#         f"&scope={urllib.parse.quote(SCOPES, safe='')}"
#         f"&state={state_token}"
#         f"&access_type=offline"
#         f"&prompt=consent"
#     )
    
#     print(f"✅ Auth URL generated: {auth_url[:100]}...")
    
#     return JSONResponse({
#         "status": "success",
#         "auth_url": auth_url,
#         "state": state_token,
#         "message": "Open this URL in browser to connect Gmail"
#     })


# @router.get("/gmail/callback")
# async def gmail_callback(request: Request):
#     """
#     Handles OAuth callback from Google.
#     Validates state, exchanges code for tokens, and stores them.
#     """
#     print("\n" + "="*50)
#     print("🔥 GMAIL CALLBACK STARTED")
#     print("="*50)
    
#     query_params = dict(request.query_params)
#     print(f"📋 Query params: {query_params}")
    
#     code = query_params.get("code")
#     state_token = query_params.get("state")
#     error = query_params.get("error")
    
#     # Handle OAuth errors
#     if error:
#         print(f"❌ OAuth Error: {error}")
#         error_msg = urllib.parse.quote(f"OAuth error: {error}")
#         return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason={error_msg}")
    
#     if not code:
#         print("❌ Missing authorization code")
#         return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=missing_auth_code")
    
#     if not state_token:
#         print("❌ Missing state parameter")
#         return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=missing_state_parameter")
    
#     print(f"✅ Code received: {code[:30]}...")
#     print(f"✅ State received: {state_token}")
    
#     # Validate state token (CSRF protection)
#     state_data = OAuthState.get_and_delete(state_token)
#     if not state_data:
#         print(f"❌ Invalid or expired state: {state_token}")
#         return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=invalid_or_expired_state")
    
#     print(f"✅ State validated. Data: {state_data}")
    
#     user_id = state_data.get("user_id")
#     print(f"📝 User ID from state: {user_id}")
    
#     # NEW: Check if current user is authenticated via JWT (for duplicate account handling)
#     current_session_user_id = None
#     if hasattr(request.state, 'user_id') and request.state.user_id:
#         current_session_user_id = str(request.state.user_id)
#         print(f"🔍 Current JWT session user_id: {current_session_user_id}")
    
#     # Exchange authorization code for tokens
#     try:
#         print("🔄 Exchanging code for tokens...")
#         tokens = exchange_code_for_tokens(code)
#         print(f"✅ Tokens received successfully")
#         print(f"   Access token: {tokens['access_token'][:30]}...")
#         print(f"   Has refresh token: {'refresh_token' in tokens}")
#         print(f"   Expires at: {tokens.get('expires_at', 'N/A')}")
#     except Exception as e:
#         print(f"❌ Token exchange failed: {str(e)}")
#         print(f"❌ Traceback: {traceback.format_exc()}")
#         error_msg = urllib.parse.quote(f"Token exchange failed: {str(e)}")
#         return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason={error_msg}")
    
#     # Get user info from Google
#     try:
#         print("🔄 Fetching user info from Google...")
#         user_info = get_user_info(tokens["access_token"])
#         print(f"✅ User info: {user_info}")
        
#         google_email = user_info.get("email")
#         if not google_email:
#             print("❌ Could not retrieve email from Google")
#             return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=could_not_retrieve_email")
        
#         print(f"📧 Google email: {google_email}")
        
#     except Exception as e:
#         print(f"❌ Failed to get user info: {str(e)}")
#         google_email = None
    
#     # =====================================================
#     # DECISION LOGIC: Who should own these tokens?
#     # =====================================================
    
#     # PRIORITY 1: Use user_id from state (passed from /gmail/connect)
#     if user_id:
#         print(f"🎯 Using user_id from state: {user_id}")
#         target_user_id = user_id
    
#     # PRIORITY 2: Use current JWT session user
#     elif current_session_user_id:
#         print(f"🎯 Using current JWT session user: {current_session_user_id}")
#         target_user_id = current_session_user_id
    
#     # PRIORITY 3: Find existing user by Google email
#     elif google_email:
#         print(f"🎯 Searching for existing user by email: {google_email}")
#         existing_user = User.objects(email=google_email).first()
#         if existing_user:
#             target_user_id = str(existing_user.id)
#             print(f"✅ Found existing user: {target_user_id}")
#         else:
#             # Create new user
#             print("🆕 Creating new user")
#             new_user = User(
#                 email=google_email,
#                 name=user_info.get("name", "") if user_info else "",
#                 role="USER",
#                 company_name="",
#                 phone_number="",
#                 password="oauth-google-user"
#             )
#             new_user.save()
#             target_user_id = str(new_user.id)
#             print(f"✅ Created new user: {target_user_id}")
#     else:
#         # Fallback: Create new user
#         print("🆕 Creating new user (no email available)")
#         new_user = User(
#             email="unknown@example.com",  # Placeholder
#             name="",
#             role="USER",
#             company_name="",
#             phone_number="",
#             password="oauth-google-user"
#         )
#         new_user.save()
#         target_user_id = str(new_user.id)
#         print(f"✅ Created new user: {target_user_id}")
    
#     # =====================================================
#     # SAVE TOKENS TO TARGET USER
#     # =====================================================
    
    
#     try:
#         # Validate ObjectId
#         if not ObjectId.is_valid(target_user_id):
#             print(f"❌ Invalid user ID format: {target_user_id}")
#             return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=invalid_user_id_format")
        
#         # Get target user object
#         target_user = User.objects(id=ObjectId(target_user_id)).first()
#         if not target_user:
#             print(f"❌ Target user not found: {target_user_id}")
#             # Try to find by email as fallback
#             if google_email:
#                 target_user = User.objects(email=google_email).first()
#                 if target_user:
#                     print(f"✅ Found user by email: {google_email}")
#                     target_user_id = str(target_user.id)
#                 else:
#                     return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=target_user_not_found")
#             else:
#                 return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=target_user_not_found")
        
#         print(f"✅ Target user: {target_user.email} (ID: {target_user_id})")
        
#         # Check if token already exists for this user
#         existing_token = GmailToken.objects(user=target_user).first()
        
#         if existing_token:
#             print("🔄 Updating existing Gmail token")
#             existing_token.access_token = tokens["access_token"]
#             existing_token.refresh_token = tokens.get("refresh_token") or existing_token.refresh_token
#             existing_token.expiry = datetime.fromisoformat(tokens["expires_at"])
#             existing_token.save()
#             print("✅ Token updated")
#         else:
#             print("🆕 Creating new Gmail token")
#             # Ensure target_user is a proper Document object
#             if isinstance(target_user, str):
#                 # Convert string ID to User document
#                 target_user = User.objects(id=ObjectId(target_user)).first()
            
#             # Create new token
#             gmail_token = GmailToken(
#                 user=target_user,  # Pass the User document object
#                 access_token=tokens["access_token"],
#                 refresh_token=tokens.get("refresh_token"),
#                 expiry=datetime.fromisoformat(tokens["expires_at"])
#             )
#             gmail_token.save()
#             print("✅ Token created")
        
#         # Update user's gmail_connected status
#         target_user.gmail_connected = True
#         # Also store tokens in user model for redundancy
#         if not target_user.gmail_tokens:
#             target_user.gmail_tokens = {}
#         target_user.gmail_tokens.update({
#             "access_token": tokens["access_token"][:50] + "...",  # Store only part for reference
#             "has_refresh_token": "refresh_token" in tokens,
#             "expires_at": tokens.get("expires_at")
#         })
#         target_user.save()
#         print(f"✅ Updated user's gmail_connected status")
        
#         # Generate JWT token for the target user
#         jwt_token = create_access_token({
#             "user_id": target_user_id,
#             "email": target_user.email
#         })
#         print(f"✅ JWT token generated: {jwt_token[:30]}...")
        
#         # Check if this was a duplicate account scenario
#         if google_email:
#             # Count how many users have this email
#             duplicate_users = User.objects(email=google_email)
#             if duplicate_users.count() > 1:
#                 print(f"⚠️ WARNING: {duplicate_users.count()} users with email {google_email}")
        
#         # Redirect to frontend success page
#         success_url = f"{FRONTEND_URL}/connected-gmail?success=true&token={jwt_token}"
#         print(f"🎯 Redirecting to: {success_url}")
        
#         return RedirectResponse(success_url)
        
#     except Exception as e:
#         print(f"❌ Failed to save Gmail tokens: {str(e)}")
#         print(f"❌ Traceback: {traceback.format_exc()}")
#         error_msg = urllib.parse.quote(f"Failed to save Gmail tokens: {str(e)}")
#         return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason={error_msg}")
    
#     print("="*50)
#     print("🔥 GMAIL CALLBACK COMPLETED")
#     print("="*50 + "\n")

# # ==============================================
# # DEBUG: Merge duplicate accounts
# # ==============================================
# @router.post("/gmail/merge-duplicates")
# async def merge_duplicate_accounts(request: Request):
#     """
#     Merge duplicate user accounts (keep the one you're logged into)
#     """
#     if not hasattr(request.state, 'user_id') or not request.state.user_id:
#         raise HTTPException(401, "Authentication required")
    
#     current_user_id = str(request.state.user_id)
#     current_user = User.objects(id=ObjectId(current_user_id)).first()
    
#     if not current_user or not current_user.email:
#         raise HTTPException(400, "Current user not found or has no email")
    
#     # Find all users with same email
#     duplicate_users = User.objects(email=current_user.email)
    
#     if duplicate_users.count() <= 1:
#         return {
#             "status": "no_action",
#             "message": "No duplicate accounts found",
#             "email": current_user.email,
#             "count": 1
#         }
    
#     print(f"⚠️ Found {duplicate_users.count()} users with email {current_user.email}")
    
#     merged_users = []
#     deleted_users = []
    
#     for user in duplicate_users:
#         if str(user.id) == current_user_id:
#             # This is the current user - keep it
#             merged_users.append({
#                 "id": str(user.id),
#                 "kept": True,
#                 "reason": "Current logged in user"
#             })
#         else:
#             # Merge data from duplicate user
#             print(f"🔄 Merging duplicate user: {user.id}")
            
#             # Move Gmail token if exists
#             token = GmailToken.objects(user=user).first()
#             if token:
#                 print(f"  Moving Gmail token...")
#                 # Check if current user already has token
#                 existing_token = GmailToken.objects(user=current_user).first()
#                 if existing_token:
#                     # Keep the most recent token
#                     if token.created_at > existing_token.created_at:
#                         existing_token.delete()
#                         token.user = current_user
#                         token.save()
#                         print(f"  ✅ Replaced with newer token")
#                     else:
#                         token.delete()
#                         print(f"  ✅ Deleted older token")
#                 else:
#                     token.user = current_user
#                     token.save()
#                     print(f"  ✅ Moved token to current user")
            
#             # Delete duplicate user
#             user.delete()
#             deleted_users.append(str(user.id))
#             print(f"  ✅ Deleted duplicate user")
    
#     # Update current user's gmail_connected status
#     has_token = GmailToken.objects(user=current_user).first() is not None
#     current_user.gmail_connected = has_token
#     current_user.save()
    
#     return {
#         "status": "success",
#         "message": f"Merged {len(deleted_users)} duplicate accounts",
#         "current_user": {
#             "id": current_user_id,
#             "email": current_user.email,
#             "gmail_connected": has_token
#         },
#         "merged_users": merged_users,
#         "deleted_users": deleted_users
#     }

# # ==============================================
# # EMAIL OPERATION ENDPOINTS
# # ==============================================

# @router.get("/gmail/inbox")
# async def get_gmail_inbox(request: Request, max_results: int = 50):
#     """
#     Fetch inbox emails for authenticated user.
#     This is the main endpoint the frontend expects.
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     # Get user_id properly
#     user_id = None
#     if hasattr(request.state, 'user_id'):
#         user_id = request.state.user_id
#     elif request.state.user:
#         user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
#     if not user_id:
#         raise HTTPException(400, "Invalid user ID")
    
#     print(f"📧 [/gmail/inbox] Fetching inbox for user: {user_id}")
    
#     try:
#         emails = get_user_emails(user_id, max_results)
#         print(f"✅ [/gmail/inbox] Found {len(emails)} emails")
        
#         # Format emails for frontend
#         formatted_emails = []
#         for email in emails:
#             formatted_emails.append({
#                 'id': email['id'],
#                 'threadId': email.get('threadId'),
#                 'subject': email.get('subject', 'No Subject'),
#                 'snippet': email.get('snippet', ''),
#                 'date': email.get('internalDate'),
#                 'unread': 'UNREAD' in email.get('labelIds', [])
#             })
        
#         return formatted_emails
        
#     except Exception as e:
#         print(f"❌ [/gmail/inbox] Error fetching inbox: {str(e)}")
#         import traceback
#         traceback.print_exc()
#         raise HTTPException(500, f"Error fetching inbox: {str(e)}")

# @router.get("/gmail/emails/{email_id}")
# async def get_email_detail(
#     email_id: str,
#     request: Request
# ):
#     """
#     Get detailed email by ID
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         service = get_gmail_service_for_user(user_id)
#         email = service.users().messages().get(
#             userId='me',
#             id=email_id,
#             format='full'
#         ).execute()
        
#         return email
        
#     except Exception as e:
#         raise HTTPException(500, f"Error fetching email: {str(e)}")

# @router.post("/gmail/emails/{email_id}/mark-read")
# async def mark_email_as_read(email_id: str, request: Request):
#     """Mark email as read"""
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         service = get_gmail_service_for_user(user_id)
#         service.users().messages().modify(
#             userId='me',
#             id=email_id,
#             body={'removeLabelIds': ['UNREAD']}
#         ).execute()
        
#         return {"message": "Email marked as read"}
        
#     except Exception as e:
#         raise HTTPException(500, f"Error marking email as read: {str(e)}")

# @router.post("/gmail/emails/{email_id}/mark-unread")
# async def mark_email_as_unread(email_id: str, request: Request):
#     """Mark email as unread"""
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         service = get_gmail_service_for_user(user_id)
#         service.users().messages().modify(
#             userId='me',
#             id=email_id,
#             body={'addLabelIds': ['UNREAD']}
#         ).execute()
        
#         return {"message": "Email marked as unread"}
        
#     except Exception as e:
#         raise HTTPException(500, f"Error marking email as unread: {str(e)}")

# @router.delete("/gmail/emails/{email_id}")
# async def delete_email(email_id: str, request: Request):
#     """Delete email (move to trash)"""
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         service = get_gmail_service_for_user(user_id)
#         service.users().messages().trash(
#             userId='me',
#             id=email_id
#         ).execute()
        
#         return {"message": "Email moved to trash"}
        
#     except Exception as e:
#         raise HTTPException(500, f"Error deleting email: {str(e)}")

# # ==============================================
# # DRAFT OPERATION ENDPOINTS
# # ==============================================

# @router.post("/gmail/drafts")
# async def create_draft_email(
#     email_data: EmailRequest,
#     request: Request
# ):
#     """
#     Create email draft
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         draft = create_gmail_draft(
#             to_email=email_data.to_email,
#             subject=email_data.subject,
#             body=email_data.body,
#             user_id=user_id
#         )
        
#         return {
#             "message": "Draft created successfully",
#             "draft_id": draft.get("id"),
#             "message_id": draft.get("message", {}).get("id")
#         }
        
#     except Exception as e:
#         raise HTTPException(500, f"Error creating draft: {str(e)}")

# @router.get("/gmail/drafts")
# async def list_drafts(request: Request):
#     """
#     List all email drafts
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         service = get_gmail_service_for_user(user_id)
#         drafts = service.users().drafts().list(userId='me').execute()
        
#         # Get detailed draft information
#         detailed_drafts = []
#         for draft in drafts.get('drafts', []):
#             try:
#                 draft_detail = service.users().drafts().get(
#                     userId='me',
#                     id=draft['id'],
#                     format='full'
#                 ).execute()
#                 detailed_drafts.append(draft_detail)
#             except:
#                 detailed_drafts.append(draft)
        
#         return {
#             "drafts": detailed_drafts,
#             "count": len(detailed_drafts)
#         }
        
#     except Exception as e:
#         raise HTTPException(500, f"Error fetching drafts: {str(e)}")

# @router.post("/gmail/drafts/{draft_id}/send")
# async def send_draft(draft_id: str, request: Request):
#     """Send a draft email"""
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         service = get_gmail_service_for_user(user_id)
#         draft = service.users().drafts().send(
#             userId='me',
#             body={'id': draft_id}
#         ).execute()
        
#         return {"message": "Draft sent successfully", "message_id": draft.get('id')}
        
#     except Exception as e:
#         raise HTTPException(500, f"Error sending draft: {str(e)}")

# @router.delete("/gmail/drafts/{draft_id}")
# async def delete_draft(draft_id: str, request: Request):
#     """Delete a draft"""
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         service = get_gmail_service_for_user(user_id)
#         service.users().drafts().delete(
#             userId='me',
#             id=draft_id
#         ).execute()
        
#         return {"message": "Draft deleted successfully"}
        
#     except Exception as e:
#         raise HTTPException(500, f"Error deleting draft: {str(e)}")

# # ==============================================
# # SEND EMAIL ENDPOINTS
# # ==============================================

# @router.post("/gmail/send")
# async def send_email_via_gmail(
#     email_data: EmailRequest,
#     request: Request
# ):
#     """
#     Send email via Gmail API
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         sent = send_gmail(
#             to_email=email_data.to_email,
#             subject=email_data.subject,
#             body=email_data.body,
#             user_id=user_id
#         )
        
#         return SendEmailResponse(
#             message="Email sent successfully",
#             message_id=sent.get("id"),
#             thread_id=sent.get("threadId")
#         )
        
#     except Exception as e:
#         raise HTTPException(500, f"Error sending email: {str(e)}")

# # ==============================================
# # STATUS AND TEST ENDPOINTS
# # ==============================================

# @router.get("/gmail/status")
# async def get_gmail_status(request: Request):
#     """
#     Basic Gmail connection status
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = None
#     if hasattr(request.state, 'user_id'):
#         user_id = request.state.user_id
#     elif request.state.user:
#         user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
#     if not user_id:
#         return {"connected": False}
    
#     try:
#         token = GmailToken.objects(user=ObjectId(str(user_id))).first()
#         if token:
#             return {"connected": True, "email": request.state.user.get("email")}
#         else:
#             return {"connected": False}
#     except:
#         return {"connected": False}

# @router.get("/gmail/status/enhanced")
# async def enhanced_gmail_status(request: Request):
#     """
#     Enhanced Gmail connection status with more details
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     # Get user_id properly (same as other endpoints)
#     user_id = None
#     if hasattr(request.state, 'user_id'):
#         user_id = request.state.user_id
#     elif request.state.user:
#         user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
#     # Debug
#     print(f"🔍 Enhanced status - User ID: {user_id}")
    
#     if not user_id:
#         return GmailStatusResponse(
#             connected=False,
#             has_refresh_token=False
#         )
    
#     try:
#         # Convert to ObjectId with error handling
#         token = GmailToken.objects(user=ObjectId(str(user_id))).first()
#     except Exception as e:
#         print(f"❌ Error getting token: {str(e)}")
#         token = None
    
#     if not token:
#         return GmailStatusResponse(
#             connected=False,
#             has_refresh_token=False
#         )
    
#     # Check if token needs refresh
#     requires_refresh = datetime.utcnow() >= token.expiry
    
#     return GmailStatusResponse(
#         connected=True,
#         email=request.state.user.get("email"),
#         token_expiry=token.expiry.isoformat(),
#         has_refresh_token=bool(token.refresh_token),
#         requires_refresh=requires_refresh
#     )

# @router.post("/gmail/refresh-token")
# async def refresh_gmail_token(request: Request):
#     """
#     Manually refresh Gmail token
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         token = GmailToken.objects(user=ObjectId(user_id)).first()
#         if not token:
#             raise HTTPException(400, "Gmail not connected")
        
#         refreshed = refresh_token_if_needed(token)
        
#         return {
#             "message": "Token refreshed successfully",
#             "new_expiry": refreshed.expiry.isoformat()
#         }
        
#     except Exception as e:
#         raise HTTPException(500, f"Error refreshing token: {str(e)}")

# @router.post("/gmail/disconnect")
# async def disconnect_gmail(request: Request):
#     """Disconnect Gmail account"""
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     user_id = str(request.state.user.get("id"))
    
#     try:
#         # Delete Gmail token
#         token = GmailToken.objects(user=ObjectId(user_id)).first()
#         if token:
#             token.delete()
        
#         # Update user status
#         user = User.objects(id=ObjectId(user_id)).first()
#         if user:
#             user.gmail_connected = False
#             user.save()
        
#         return {"message": "Gmail disconnected successfully"}
        
#     except Exception as e:
#         raise HTTPException(500, f"Error disconnecting Gmail: {str(e)}")

# @router.get("/gmail/test")
# async def test_gmail_integration(request: Request):
#     """
#     Test Gmail integration by sending a test email to yourself
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     # Get user_id properly
#     user_id = None
#     if hasattr(request.state, 'user_id'):
#         user_id = request.state.user_id
#     elif request.state.user:
#         user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
#     user_email = request.state.user.get("email")
    
#     print(f"🔍 Test email - User ID: {user_id}, Email: {user_email}")
    
#     if not user_id or not user_email:
#         return {
#             "status": "error",
#             "message": "Invalid user credentials"
#         }
    
#     try:
#         # First check if token exists
#         token = GmailToken.objects(user=ObjectId(str(user_id))).first()
#         if not token:
#             return {
#                 "status": "error",
#                 "message": "Gmail not connected. Connect first at /email/gmail/connect"
#             }
        
#         # Send test email
#         timestamp = datetime.now().strftime("%H:%M:%S")
#         sent = send_gmail(
#             to_email=user_email,
#             subject=f"ReplyWise Test Email - {timestamp}",
#             body=f"""Hello!

# This is a test email from ReplyWise Gmail integration.

# If you received this email, your Gmail integration is working perfectly! ✅

# Time: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}
# User ID: {user_id}

# Best regards,
# ReplyWise Team""",
#             user_id=user_id
#         )
        
#         return {
#             "status": "success",
#             "message": "Test email sent successfully",
#             "to": user_email,
#             "message_id": sent.get("id"),
#             "timestamp": timestamp
#         }
        
#     except Exception as e:
#         import traceback
#         error_trace = traceback.format_exc()
#         print(f"❌ Gmail test error details:")
#         print(error_trace)
#         raise HTTPException(500, f"Test failed: {str(e)}\n\nTraceback: {error_trace[:500]}")

# @router.get("/gmail/inbox/summary")
# async def inbox_summary(request: Request, max_results: int = 10):
#     """
#     Get inbox summary with email details
#     """
#     if not hasattr(request.state, 'user') or not request.state.user:
#         raise HTTPException(401, "Authentication required")
    
#     # Get user_id properly
#     user_id = None
#     if hasattr(request.state, 'user_id'):
#         user_id = request.state.user_id
#     elif request.state.user:
#         user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
#     if not user_id:
#         raise HTTPException(400, "Invalid user ID")
    
#     print(f"🔍 Inbox summary - User ID: {user_id}")
    
#     try:
#         emails = get_user_emails(user_id, max_results)
        
#         service = get_gmail_service_for_user(user_id)
#         detailed_emails = []
        
#         for email in emails[:min(5, len(emails))]:  # Limit to 5 for performance
#             try:
#                 msg = service.users().messages().get(
#                     userId='me',
#                     id=email['id'],
#                     format='metadata'
#                 ).execute()
                
#                 # Extract headers
#                 headers = msg.get('payload', {}).get('headers', [])
#                 subject = next((h['value'] for h in headers if h['name'] == 'Subject'), 'No Subject')
#                 from_email = next((h['value'] for h in headers if h['name'] == 'From'), 'Unknown')
#                 date = next((h['value'] for h in headers if h['name'] == 'Date'), None)
                
#                 detailed_emails.append({
#                     'id': email['id'],
#                     'threadId': email.get('threadId'),
#                     'subject': subject,
#                     'from': from_email,
#                     'date': date,
#                     'snippet': msg.get('snippet', ''),
#                     'labels': msg.get('labelIds', []),
#                     'internalDate': msg.get('internalDate'),
#                     'unread': 'UNREAD' in msg.get('labelIds', [])
#                 })
#             except Exception as e:
#                 detailed_emails.append({
#                     'id': email['id'],
#                     'error': str(e)
#                 })
        
#         return {
#             "count": len(emails),
#             "emails": detailed_emails,
#             "user_email": request.state.user.get("email")
#         }
        
#     except Exception as e:
#         raise HTTPException(500, f"Error fetching inbox: {str(e)}")



# reply_wise/routers/email.py - FIXED VERSION
import os
import urllib.parse
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Request, Depends
from fastapi.responses import RedirectResponse, JSONResponse
import traceback
from pydantic import BaseModel, EmailStr
from bson import ObjectId  

from reply_wise.models.gmail_token import GmailToken
from reply_wise.models.schemas import User
from reply_wise.models.oauth_state import OAuthState
from reply_wise.services.gmail_auth import exchange_code_for_tokens, get_user_info
from reply_wise.services.gmail_service import (
    get_user_emails,
    send_gmail,
    create_gmail_draft,
    get_gmail_service_for_user,
    refresh_token_if_needed,
    get_email_by_id
)
from reply_wise.utils.jwt import create_access_token, get_current_user

router = APIRouter()

# ==============================================
# Configuration
# ==============================================
GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
GOOGLE_CLIENT_SECRET = os.getenv("GOOGLE_CLIENT_SECRET")
GOOGLE_REDIRECT_URI = os.getenv("GOOGLE_REDIRECT_URI")
FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")

SCOPES = (
    "https://www.googleapis.com/auth/gmail.modify "
    "https://www.googleapis.com/auth/gmail.send "
    "https://www.googleapis.com/auth/userinfo.email "
    "openid"
)

# ==================== PYDANTIC MODELS ====================

class EmailRequest(BaseModel):
    to_email: EmailStr
    subject: str
    body: str

class SendEmailResponse(BaseModel):
    message: str
    message_id: str
    thread_id: Optional[str] = None

class GmailStatusResponse(BaseModel):
    connected: bool
    email: Optional[str] = None
    token_expiry: Optional[str] = None
    has_refresh_token: bool
    requires_refresh: bool = False

# ==============================================
# ORIGINAL ENDPOINTS (KEEP THESE)
# ==============================================

@router.get("/gmail/connect")
def gmail_connect(request: Request):
    """
    Initiates Gmail OAuth flow.
    Returns JSON with auth_url for frontend to redirect.
    """
    print("🔥 /gmail/connect called")
    
    # 🚨 CRITICAL FIX: Get user_id from JWT middleware
    user_id = None
    user_email = None
    
    # Method 1: Direct from request.state (set by JWT middleware)
    if hasattr(request.state, 'user_id') and request.state.user_id:
        user_id = str(request.state.user_id)
        print(f"✅ [FIXED] User authenticated via user_id: {user_id}")
    
    # Method 2: Get from user object
    if not user_id and hasattr(request.state, 'user') and request.state.user:
        user_obj = request.state.user
        user_id = str(user_obj.get("user_id") or user_obj.get("id"))
        user_email = user_obj.get("email")
        if user_id:
            print(f"✅ [FIXED] User authenticated via user object: {user_id}, email: {user_email}")
    
    # Method 3: If still no user_id, check Authorization header directly
    if not user_id:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            try:
                token = auth_header.split(" ")[1]
                from reply_wise.utils.jwt import decode_access_token
                payload = decode_access_token(token)
                user_id = str(payload.get("user_id") or payload.get("id"))
                user_email = payload.get("email")
                if user_id:
                    print(f"✅ [FIXED] Extracted user from token: {user_id}, email: {user_email}")
            except:
                pass
    
    if not user_id:
        print("⚠️ No user authenticated - will create new user on callback")
    
    # Create and store state token in MongoDB
    state_token = OAuthState.create_state(user_id=user_id, ttl_minutes=10)
    print(f"✅ State token created with user_id: {user_id}")
    
    # Build OAuth authorization URL
    auth_url = (
        "https://accounts.google.com/o/oauth2/v2/auth"
        f"?client_id={GOOGLE_CLIENT_ID}"
        f"&redirect_uri={urllib.parse.quote(GOOGLE_REDIRECT_URI, safe='')}"
        f"&response_type=code"
        f"&scope={urllib.parse.quote(SCOPES, safe='')}"
        f"&state={state_token}"
        f"&access_type=offline"
        f"&prompt=consent"
    )
    
    print(f"✅ Auth URL generated: {auth_url[:100]}...")
    
    return JSONResponse({
        "status": "success",
        "auth_url": auth_url,
        "state": state_token,
        "message": "Open this URL in browser to connect Gmail"
    })


@router.get("/gmail/callback")
async def gmail_callback(request: Request):
    """
    Handles OAuth callback from Google.
    Validates state, exchanges code for tokens, and stores them.
    """
    print("\n" + "="*50)
    print("🔥 GMAIL CALLBACK STARTED")
    print("="*50)
    
    query_params = dict(request.query_params)
    print(f"📋 Query params: {query_params}")
    
    code = query_params.get("code")
    state_token = query_params.get("state")
    error = query_params.get("error")
    
    # Handle OAuth errors
    if error:
        print(f"❌ OAuth Error: {error}")
        error_msg = urllib.parse.quote(f"OAuth error: {error}")
        return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason={error_msg}")
    
    if not code:
        print("❌ Missing authorization code")
        return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=missing_auth_code")
    
    if not state_token:
        print("❌ Missing state parameter")
        return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=missing_state_parameter")
    
    print(f"✅ Code received: {code[:30]}...")
    print(f"✅ State received: {state_token}")
    
    # Validate state token (CSRF protection)
    state_data = OAuthState.get_and_delete(state_token)
    if not state_data:
        print(f"❌ Invalid or expired state: {state_token}")
        return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=invalid_or_expired_state")
    
    print(f"✅ State validated. Data: {state_data}")
    
    user_id = state_data.get("user_id")
    print(f"📝 User ID from state: {user_id}")
    
    # NEW: Check if current user is authenticated via JWT (for duplicate account handling)
    current_session_user_id = None
    if hasattr(request.state, 'user_id') and request.state.user_id:
        current_session_user_id = str(request.state.user_id)
        print(f"🔍 Current JWT session user_id: {current_session_user_id}")
    
    # Exchange authorization code for tokens
    try:
        print("🔄 Exchanging code for tokens...")
        tokens = exchange_code_for_tokens(code)
        print(f"✅ Tokens received successfully")
        print(f"   Access token: {tokens['access_token'][:30]}...")
        print(f"   Has refresh token: {'refresh_token' in tokens}")
        print(f"   Expires at: {tokens.get('expires_at', 'N/A')}")
    except Exception as e:
        print(f"❌ Token exchange failed: {str(e)}")
        print(f"❌ Traceback: {traceback.format_exc()}")
        error_msg = urllib.parse.quote(f"Token exchange failed: {str(e)}")
        return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason={error_msg}")
    
    # Get user info from Google
    try:
        print("🔄 Fetching user info from Google...")
        user_info = get_user_info(tokens["access_token"])
        print(f"✅ User info: {user_info}")
        
        google_email = user_info.get("email")
        if not google_email:
            print("❌ Could not retrieve email from Google")
            return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=could_not_retrieve_email")
        
        print(f"📧 Google email: {google_email}")
        
    except Exception as e:
        print(f"❌ Failed to get user info: {str(e)}")
        google_email = None
    
    # =====================================================
    # DECISION LOGIC: Who should own these tokens?
    # =====================================================
    
    # PRIORITY 1: Use user_id from state (passed from /gmail/connect)
    if user_id:
        print(f"🎯 Using user_id from state: {user_id}")
        target_user_id = user_id
    
    # PRIORITY 2: Use current JWT session user
    elif current_session_user_id:
        print(f"🎯 Using current JWT session user: {current_session_user_id}")
        target_user_id = current_session_user_id
    
    # PRIORITY 3: Find existing user by Google email
    elif google_email:
        print(f"🎯 Searching for existing user by email: {google_email}")
        existing_user = User.objects(email=google_email).first()
        if existing_user:
            target_user_id = str(existing_user.id)
            print(f"✅ Found existing user: {target_user_id}")
        else:
            # Create new user
            print("🆕 Creating new user")
            new_user = User(
                email=google_email,
                name=user_info.get("name", "") if user_info else "",
                role="USER",
                company_name="",
                phone_number="",
                password="oauth-google-user"
            )
            new_user.save()
            target_user_id = str(new_user.id)
            print(f"✅ Created new user: {target_user_id}")
    else:
        # Fallback: Create new user
        print("🆕 Creating new user (no email available)")
        new_user = User(
            email="unknown@example.com",  # Placeholder
            name="",
            role="USER",
            company_name="",
            phone_number="",
            password="oauth-google-user"
        )
        new_user.save()
        target_user_id = str(new_user.id)
        print(f"✅ Created new user: {target_user_id}")
    
    # =====================================================
    # SAVE TOKENS TO TARGET USER
    # =====================================================
    
    
    try:
        # Validate ObjectId
        if not ObjectId.is_valid(target_user_id):
            print(f"❌ Invalid user ID format: {target_user_id}")
            return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=invalid_user_id_format")
        
        # Get target user object
        target_user = User.objects(id=ObjectId(target_user_id)).first()
        if not target_user:
            print(f"❌ Target user not found: {target_user_id}")
            # Try to find by email as fallback
            if google_email:
                target_user = User.objects(email=google_email).first()
                if target_user:
                    print(f"✅ Found user by email: {google_email}")
                    target_user_id = str(target_user.id)
                else:
                    return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=target_user_not_found")
            else:
                return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason=target_user_not_found")
        
        print(f"✅ Target user: {target_user.email} (ID: {target_user_id})")
        
        # Check if token already exists for this user
        existing_token = GmailToken.objects(user=target_user).first()
        
        if existing_token:
            print("🔄 Updating existing Gmail token")
            existing_token.access_token = tokens["access_token"]
            existing_token.refresh_token = tokens.get("refresh_token") or existing_token.refresh_token
            existing_token.expiry = datetime.fromisoformat(tokens["expires_at"])
            existing_token.save()
            print("✅ Token updated")
        else:
            print("🆕 Creating new Gmail token")
            # Ensure target_user is a proper Document object
            if isinstance(target_user, str):
                # Convert string ID to User document
                target_user = User.objects(id=ObjectId(target_user)).first()
            
            # Create new token
            gmail_token = GmailToken(
                user=target_user,  # Pass the User document object
                access_token=tokens["access_token"],
                refresh_token=tokens.get("refresh_token"),
                expiry=datetime.fromisoformat(tokens["expires_at"])
            )
            gmail_token.save()
            print("✅ Token created")
        
        # Update user's gmail_connected status
        target_user.gmail_connected = True
        # Also store tokens in user model for redundancy
        if not target_user.gmail_tokens:
            target_user.gmail_tokens = {}
        target_user.gmail_tokens.update({
            "access_token": tokens["access_token"][:50] + "...",  # Store only part for reference
            "has_refresh_token": "refresh_token" in tokens,
            "expires_at": tokens.get("expires_at")
        })
        target_user.save()
        print(f"✅ Updated user's gmail_connected status")
        
        # Generate JWT token for the target user
        jwt_token = create_access_token({
            "user_id": target_user_id,
            "email": target_user.email
        })
        print(f"✅ JWT token generated: {jwt_token[:30]}...")
        
        # Check if this was a duplicate account scenario
        if google_email:
            # Count how many users have this email
            duplicate_users = User.objects(email=google_email)
            if duplicate_users.count() > 1:
                print(f"⚠️ WARNING: {duplicate_users.count()} users with email {google_email}")
        
        # Redirect to frontend success page
        success_url = f"{FRONTEND_URL}/connected-gmail?success=true&token={jwt_token}"
        print(f"🎯 Redirecting to: {success_url}")
        
        return RedirectResponse(success_url)
        
    except Exception as e:
        print(f"❌ Failed to save Gmail tokens: {str(e)}")
        print(f"❌ Traceback: {traceback.format_exc()}")
        error_msg = urllib.parse.quote(f"Failed to save Gmail tokens: {str(e)}")
        return RedirectResponse(f"{FRONTEND_URL}/auth/error?reason={error_msg}")
    
    print("="*50)
    print("🔥 GMAIL CALLBACK COMPLETED")
    print("="*50 + "\n")

# ==============================================
# DEBUG: Merge duplicate accounts
# ==============================================
@router.post("/gmail/merge-duplicates")
async def merge_duplicate_accounts(request: Request):
    """
    Merge duplicate user accounts (keep the one you're logged into)
    """
    if not hasattr(request.state, 'user_id') or not request.state.user_id:
        raise HTTPException(401, "Authentication required")
    
    current_user_id = str(request.state.user_id)
    current_user = User.objects(id=ObjectId(current_user_id)).first()
    
    if not current_user or not current_user.email:
        raise HTTPException(400, "Current user not found or has no email")
    
    # Find all users with same email
    duplicate_users = User.objects(email=current_user.email)
    
    if duplicate_users.count() <= 1:
        return {
            "status": "no_action",
            "message": "No duplicate accounts found",
            "email": current_user.email,
            "count": 1
        }
    
    print(f"⚠️ Found {duplicate_users.count()} users with email {current_user.email}")
    
    merged_users = []
    deleted_users = []
    
    for user in duplicate_users:
        if str(user.id) == current_user_id:
            # This is the current user - keep it
            merged_users.append({
                "id": str(user.id),
                "kept": True,
                "reason": "Current logged in user"
            })
        else:
            # Merge data from duplicate user
            print(f"🔄 Merging duplicate user: {user.id}")
            
            # Move Gmail token if exists
            token = GmailToken.objects(user=user).first()
            if token:
                print(f"  Moving Gmail token...")
                # Check if current user already has token
                existing_token = GmailToken.objects(user=current_user).first()
                if existing_token:
                    # Keep the most recent token
                    if token.created_at > existing_token.created_at:
                        existing_token.delete()
                        token.user = current_user
                        token.save()
                        print(f"  ✅ Replaced with newer token")
                    else:
                        token.delete()
                        print(f"  ✅ Deleted older token")
                else:
                    token.user = current_user
                    token.save()
                    print(f"  ✅ Moved token to current user")
            
            # Delete duplicate user
            user.delete()
            deleted_users.append(str(user.id))
            print(f"  ✅ Deleted duplicate user")
    
    # Update current user's gmail_connected status
    has_token = GmailToken.objects(user=current_user).first() is not None
    current_user.gmail_connected = has_token
    current_user.save()
    
    return {
        "status": "success",
        "message": f"Merged {len(deleted_users)} duplicate accounts",
        "current_user": {
            "id": current_user_id,
            "email": current_user.email,
            "gmail_connected": has_token
        },
        "merged_users": merged_users,
        "deleted_users": deleted_users
    }

# ==============================================
# EMAIL OPERATION ENDPOINTS - FIXED VERSIONS
# ==============================================

@router.get("/gmail/inbox")
async def get_gmail_inbox(request: Request, max_results: int = 50):
    """
    Fetch inbox emails for authenticated user.
    FIXED: Removed category parameter to match get_user_emails() signature
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    # Get user_id properly
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        raise HTTPException(400, "Invalid user ID")
    
    print(f"📧 [/gmail/inbox] Fetching inbox for user: {user_id}")
    
    try:
        # FIX: Call get_user_emails with only 2 arguments (user_id, max_results)
        emails = get_user_emails(str(user_id), max_results)
        print(f"✅ [/gmail/inbox] Found {len(emails)} emails")
        
        # Get service for detailed info
        try:
            service = get_gmail_service_for_user(str(user_id))
        except:
            service = None
        
        # Format emails for frontend with proper sender info
        formatted_emails = []
        for email in emails:
            try:
                if service:
                    # Get full message details to extract sender
                    msg = service.users().messages().get(
                        userId='me',
                        id=email['id'],
                        format='metadata',
                        metadataHeaders=['From', 'Subject', 'Date']
                    ).execute()
                    
                    # Extract headers
                    headers = msg.get('payload', {}).get('headers', [])
                    from_header = next((h['value'] for h in headers if h['name'] == 'From'), 'Unknown')
                    subject = next((h['value'] for h in headers if h['name'] == 'Subject'), 'No Subject')
                    date = next((h['value'] for h in headers if h['name'] == 'Date'), None)
                    
                    formatted_emails.append({
                        'id': email['id'],
                        'threadId': email.get('threadId'),
                        'from': from_header,
                        'subject': subject,
                        'snippet': msg.get('snippet', ''),
                        'date': date,
                        'internalDate': msg.get('internalDate'),
                        'unread': 'UNREAD' in msg.get('labelIds', []),
                        'labels': msg.get('labelIds', [])
                    })
                else:
                    # Fallback to basic info
                    formatted_emails.append({
                        'id': email['id'],
                        'threadId': email.get('threadId'),
                        'from': 'Unknown',
                        'subject': email.get('subject', 'No Subject'),
                        'snippet': email.get('snippet', ''),
                        'date': email.get('internalDate'),
                        'internalDate': email.get('internalDate'),
                        'unread': 'UNREAD' in email.get('labelIds', []),
                        'labels': email.get('labelIds', [])
                    })
            except Exception as e:
                print(f"Error formatting email {email.get('id')}: {e}")
                # Add basic info if detailed fetch fails
                formatted_emails.append({
                    'id': email['id'],
                    'threadId': email.get('threadId'),
                    'from': 'Unknown',
                    'subject': email.get('subject', 'No Subject'),
                    'snippet': email.get('snippet', ''),
                    'date': email.get('internalDate'),
                    'internalDate': email.get('internalDate'),
                    'unread': 'UNREAD' in email.get('labelIds', []),
                    'labels': email.get('labelIds', [])
                })
        
        return formatted_emails
        
    except Exception as e:
        print(f"❌ [/gmail/inbox] Error fetching inbox: {str(e)}")
        import traceback
        traceback.print_exc()
        # Return empty array instead of error to prevent frontend crash
        return []

@router.get("/gmail/email/{email_id}")
async def get_email_detail(
    email_id: str,
    request: Request
):
    """
    Get detailed email by ID
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        email = get_email_by_id(str(user_id), email_id)
        return email
        
    except Exception as e:
        raise HTTPException(500, f"Error fetching email: {str(e)}")

@router.post("/gmail/emails/{email_id}/mark-read")
async def mark_email_as_read(email_id: str, request: Request):
    """Mark email as read"""
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        service = get_gmail_service_for_user(str(user_id))
        service.users().messages().modify(
            userId='me',
            id=email_id,
            body={'removeLabelIds': ['UNREAD']}
        ).execute()
        
        return {"message": "Email marked as read"}
        
    except Exception as e:
        raise HTTPException(500, f"Error marking email as read: {str(e)}")

@router.post("/gmail/emails/{email_id}/mark-unread")
async def mark_email_as_unread(email_id: str, request: Request):
    """Mark email as unread"""
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        service = get_gmail_service_for_user(str(user_id))
        service.users().messages().modify(
            userId='me',
            id=email_id,
            body={'addLabelIds': ['UNREAD']}
        ).execute()
        
        return {"message": "Email marked as unread"}
        
    except Exception as e:
        raise HTTPException(500, f"Error marking email as unread: {str(e)}")

@router.delete("/gmail/emails/{email_id}")
async def delete_email(email_id: str, request: Request):
    """Delete email (move to trash)"""
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        service = get_gmail_service_for_user(str(user_id))
        service.users().messages().trash(
            userId='me',
            id=email_id
        ).execute()
        
        return {"message": "Email moved to trash"}
        
    except Exception as e:
        raise HTTPException(500, f"Error deleting email: {str(e)}")

# ==============================================
# DRAFT OPERATION ENDPOINTS
# ==============================================

@router.post("/gmail/drafts")
async def create_draft_email(
    email_data: EmailRequest,
    request: Request
):
    """
    Create email draft
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        draft = create_gmail_draft(
            to_email=email_data.to_email,
            subject=email_data.subject,
            body=email_data.body,
            user_id=user_id
        )
        
        return {
            "message": "Draft created successfully",
            "draft_id": draft.get("id"),
            "message_id": draft.get("message", {}).get("id")
        }
        
    except Exception as e:
        raise HTTPException(500, f"Error creating draft: {str(e)}")

@router.get("/gmail/drafts")
async def list_drafts(request: Request):
    """
    List all email drafts
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        service = get_gmail_service_for_user(str(user_id))
        drafts = service.users().drafts().list(userId='me').execute()
        
        # Get detailed draft information
        detailed_drafts = []
        for draft in drafts.get('drafts', []):
            try:
                draft_detail = service.users().drafts().get(
                    userId='me',
                    id=draft['id'],
                    format='full'
                ).execute()
                detailed_drafts.append(draft_detail)
            except:
                detailed_drafts.append(draft)
        
        return {
            "drafts": detailed_drafts,
            "count": len(detailed_drafts)
        }
        
    except Exception as e:
        raise HTTPException(500, f"Error fetching drafts: {str(e)}")

@router.post("/gmail/drafts/{draft_id}/send")
async def send_draft(draft_id: str, request: Request):
    """Send a draft email"""
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        service = get_gmail_service_for_user(str(user_id))
        draft = service.users().drafts().send(
            userId='me',
            body={'id': draft_id}
        ).execute()
        
        return {"message": "Draft sent successfully", "message_id": draft.get('id')}
        
    except Exception as e:
        raise HTTPException(500, f"Error sending draft: {str(e)}")

@router.delete("/gmail/drafts/{draft_id}")
async def delete_draft(draft_id: str, request: Request):
    """Delete a draft"""
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        service = get_gmail_service_for_user(str(user_id))
        service.users().drafts().delete(
            userId='me',
            id=draft_id
        ).execute()
        
        return {"message": "Draft deleted successfully"}
        
    except Exception as e:
        raise HTTPException(500, f"Error deleting draft: {str(e)}")

# ==============================================
# SEND EMAIL ENDPOINTS
# ==============================================

@router.post("/gmail/send")
async def send_email_via_gmail(
    email_data: EmailRequest,
    request: Request
):
    """
    Send email via Gmail API
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        sent = send_gmail(
            to_email=email_data.to_email,
            subject=email_data.subject,
            body=email_data.body,
            user_id=user_id
        )
        
        return SendEmailResponse(
            message="Email sent successfully",
            message_id=sent.get("id"),
            thread_id=sent.get("threadId")
        )
        
    except Exception as e:
        raise HTTPException(500, f"Error sending email: {str(e)}")

# ==============================================
# STATUS AND TEST ENDPOINTS
# ==============================================

@router.get("/gmail/status")
async def get_gmail_status(request: Request):
    """
    Basic Gmail connection status
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        return {"connected": False}
    
    try:
        token = GmailToken.objects(user=ObjectId(str(user_id))).first()
        if token:
            return {"connected": True, "email": request.state.user.get("email")}
        else:
            return {"connected": False}
    except:
        return {"connected": False}

@router.get("/gmail/status/enhanced")
async def enhanced_gmail_status(request: Request):
    """
    Enhanced Gmail connection status with more details
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    # Get user_id properly
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    # Debug
    print(f"🔍 Enhanced status - User ID: {user_id}")
    
    if not user_id:
        return GmailStatusResponse(
            connected=False,
            has_refresh_token=False
        )
    
    try:
        # Convert to ObjectId with error handling
        token = GmailToken.objects(user=ObjectId(str(user_id))).first()
    except Exception as e:
        print(f"❌ Error getting token: {str(e)}")
        token = None
    
    if not token:
        return GmailStatusResponse(
            connected=False,
            has_refresh_token=False
        )
    
    # Check if token needs refresh
    requires_refresh = datetime.utcnow() >= token.expiry
    
    return GmailStatusResponse(
        connected=True,
        email=request.state.user.get("email"),
        token_expiry=token.expiry.isoformat(),
        has_refresh_token=bool(token.refresh_token),
        requires_refresh=requires_refresh
    )

@router.post("/gmail/refresh-token")
async def refresh_gmail_token(request: Request):
    """
    Manually refresh Gmail token
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        token = GmailToken.objects(user=ObjectId(user_id)).first()
        if not token:
            raise HTTPException(400, "Gmail not connected")
        
        refreshed = refresh_token_if_needed(token)
        
        return {
            "message": "Token refreshed successfully",
            "new_expiry": refreshed.expiry.isoformat()
        }
        
    except Exception as e:
        raise HTTPException(500, f"Error refreshing token: {str(e)}")

@router.post("/gmail/disconnect")
async def disconnect_gmail(request: Request):
    """Disconnect Gmail account"""
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = str(request.state.user.get("id"))
    
    try:
        # Delete Gmail token
        token = GmailToken.objects(user=ObjectId(user_id)).first()
        if token:
            token.delete()
        
        # Update user status
        user = User.objects(id=ObjectId(user_id)).first()
        if user:
            user.gmail_connected = False
            user.save()
        
        return {"message": "Gmail disconnected successfully"}
        
    except Exception as e:
        raise HTTPException(500, f"Error disconnecting Gmail: {str(e)}")

@router.get("/gmail/test")
async def test_gmail_integration(request: Request):
    """
    Test Gmail integration by sending a test email to yourself
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    # Get user_id properly
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    user_email = request.state.user.get("email")
    
    print(f"🔍 Test email - User ID: {user_id}, Email: {user_email}")
    
    if not user_id or not user_email:
        return {
            "status": "error",
            "message": "Invalid user credentials"
        }
    
    try:
        # First check if token exists
        token = GmailToken.objects(user=ObjectId(str(user_id))).first()
        if not token:
            return {
                "status": "error",
                "message": "Gmail not connected. Connect first at /email/gmail/connect"
            }
        
        # Send test email
        timestamp = datetime.now().strftime("%H:%M:%S")
        sent = send_gmail(
            to_email=user_email,
            subject=f"ReplyWise Test Email - {timestamp}",
            body=f"""Hello!

This is a test email from ReplyWise Gmail integration.

If you received this email, your Gmail integration is working perfectly! ✅

Time: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}
User ID: {user_id}

Best regards,
ReplyWise Team""",
            user_id=user_id
        )
        
        return {
            "status": "success",
            "message": "Test email sent successfully",
            "to": user_email,
            "message_id": sent.get("id"),
            "timestamp": timestamp
        }
        
    except Exception as e:
        import traceback
        error_trace = traceback.format_exc()
        print(f"❌ Gmail test error details:")
        print(error_trace)
        raise HTTPException(500, f"Test failed: {str(e)}\n\nTraceback: {error_trace[:500]}")

@router.get("/gmail/inbox/summary")
async def inbox_summary(request: Request, max_results: int = 10):
    """
    Get inbox summary with email details
    FIXED: Properly handles email fetching and formatting
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    # Get user_id properly
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        raise HTTPException(400, "Invalid user ID")
    
    print(f"🔍 Inbox summary - User ID: {user_id}")
    
    try:
        # FIX: Call get_user_emails with only 2 arguments
        emails = get_user_emails(str(user_id), max_results)
        
        # Get service for detailed info
        try:
            service = get_gmail_service_for_user(str(user_id))
        except:
            service = None
        
        detailed_emails = []
        
        for email in emails[:min(10, len(emails))]:  # Limit to 10 for performance
            try:
                if service:
                    # Get full message details
                    msg = service.users().messages().get(
                        userId='me',
                        id=email['id'],
                        format='metadata',
                        metadataHeaders=['From', 'Subject', 'Date']
                    ).execute()
                    
                    # Extract headers
                    headers = msg.get('payload', {}).get('headers', [])
                    from_header = next((h['value'] for h in headers if h['name'] == 'From'), 'Unknown')
                    subject = next((h['value'] for h in headers if h['name'] == 'Subject'), 'No Subject')
                    date = next((h['value'] for h in headers if h['name'] == 'Date'), None)
                    
                    detailed_emails.append({
                        'id': email['id'],
                        'threadId': email.get('threadId'),
                        'from': from_header,
                        'subject': subject,
                        'date': date,
                        'snippet': msg.get('snippet', ''),
                        'labels': msg.get('labelIds', []),
                        'internalDate': msg.get('internalDate'),
                        'unread': 'UNREAD' in msg.get('labelIds', [])
                    })
                else:
                    # Fallback to basic info
                    detailed_emails.append({
                        'id': email['id'],
                        'threadId': email.get('threadId'),
                        'from': 'Unknown',
                        'subject': email.get('subject', 'No Subject'),
                        'snippet': email.get('snippet', ''),
                        'labels': email.get('labelIds', []),
                        'internalDate': email.get('internalDate'),
                        'unread': 'UNREAD' in email.get('labelIds', [])
                    })
            except Exception as e:
                print(f"Error processing email {email.get('id')}: {e}")
                # Add basic info if detailed fetch fails
                detailed_emails.append({
                    'id': email['id'],
                    'threadId': email.get('threadId'),
                    'from': 'Unknown',
                    'subject': email.get('subject', 'No Subject'),
                    'snippet': email.get('snippet', ''),
                    'labels': email.get('labelIds', []),
                    'internalDate': email.get('internalDate'),
                    'unread': 'UNREAD' in email.get('labelIds', [])
                })
        
        return {
            "count": len(emails),
            "emails": detailed_emails,
            "user_email": request.state.user.get("email")
        }
        
    except Exception as e:
        print(f"Error fetching inbox summary: {e}")
        import traceback
        traceback.print_exc()
        return {
            "count": 0,
            "emails": [],
            "user_email": request.state.user.get("email"),
            "error": str(e)
        }
    # Add this to routers/email.py

@router.get("/gmail/sent")
async def get_gmail_sent(request: Request, max_results: int = 50):
    """
    Fetch sent emails for authenticated user
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        raise HTTPException(400, "Invalid user ID")
    
    print(f"📤 Fetching sent emails for user: {user_id}")
    
    try:
        from reply_wise.services.gmail_service import get_gmail_service_for_user
        service = get_gmail_service_for_user(str(user_id))
        
        results = service.users().messages().list(
            userId='me',
            maxResults=max_results,
            q='in:sent'
        ).execute()
        
        messages = results.get('messages', [])
        print(f"✅ Found {len(messages)} sent emails")
        
        sent_emails = []
        for msg in messages[:min(20, len(messages))]:
            try:
                email = service.users().messages().get(
                    userId='me',
                    id=msg['id'],
                    format='metadata',
                    metadataHeaders=['To', 'Subject', 'Date', 'From']
                ).execute()
                
                headers = email.get('payload', {}).get('headers', [])
                to_email = next((h['value'] for h in headers if h['name'] == 'To'), 'Unknown')
                subject = next((h['value'] for h in headers if h['name'] == 'Subject'), 'No Subject')
                date = next((h['value'] for h in headers if h['name'] == 'Date'), None)
                
                sent_emails.append({
                    'id': msg['id'],
                    'threadId': email.get('threadId'),
                    'to': to_email,
                    'subject': subject,
                    'snippet': email.get('snippet', ''),
                    'date': date,
                    'internalDate': email.get('internalDate')
                })
            except:
                sent_emails.append({
                    'id': msg['id'],
                    'subject': 'No Subject',
                    'to': 'Unknown',
                    'snippet': '',
                    'date': None
                })
        
        return {
            "success": True,
            "emails": sent_emails,
            "total": len(messages)
        }
        
    except Exception as e:
        print(f"❌ Error fetching sent emails: {e}")
        return {
            "success": False,
            "emails": [],
            "error": str(e)
        }