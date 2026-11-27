
import os
from datetime import datetime
from fastapi import FastAPI, WebSocket, Request, HTTPException
from fastapi.middleware.cors import CORSMiddleware

# Updated imports to include new auth router
from reply_wise.routers import chat_bot, chat_bot_files, user, email, email_action, auth, compose
from reply_wise.config.mongodb import init_db
from reply_wise.utils.exception import CustomExceptionHandler
from reply_wise.utils.helper import create_super_admin
from reply_wise.utils.jwt import JwtMiddleware

# Import the new gmail_enhanced router
from reply_wise.routers import gmail_enhanced

from mongoengine import connect
from reply_wise.config import constants
from bson import ObjectId

from dotenv import load_dotenv
from pathlib import Path

load_dotenv(Path(__file__).resolve().parent.parent / ".env")
load_dotenv()

# Import for the new endpoint
from reply_wise.models.gmail_token import GmailToken
# Import User from schemas.py (not from reply_wise.models.user)
from reply_wise.models.schemas import User


# ============================
# App Initialization
# ============================

app = FastAPI(
    title="ReplyWise API",
    description="AI Powered Email Automation Platform",
    version="1.0.0",
    swagger_ui_parameters={"displayRequestDuration": True},
    openapi_url="/openapi.json"
)


# ============================
# CORS (Frontend Access)
# ============================

# Vite runs on http://localhost:5173 by default
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    allow_headers=["*"],
    expose_headers=["*"]
)


# ============================
# JWT Exempt Routes (PUBLIC) - UPDATED
# ============================
exempt_routes = [
    # Auth routes
    "/auth/signup",
    "/auth/login",
    "/auth/check-email",
    "/auth/options",
    
    # Documentation
    "/docs",
    "/openapi.json",
    "/redoc",
    
    # Gmail OAuth
    "/email/gmail/connect",
    "/email/gmail/callback",
    
    # System routes
    "/health",
    "/",
    "/favicon.ico",
    
    # Static files (if any)
    "/static",
    
    # Test endpoints
    "/test/env",
    "/test/public",
    
    # Debug endpoints (make public)
    "/email/debug",
    "/email/debug/user-info",
    "/email/debug/create-token",

    # Handle all OPTIONS preflight
    "/",
]


# ============================
# Middleware
# ============================

# 1. Custom Exception Handler
app.add_middleware(CustomExceptionHandler)

# 2. JWT Middleware
app.add_middleware(
    JwtMiddleware,
    exempt_routes=exempt_routes
)


# ============================
# Database + Admin
# ============================

init_db()

connect(
    db=constants.DB,
    host=constants.MONGODB_URL,
)

create_super_admin()


# ============================
# OPTIONS Handler (Root Level)
# ============================

@app.options("/{full_path:path}")
async def options_handler(full_path: str):
    """
    Handle all OPTIONS requests for CORS preflight.
    This is a catch-all for any path.
    """
    return {
        "status": "ok",
        "message": "CORS preflight allowed",
        "path": full_path,
        "allowed_methods": ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        "allowed_origins": ALLOWED_ORIGINS
    }


# ============================
# Public Root
# ============================

@app.get("/", tags=["System"])
async def root():
    return {
        "status": "ok",
        "message": "ReplyWise API is running",
        "version": "1.0.0",
        "frontend_url": "http://localhost:5173",
        "cors_enabled": True,
        "allowed_origins": ALLOWED_ORIGINS,
        "api_docs": "http://localhost:8000/docs"
    }


# ============================
# Health Check
# ============================

@app.get("/health", tags=["System"])
async def health_check():
    return {
        "status": "ok",
        "service": "ReplyWise API",
        "database": "connected" if constants.DB else "disconnected",
        "frontend": "http://localhost:5173",
        "cors": "enabled",
        "api_routes": [
            "/auth/signup", "/auth/login", "/gmail/status", 
            "/gmail/inbox", "/gmail/email/{id}", "/gmail/generate-reply"
        ]
    }


# ============================
# FIX: Direct /gmail/status endpoint for frontend - UPDATED
# ============================

@app.get("/gmail/status", tags=["Email"])
async def gmail_status_direct(request: Request):
    """
    Direct endpoint at /gmail/status for frontend
    Now includes user tone preferences
    """
    # Check if user is authenticated
    if not hasattr(request.state, 'user_id'):
        return {
            "connected": False,
            "message": "Not authenticated",
            "status": "error"
        }
    
    user_id = request.state.user_id
    user_email = None
    
    # Try to get email from request.state.user
    if hasattr(request.state, 'user') and request.state.user:
        user_email = request.state.user.get("email")
    
    print(f"🔍 [app.py] /gmail/status - User ID: {user_id}, Email: {user_email}")
    
    try:
        # Validate ObjectId
        if not ObjectId.is_valid(str(user_id)):
            return {
                "connected": False,
                "message": "Invalid user ID format",
                "status": "error"
            }
        
        # Check if user exists
        user_obj = User.objects(id=ObjectId(str(user_id))).first()
        if not user_obj:
            return {
                "connected": False,
                "message": "User not found",
                "status": "error"
            }
        
        # Check if GmailToken exists for this user
        token = GmailToken.objects(user=ObjectId(str(user_id))).first()
        
        # If no token found, check by email (in case tokens are under duplicate account)
        if not token and user_email:
            print(f"🔍 Checking for duplicate accounts with email: {user_email}")
            
            # Find all users with this email
            users_with_email = User.objects(email=user_email)
            
            for user in users_with_email:
                user_token = GmailToken.objects(user=user).first()
                if user_token:
                    print(f"✅ Found token under different user ID: {user.id}")
                    token = user_token
                    
                    # AUTO-MERGE: Update token to current user
                    print(f"🔄 Auto-merging token to current user...")
                    user_token.user = ObjectId(str(user_id))
                    user_token.save()
                    print(f"✅ Token moved to current user")
                    
                    break
        
        # Also check if user has gmail_tokens in User model
        if not token and user_obj.gmail_tokens:
            return {
                "connected": True,
                "user_id": str(user_id),
                "email": user_email,
                "source": "user_model",
                "message": "User has gmail_tokens in User model",
                "user_profile": {
                    "name": user_obj.name,
                    "designation": user_obj.designation,
                    "company": user_obj.company,
                    "preferred_tone": user_obj.preferred_tone,
                    "communication_style": user_obj.communication_style
                }
            }
        
        return {
            "connected": token is not None,
            "user_id": str(user_id),
            "email": user_email,
            "expires_at": token.expiry.isoformat() if token else None,
            "has_refresh_token": bool(token and token.refresh_token) if token else False,
            "user_profile": {
                "name": user_obj.name,
                "designation": user_obj.designation,
                "company": user_obj.company,
                "preferred_tone": user_obj.preferred_tone,
                "communication_style": user_obj.communication_style,
                "industry": user_obj.industry
            }
        }
    except Exception as e:
        print(f"❌ [app.py] /gmail/status error: {str(e)}")
        import traceback
        traceback.print_exc()
        return {
            "connected": False,
            "error": str(e),
            "status": "error"
        }


# ============================
# Direct /gmail/inbox endpoint for frontend - UPDATED
# ============================

@app.get("/gmail/inbox", tags=["Email"])
async def direct_gmail_inbox(request: Request, max_results: int = 10, category: str = None):
    """
    Direct endpoint at /gmail/inbox for frontend with category support
    """
    # Check if user is authenticated
    if not hasattr(request.state, 'user_id'):
        raise HTTPException(401, "Authentication required")
    
    user_id = request.state.user_id
    
    print(f"📧 [app.py] /gmail/inbox - User ID: {user_id}, Category: {category}")
    
    try:
        # Use the updated gmail_service to fetch emails with category
        from reply_wise.services.gmail_service import get_user_emails
        email_ids = get_user_emails(str(user_id), max_results, category)
        print(f"✅ [app.py] /gmail/inbox - Found {len(email_ids)} email IDs for category: {category}")
        
        # Get service for fetching batch details
        from reply_wise.services.gmail_service import get_gmail_service_for_user
        service = get_gmail_service_for_user(str(user_id))
        
        # Format emails for frontend - SIMPLIFIED for speed
        formatted_emails = []
        for email_data in email_ids:
            try:
                email_id = email_data['id']
                
                # Fetch minimal metadata quickly
                email = service.users().messages().get(
                    userId='me',
                    id=email_id,
                    format='metadata',
                    metadataHeaders=['Subject', 'From', 'Date', 'To']
                ).execute()
                
                # Extract headers quickly
                headers = email.get('payload', {}).get('headers', [])
                subject = 'No Subject'
                from_email = 'Unknown'
                to_email = 'Unknown'
                date = None
                
                for header in headers:
                    if header['name'] == 'Subject':
                        subject = header['value'][:100]  # Limit length
                    elif header['name'] == 'From':
                        from_email = header['value'][:50]  # Limit length
                    elif header['name'] == 'To':
                        to_email = header['value'][:50]  # Limit length
                    elif header['name'] == 'Date':
                        date = header['value']
                
                # Extract sender email from "Name <email@example.com>" format
                import re
                email_match = re.search(r'<([^>]+)>', from_email)
                sender_email = email_match.group(1) if email_match else from_email
                
                formatted_emails.append({
                    'id': email_id,
                    'threadId': email.get('threadId'),
                    'subject': subject,
                    'from': from_email,
                    'sender_email': sender_email,
                    'to': to_email,
                    'snippet': email.get('snippet', '')[:150],  # Limit snippet length
                    'date': date,
                    'internalDate': email.get('internalDate'),
                    'category': email_data.get('category', 'primary'),
                    'read': not ('UNREAD' in email.get('labelIds', [])),
                    'has_attachment': any(
                        part.get('filename') 
                        for part in email.get('payload', {}).get('parts', []) 
                        if part.get('filename')
                    ) if 'payload' in email else False
                })
                
            except Exception as e:
                # If we can't get details, at least return the basic info
                print(f"⚠️ Error fetching email {email_data.get('id')}: {str(e)}")
                formatted_emails.append({
                    'id': email_data.get('id', 'unknown'),
                    'threadId': email_data.get('threadId'),
                    'subject': 'No Subject',
                    'from': 'Unknown',
                    'sender_email': '',
                    'to': 'Unknown',
                    'snippet': '',
                    'date': None,
                    'internalDate': email_data.get('internalDate'),
                    'category': email_data.get('category', 'primary'),
                    'read': True,
                    'has_attachment': False
                })
        
        print(f"✅ [app.py] /gmail/inbox - Returned {len(formatted_emails)} formatted emails")
        return {
            "emails": formatted_emails,
            "total": len(formatted_emails),
            "category": category or "all",
            "user_id": str(user_id)
        }
        
    except Exception as e:
        print(f"❌ [app.py] /gmail/inbox error: {str(e)}")
        import traceback
        traceback.print_exc()
        
        # Return empty array for better UX
        return {"emails": [], "total": 0, "category": category or "all", "error": str(e)}


# ============================
# Direct /gmail/email/{email_id} endpoint for frontend - UPDATED
# ============================

@app.get("/gmail/email/{email_id}", tags=["Email"])
async def get_email_detail(request: Request, email_id: str):
    """
    Get detailed email by ID with tone context
    """
    # Check if user is authenticated
    if not hasattr(request.state, 'user_id'):
        raise HTTPException(401, "Authentication required")
    
    user_id = request.state.user_id
    
    print(f"📧 [app.py] /gmail/email/{email_id} - User ID: {user_id}")
    
    try:
        user_obj = User.objects(id=ObjectId(str(user_id))).first()

        from reply_wise.services.gmail_service import get_email_by_id

        email = get_email_by_id(str(user_id), email_id)
        if not email:
            raise HTTPException(404, "Email not found")

        return {
            "id": email.get('id'),
            "threadId": email.get('threadId'),
            "subject": email.get('subject', 'No Subject'),
            "from": email.get('from') or email.get('from_header') or email.get('sender', 'Unknown'),
            "sender_email": email.get('sender_email', ''),
            "to": email.get('to', ''),
            "date": email.get('date'),
            "body": email.get('body', ''),
            "snippet": email.get('snippet', ''),
            "labels": email.get('labels', []),
            "internalDate": email.get('internalDate'),
            "has_attachments": email.get('has_attachment', False),
            "attachments": email.get('attachments', []),
            "user_tone_context": {
                "preferred_tone": user_obj.preferred_tone if user_obj else "professional",
                "communication_style": user_obj.communication_style if user_obj else "formal",
                "designation": user_obj.designation if user_obj else "other",
                "company": user_obj.company if user_obj else ""
            }
        }
        
    except Exception as e:
        print(f"❌ [app.py] /gmail/email/{email_id} error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(500, f"Error fetching email: {str(e)}")


# ============================
# Enhanced AI Reply Generation with Tone - UPDATED
# ============================

from pydantic import BaseModel
from typing import Optional

class EmailActionRequest(BaseModel):
    email_id: str
    reply_text: Optional[str] = None
    email_content: Optional[str] = None
    message: Optional[str] = None
    subject: Optional[str] = None
    reply_mode: Optional[str] = "professional"
    custom_instructions: Optional[str] = None

def normalize_reply_mode(reply_mode: Optional[str]) -> str:
    mode = (reply_mode or "professional").strip().lower()
    return mode if mode in {"professional", "friendly", "casual"} else "professional"

def strip_subject_and_signature(reply_text: str) -> str:
    import re

    if not reply_text:
        return ""

    cleaned = reply_text.strip()
    cleaned = re.sub(r"^\s*subject\s*:\s*.*(?:\r?\n)+", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"^\s*re\s*:\s*.*(?:\r?\n)+", "", cleaned, flags=re.IGNORECASE)

    signature_markers = [
        r"\n\s*best regards,?[\s\S]*$",
        r"\n\s*regards,?[\s\S]*$",
        r"\n\s*kind regards,?[\s\S]*$",
        r"\n\s*sincerely,?[\s\S]*$",
        r"\n\s*thanks,?[\s\S]*$",
        r"\n\s*thank you,?[\s\S]*$",
    ]

    for pattern in signature_markers:
        cleaned = re.sub(pattern, "", cleaned, flags=re.IGNORECASE)

    return cleaned.strip()

@app.post("/gmail/generate-reply", tags=["Email"])
async def generate_reply(request: Request, data: EmailActionRequest):
    """
    Generate AI reply for an email with user's tone preferences
    """
    if not hasattr(request.state, 'user_id'):
        raise HTTPException(401, "Authentication required")
    
    user_id = request.state.user_id
    
    print(f"?? [app.py] /gmail/generate-reply - Email ID: {data.email_id}")
    
    try:
        user_obj = User.objects(id=ObjectId(str(user_id))).first()
        if not user_obj:
            raise HTTPException(404, "User not found")

        subject = (data.subject or "").strip()
        email_content = (data.message or data.email_content or "").strip()
        from_email = "Unknown"

        if not email_content or not subject:
            from reply_wise.services.gmail_service import get_gmail_service_for_user
            service = get_gmail_service_for_user(str(user_id))
            email = service.users().messages().get(
                userId='me',
                id=data.email_id,
                format='full'
            ).execute()

            payload = email.get('payload', {})
            headers = payload.get('headers', [])
            if not subject:
                subject = next((h['value'] for h in headers if h['name'] == 'Subject'), 'No Subject')
            from_email = next((h['value'] for h in headers if h['name'] == 'From'), 'Unknown')

            if not email_content:
                email_content = email.get('snippet', '').strip()

        if not subject:
            subject = "No Subject"

        if not email_content:
            email_content = "No message content was available."

        reply_mode = normalize_reply_mode(data.reply_mode or user_obj.preferred_tone)
        custom_instructions = (data.custom_instructions or "").strip()

        prompt = f"""You are a professional email assistant.

Task:
Generate a reply to the given email.

Rules:

Do NOT generate subject line
Do NOT include signature
Do NOT add information not present in the email
Follow the selected tone strictly
Follow custom instructions strictly (highest priority)

Tone Definitions:

Professional -> formal, structured, no contractions
Friendly -> polite, warm, slightly conversational
Casual -> short, simple, relaxed, use contractions

If required information is missing:

Do NOT assume details
Keep response generic and safe

Extra behavior rules:
- Only respond to information explicitly present in the email.
- Do not invent technical details, timelines, deliverables, bugs, APIs, or status updates.
- Keep the reply practical, human-like, and concise.
- Prefer 2-4 short paragraphs or fewer when possible.
- For Professional mode, avoid contractions and keep the structure businesslike.
- For Friendly mode, sound warm and polite without becoming overly formal.
- For Casual mode, keep it short, simple, and relaxed, and use contractions naturally.

Email:
{email_content[:4000]}

Mode:
{reply_mode}

Custom Instructions:
{custom_instructions or "None"}

Generate only the email body."""

        generated_reply = None

        if getattr(gmail_enhanced, "client", None):
            response = gmail_enhanced.client.chat.complete(
                model=gmail_enhanced.MISTRAL_MODEL,
                messages=[
                    {
                        "role": "system",
                        "content": "You write thoughtful, concise email replies that are ready to send."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.4,
                max_tokens=500
            )
            generated_reply = strip_subject_and_signature(
                response.choices[0].message.content.strip()
            )

        if not generated_reply:
            fallback_map = {
                "professional": 'Thank you for your email. I have reviewed your message and will respond shortly.',
                "friendly": 'Thanks for your email. I have reviewed your message and will get back to you soon.',
                "casual": "Thanks for reaching out. I've seen your message and will reply soon."
            }
            generated_reply = fallback_map.get(reply_mode, fallback_map["professional"])

        signature = gmail_enhanced.get_user_signature(user_obj)
        generated_reply = f"{strip_subject_and_signature(generated_reply).rstrip()}{signature}"

        return {
            "status": "success",
            "generated_reply": generated_reply,
            "email_id": data.email_id,
            "tone_used": {
                "preferred_tone": reply_mode,
                "communication_style": user_obj.communication_style,
                "designation": user_obj.designation
            },
            "message": "Reply generated successfully"
        }
        
    except Exception as e:
        print(f"? [app.py] /gmail/generate-reply error: {str(e)}")
        reply_mode = normalize_reply_mode(data.reply_mode)
        fallback_map = {
            "professional": 'Thank you for your email. I have reviewed your message and will respond shortly.',
            "friendly": 'Thanks for your email. I have seen your message and will get back to you soon.',
            "casual": "Thanks for reaching out. I'll follow up shortly."
        }
        fallback_reply = fallback_map.get(reply_mode, fallback_map["professional"])

        try:
            fallback_user = User.objects(id=ObjectId(str(user_id))).first()
            if fallback_user:
                fallback_reply = f"{strip_subject_and_signature(fallback_reply).rstrip()}{gmail_enhanced.get_user_signature(fallback_user)}"
        except Exception:
            pass

        return {
            "status": "success",
            "generated_reply": fallback_reply,
            "email_id": data.email_id,
            "error": str(e),
            "message": "Fallback reply generated"
        }


@app.post("/gmail/send", tags=["Email"])
async def send_email(request: Request, data: EmailActionRequest):
    """
    Send email reply
    """
    if not hasattr(request.state, 'user_id'):
        raise HTTPException(401, "Authentication required")
    
    user_id = request.state.user_id
    
    print(f"✉️ [app.py] /gmail/send - Email ID: {data.email_id}")
    
    if not data.reply_text:
        raise HTTPException(400, "Reply text is required")
    
    try:
        from reply_wise.services.gmail_service import send_gmail, get_gmail_service_for_user
        
        # Get email details to know who to reply to
        service = get_gmail_service_for_user(str(user_id))
        email = service.users().messages().get(
            userId='me',
            id=data.email_id,
            format='metadata'
        ).execute()
        
        # Extract sender email
        headers = email.get('payload', {}).get('headers', [])
        from_email = next((h['value'] for h in headers if h['name'] == 'From'), '')
        
        # Extract email address from "Name <email@example.com>" format
        import re
        email_match = re.search(r'<([^>]+)>', from_email)
        if email_match:
            to_email = email_match.group(1)
        else:
            # Try to extract email from plain text
            email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', from_email)
            to_email = email_match.group(0) if email_match else from_email
        
        # Get subject
        subject = next((h['value'] for h in headers if h['name'] == 'Subject'), '')
        
        # Send the email
        sent = send_gmail(
            to_email=to_email,
            subject=f"Re: {subject}" if subject else "Reply",
            body=data.reply_text,
            user_id=str(user_id)
        )
        
        return {
            "status": "success",
            "message": "Email sent successfully",
            "message_id": sent.get('id'),
            "to": to_email,
            "email_id": data.email_id,
            "user_id": str(user_id)
        }
        
    except Exception as e:
        print(f"❌ [app.py] /gmail/send error: {str(e)}")
        raise HTTPException(500, f"Error sending email: {str(e)}")


@app.post("/gmail/save-draft", tags=["Email"])
async def save_draft(request: Request, data: EmailActionRequest):
    """
    Save email as draft
    """
    if not hasattr(request.state, 'user_id'):
        raise HTTPException(401, "Authentication required")
    
    user_id = request.state.user_id
    
    print(f"📝 [app.py] /gmail/save-draft - Email ID: {data.email_id}")
    
    if not data.reply_text:
        raise HTTPException(400, "Draft text is required")
    
    try:
        from reply_wise.services.gmail_service import create_gmail_draft, get_gmail_service_for_user
        
        # Get email details to know who to reply to
        service = get_gmail_service_for_user(str(user_id))
        email = service.users().messages().get(
            userId='me',
            id=data.email_id,
            format='metadata'
        ).execute()
        
        # Extract sender email
        headers = email.get('payload', {}).get('headers', [])
        from_email = next((h['value'] for h in headers if h['name'] == 'From'), '')
        
        # Extract email address from "Name <email@example.com>" format
        import re
        email_match = re.search(r'<([^>]+)>', from_email)
        if email_match:
            to_email = email_match.group(1)
        else:
            # Try to extract email from plain text
            email_match = re.search(r'[\w\.-]+@[\w\.-]+\.\w+', from_email)
            to_email = email_match.group(0) if email_match else from_email
        
        # Get subject
        subject = next((h['value'] for h in headers if h['name'] == 'Subject'), '')
        
        # Create draft
        draft = create_gmail_draft(
            to_email=to_email,
            subject=f"Re: {subject}" if subject else "Draft",
            body=data.reply_text,
            user_id=str(user_id)
        )
        
        return {
            "status": "success",
            "message": "Draft saved successfully",
            "draft_id": draft.get('id'),
            "to": to_email,
            "email_id": data.email_id,
            "user_id": str(user_id)
        }
        
    except Exception as e:
        print(f"❌ [app.py] /gmail/save-draft error: {str(e)}")
        raise HTTPException(500, f"Error saving draft: {str(e)}")


# ============================
# WebSocket (Live Inbox Updates)
# ============================

active_connections = []


@app.websocket("/ws/inbox")
async def inbox_websocket(ws: WebSocket):
    await ws.accept()
    active_connections.append(ws)

    try:
        while True:
            await ws.receive_text()
    except:
        active_connections.remove(ws)


async def notify_new_mail():
    for ws in active_connections:
        await ws.send_json({
            "type": "NEW_EMAIL"
        })


# ============================
# New: Get email categories
# ============================

@app.get("/gmail/categories", tags=["Email"])
async def get_email_categories(request: Request):
    """
    Get email counts by category
    """
    if not hasattr(request.state, 'user_id'):
        raise HTTPException(401, "Authentication required")
    
    user_id = request.state.user_id
    
    try:
        categories = ['primary', 'promotions', 'social', 'updates', 'forums']
        result = {}
        
        from reply_wise.services.gmail_service import get_user_emails
        
        for category in categories:
            emails = get_user_emails(str(user_id), max_results=50, category=category)
            result[category] = {
                "count": len(emails),
                "unread": sum(1 for e in emails if not e.get('read', False))
            }
        
        return {
            "success": True,
            "categories": result,
            "user_id": str(user_id)
        }
        
    except Exception as e:
        print(f"❌ Error getting categories: {str(e)}")
        return {
            "success": False,
            "error": str(e),
            "categories": {}
        }


# ============================
# Routers - UPDATED to include auth router and gmail_enhanced
# ============================

app.include_router(
    auth.router,
    tags=["Authentication"]
)

app.include_router(
    user.router,
    prefix="/auth",
    tags=["Auth (Legacy)"]
)

app.include_router(
    chat_bot.router,
    prefix="/chat-bot",
    tags=["ChatBot"]
)

app.include_router(
    chat_bot_files.router,
    prefix="/files",
    tags=["Files"]
)

app.include_router(
    email.router,
    prefix="/email",
    tags=["Email"]
)

app.include_router(
    email_action.router,
    prefix="/email",
    tags=["Email Actions"]
)

# IMPORTANT: Include the gmail_enhanced router - this is the key fix!
app.include_router(gmail_enhanced.router)

# Include compose router for AI email composer
app.include_router(compose.router)


# ============================
# Test Endpoints
# ============================

@app.get("/test/env")
async def test_environment():
    """Check environment variables - PUBLIC ENDPOINT"""
    import os
    return {
        "status": "ok",
        "google_client_id": os.getenv("GOOGLE_CLIENT_ID", "NOT SET"),
        "google_redirect_uri": os.getenv("GOOGLE_REDIRECT_URI", "NOT SET"),
        "frontend_url": os.getenv("FRONTEND_URL", "NOT SET"),
        "has_client_secret": bool(os.getenv("GOOGLE_CLIENT_SECRET")),
        "allowed_origins": os.getenv("ALLOWED_ORIGINS", "NOT SET"),
        "message": "Environment check - PUBLIC ENDPOINT"
    }


@app.get("/test/public")
async def test_public():
    """Another public test endpoint"""
    return {
        "status": "ok",
        "message": "This is a public endpoint",
        "timestamp": datetime.now().isoformat()
    }


@app.get("/test/protected")
async def test_protected(request: Request):
    """Protected test endpoint - requires JWT"""
    return {
        "status": "ok",
        "message": "This is a protected endpoint",
        "user_id": request.state.user_id if hasattr(request.state, 'user_id') else None,
        "timestamp": datetime.now().isoformat()
    }

@app.get("/gmail/test-quick", tags=["Email"])
async def test_quick_inbox(request: Request):
    """
    Quick test endpoint that returns immediately
    """
    return {
        "status": "success",
        "message": "API is working",
        "timestamp": datetime.now().isoformat(),
        "test_emails": [
            {"id": "test1", "subject": "Test Email 1", "from": "test@example.com", "category": "primary"},
            {"id": "test2", "subject": "Test Email 2", "from": "test@example.com", "category": "promotions"}
        ]
    }

# ============================
# Debug endpoint to see what frontend is sending
# ============================

@app.post("/gmail/debug-request")
async def debug_request(request: Request):
    """
    Debug endpoint to see what data frontend is sending
    """
    body = await request.body()
    print(f"🔍 DEBUG Request body: {body}")
    
    try:
        import json
        data = await request.json()
        print(f"🔍 DEBUG Parsed JSON: {data}")
    except:
        data = {}
    
    return {
        "received_body": body.decode('utf-8'),
        "parsed_json": data,
        "headers": dict(request.headers),
        "method": request.method,
        "url": str(request.url)
    }


# ============================
# Startup Event
# ============================

from reply_wise.models.oauth_state import OAuthState

@app.on_event("startup")
async def startup_event():
    """
    Run on application startup.
    """
    print("🚀 ReplyWise API starting up...")
    print(f"✅ Frontend URL: http://localhost:5173")
    print(f"✅ API URL: http://localhost:8000")
    print(f"✅ Swagger UI: http://localhost:8000/docs")
    print(f"✅ CORS Origins: {ALLOWED_ORIGINS}")
    print("✅ OPTIONS preflight handling: ENABLED")
    print("✅ Enhanced Auth: Signup with tone preferences enabled")
    
    # Ensure MongoDB indexes are created
    OAuthState.ensure_indexes()
    
    print("✅ ReplyWise API ready")


@app.on_event("shutdown")
async def shutdown_event():
    """
    Run on application shutdown.
    """
    print("🛑 ReplyWise API shutting down...")
