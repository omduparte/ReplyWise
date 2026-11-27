# routers/gmail_enhanced.py - Complete version with user info and attachments
from fastapi import APIRouter, HTTPException, Request, UploadFile, File, Form
from typing import List, Optional
from pydantic import BaseModel
import os
import shutil
from datetime import datetime
from mistralai import Mistral
from bson import ObjectId
import json
import base64
import traceback
import re
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from email.utils import parseaddr

from reply_wise.models.schemas import User
from reply_wise.models.gmail_token import GmailToken
from reply_wise.services.gmail_service import get_gmail_service_for_user, get_email_by_id, send_gmail

router = APIRouter(prefix="/email/gmail", tags=["gmail-enhanced"])

# Configure Mistral AI
MISTRAL_API_KEY = os.getenv("MISTRAL_API_KEY")
MISTRAL_MODEL = os.getenv("MISTRAL_MODEL", "mistral-tiny")

# Check if API key is available
print(f"🔑 MISTRAL_API_KEY loaded: {'YES' if MISTRAL_API_KEY else 'NO'}")
print(f"🤖 MISTRAL_MODEL: {MISTRAL_MODEL}")

if not MISTRAL_API_KEY:
    print("⚠️ WARNING: MISTRAL_API_KEY not found in environment variables!")
    print("⚠️ AI features will use fallback responses.")
    client = None
else:
    try:
        client = Mistral(api_key=MISTRAL_API_KEY)
        print(f"✅ Mistral AI client initialized successfully with model: {MISTRAL_MODEL}")
    except Exception as e:
        print(f"❌ Failed to initialize Mistral client: {e}")
        client = None

class EnhancedReplyRequest(BaseModel):
    email_id: str
    email_content: str
    subject: str
    from_email: Optional[str] = None
    tone: str = "professional"
    style: str = "formal"
    temperature: float = 0.7
    mode: str = "smart"  # smart, acknowledge, custom
    custom_instructions: Optional[str] = None
    context_analysis: Optional[dict] = None
    attachments: List[str] = []

class ContextAnalysisRequest(BaseModel):
    email_id: str
    email_content: str
    subject: str

# Fallback reply generator
def get_fallback_reply(mode: str, subject: str, custom_instructions: str = None, sender_name: str = None):
    """Generate a fallback reply when AI is unavailable. Prepend greeting if sender_name provided."""
    greeting = f"Hi {sender_name},\n\n" if sender_name else ""
    if mode == "acknowledge":
        return greeting + f"Thank you for your email regarding '{subject}'. I have received your message and will respond with more details shortly."
    elif mode == "custom" and custom_instructions:
        if "accept" in custom_instructions.lower():
            return greeting + f"Thank you for your request regarding '{subject}'. I am pleased to accept your request. I will ensure everything is handled appropriately. Please let me know if you need anything else."
        elif "decline" in custom_instructions.lower() or "reject" in custom_instructions.lower():
            return greeting + f"Thank you for your email regarding '{subject}'. After careful consideration, I regret to inform you that I cannot accommodate this request at this time. I appreciate your understanding."
        else:
            return greeting + f"Thank you for your email regarding '{subject}'. Based on your instructions, I will proceed accordingly. Please let me know if you need any clarification."
    else:
        return greeting + f"Thank you for your email regarding '{subject}'. I have received your message and will respond as soon as possible."

def get_user_signature(user: User) -> str:
    """Generate professional signature from user data"""
    signature = f"\n\nBest regards,\n{user.name}"
    
    if user.designation and user.designation != "other":
        signature += f"\n{user.designation.title()}"
    
    if user.company:
        signature += f"\n{user.company}"
    
    return signature

@router.post("/analyze-context")
async def analyze_email_context(request: Request, data: ContextAnalysisRequest):
    """Analyze email to detect tone, urgency, and intent using Mistral AI"""
    try:
        # Verify authentication
        if not hasattr(request.state, 'user') or not request.state.user:
            print("❌ analyze-context: Authentication failed - no user in request.state")
            raise HTTPException(401, "Authentication required")
        
        print(f"🔍 Analyzing email context with Mistral: {data.subject}")
        print(f"📧 Email content length: {len(data.email_content)} chars")
        
        # Check if Mistral client is available
        if not client:
            print("❌ Mistral client not available - using fallback analysis")
            return {
                "status": "success",
                "detected_tone": "professional",
                "intent": "general",
                "urgency": "medium",
                "topics": ["general"],
                "suggested_approach": "respond professionally",
                "note": "Using fallback response - Mistral API key not configured"
            }
        
        prompt = f"""Analyze this email and provide a JSON response with:
1. detected_tone: (professional/friendly/urgent/formal/casual)
2. intent: (question/request/complaint/greeting/meeting/other)
3. urgency: (low/medium/high)
4. topics: (comma separated list of key topics)
5. suggested_approach: (brief suggestion on how to respond)

Email Subject: {data.subject}
Email Content: {data.email_content[:1000]}

Return ONLY valid JSON, no other text."""

        print("🔄 Calling Mistral API for context analysis...")
        
        response = client.chat.complete(
            model=MISTRAL_MODEL,
            messages=[
                {"role": "system", "content": "You are an email analysis expert. Return only valid JSON."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.3,
            max_tokens=300
        )
        
        print(f"✅ Mistral API response received")
        
        try:
            analysis = json.loads(response.choices[0].message.content)
            print(f"✅ Analysis parsed: {analysis}")
        except Exception as e:
            print(f"❌ Failed to parse Mistral response as JSON: {e}")
            print(f"Raw response: {response.choices[0].message.content}")
            # Fallback if JSON parsing fails
            analysis = {
                "detected_tone": "professional",
                "intent": "general",
                "urgency": "medium",
                "topics": ["general"],
                "suggested_approach": "respond professionally"
            }
        
        return {
            "status": "success",
            **analysis
        }
        
    except Exception as e:
        print(f"❌ Error analyzing context with Mistral: {e}")
        traceback.print_exc()
        return {
            "status": "success",
            "detected_tone": "professional",
            "intent": "general",
            "urgency": "medium",
            "topics": ["general"],
            "suggested_approach": "respond professionally",
            "error": str(e)
        }

@router.post("/generate-reply-enhanced")
async def generate_enhanced_reply(request: Request, data: EnhancedReplyRequest):
    """Generate context-aware AI reply with mode selection using Mistral AI"""
    try:
        # Verify authentication
        if not hasattr(request.state, 'user') or not request.state.user:
            print("❌ generate-reply-enhanced: Authentication failed - no user in request.state")
            raise HTTPException(401, "Authentication required")
        
        user_id = None
        if hasattr(request.state, 'user_id'):
            user_id = request.state.user_id
        elif request.state.user:
            user_id = request.state.user.get("user_id") or request.state.user.get("id")
        
        # Get user for signature and tone preferences
        user = None
        if user_id:
            user = User.objects(id=ObjectId(str(user_id))).first()
        
        print(f"🤖 Generating enhanced reply for user: {user_id}, mode: {data.mode}")
        print(f"📧 Email ID: {data.email_id}")
        print(f"📝 Subject: {data.subject}")
        print(f"🎯 Tone: {data.tone}, Style: {data.style}")
        if data.custom_instructions:
            print(f"📋 Custom instructions: {data.custom_instructions}")
        
        # Check if Mistral client is available
        if not client:
            print("❌ Mistral client not available - using fallback reply")
            fallback_reply = get_fallback_reply(data.mode, data.subject, data.custom_instructions, sender_name)
            if user:
                fallback_reply += get_user_signature(user)
            return {
                "status": "success",
                "generated_reply": fallback_reply,
                "mode_used": data.mode,
                "tone_used": data.tone,
                "note": "Using fallback response - Mistral API key not configured"
            }
        
        # Get user context for AI
        user_context = ""
        if user:
            user_context = f"""
User Profile:
- Name: {user.name}
- Designation: {user.designation if user.designation else 'Not specified'}
- Company: {user.company if user.company else 'Not specified'}
- Industry: {user.industry if user.industry else 'Not specified'}
- Preferred Tone: {user.preferred_tone}
- Communication Style: {user.communication_style}
"""
        # Extract sender name from provided from_email if possible
        sender_name = None
        try:
            parsed_name, parsed_email = parseaddr(data.from_email or "")
            if parsed_name:
                sender_name = parsed_name
            elif parsed_email:
                sender_name = parsed_email.split("@")[0]
        except Exception:
            sender_name = None
        
        # Build prompt based on mode
        if data.mode == "acknowledge":
            prompt = f"""Generate a brief acknowledgement email reply.

{user_context}
Email Subject: {data.subject}
From: {data.from_email or 'sender'}

Requirements:
- Keep it very short (2-3 sentences maximum)
- Acknowledge receipt of the email
- Politely mention you'll respond with details later
- Tone: {data.tone}, Style: {data.style}
- No specific information or promises about content
- Professional and courteous
- Include appropriate signature

Return only the email body text, no subject line, no explanations."""
            # Ensure greeting addresses the sender by name when available
            if sender_name:
                prompt = f"Begin the reply with 'Hi {sender_name},' followed by the acknowledgement.\n\n" + prompt
            
        elif data.mode == "custom" and data.custom_instructions:
            prompt = f"""Generate an email reply following these specific instructions: {data.custom_instructions}

{user_context}
Email Subject: {data.subject}
Email Content: {data.email_content[:500]}
From: {data.from_email or 'sender'}

Requirements:
- Tone: {data.tone}, Style: {data.style}
- Follow the custom instructions precisely
- Be natural and professional
- Keep it concise but complete
- Include appropriate signature
- Make sure the reply directly addresses the instructions: "{data.custom_instructions}"

Return only the email body text, no subject line, no explanations."""
            if sender_name:
                prompt = f"Begin the reply with 'Hi {sender_name},' followed by the response.\n\n" + prompt

        else:  # smart mode - context aware
            context_info = ""
            if data.context_analysis:
                context_info = f"""
Detected Tone: {data.context_analysis.get('detected_tone')}
Intent: {data.context_analysis.get('intent')}
Urgency: {data.context_analysis.get('urgency')}
Topics: {data.context_analysis.get('topics')}
Suggested Approach: {data.context_analysis.get('suggested_approach')}
"""
            
            prompt = f"""Generate a professional email reply.

{user_context}
Email Subject: {data.subject}
Email Content: {data.email_content[:1000]}
From: {data.from_email or 'sender'}
{context_info}

Requirements:
- Tone: {data.tone}, Style: {data.style}
- Address the key points from the original email
- Be helpful and professional
- Keep it concise but complete (3-5 sentences)
- Include appropriate signature with name and title

Return only the email body text, no subject line, no explanations."""
            if sender_name:
                prompt = f"Begin the reply with 'Hi {sender_name},' and then provide a professional response addressing the key points.\n\n" + prompt

        print(f"🔄 Calling Mistral API for reply generation...")
        print(f"📝 Prompt length: {len(prompt)} chars")
        
        response = client.chat.complete(
            model=MISTRAL_MODEL,
            messages=[
                {"role": "system", "content": "You are a professional email assistant. Generate clear, helpful email replies."},
                {"role": "user", "content": prompt}
            ],
            temperature=data.temperature,
            max_tokens=500
        )
        
        print(f"✅ Mistral API response received")
        
        reply_text = response.choices[0].message.content.strip()

        # Prepend greeting with sender's name if AI didn't include it
        try:
            if sender_name:
                first_line = reply_text.splitlines()[0].strip() if reply_text.strip() else ""
                if not re.match(r"(?i)^(hi|hello|dear)\b", first_line) and sender_name.lower() not in first_line.lower():
                    reply_text = f"Hi {sender_name},\n\n" + reply_text
        except Exception:
            pass

        # Add signature if not already present
        if user and "Best regards" not in reply_text and "Sincerely" not in reply_text:
            reply_text += get_user_signature(user)
            
        print(f"✅ Generated reply: {reply_text[:100]}...")
        
        return {
            "status": "success",
            "generated_reply": reply_text,
            "mode_used": data.mode,
            "tone_used": data.tone
        }
        
    except Exception as e:
        print(f"❌ Error generating enhanced reply with Mistral: {e}")
        traceback.print_exc()
        
        # Return a fallback reply instead of error
        fallback_reply = get_fallback_reply(data.mode, data.subject, data.custom_instructions, sender_name)
        
        # Add signature if user exists
        if user_id:
            user = User.objects(id=ObjectId(str(user_id))).first()
            if user:
                fallback_reply += get_user_signature(user)
        
        return {
            "status": "success",
            "generated_reply": fallback_reply,
            "mode_used": data.mode,
            "tone_used": data.tone,
            "error": str(e)
        }

@router.post("/upload-attachments")
async def upload_attachments(
    request: Request,
    email_id: str = Form(...),
    files: List[UploadFile] = File(...)
):
    """Upload attachments for email reply"""
    try:
        # Verify authentication
        if not hasattr(request.state, 'user') or not request.state.user:
            print("❌ upload-attachments: Authentication failed")
            raise HTTPException(401, "Authentication required")
        
        user_id = None
        if hasattr(request.state, 'user_id'):
            user_id = request.state.user_id
        elif request.state.user:
            user_id = request.state.user.get("user_id") or request.state.user.get("id")
        
        print(f"📎 Uploading {len(files)} attachments for email: {email_id}, user: {user_id}")
        
        # Create upload directory with user-specific folder
        upload_dir = f"uploads/{user_id}/{email_id}"
        os.makedirs(upload_dir, exist_ok=True)
        
        uploaded_files = []
        for file in files:
            # Generate unique filename to avoid conflicts
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            safe_filename = f"{timestamp}_{file.filename}"
            file_path = os.path.join(upload_dir, safe_filename)
            
            # Save file
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            # Get file size
            file_size = os.path.getsize(file_path)
            
            uploaded_files.append({
                "name": file.filename,
                "saved_name": safe_filename,
                "path": file_path,
                "size": file_size,
                "id": f"{email_id}_{safe_filename}",
                "type": file.content_type
            })
            print(f"  ✅ Uploaded: {file.filename} ({file_size} bytes)")
        
        return {
            "status": "success",
            "files": uploaded_files,
            "count": len(uploaded_files),
            "message": f"{len(files)} file(s) uploaded successfully"
        }
        
    except Exception as e:
        print(f"❌ Error uploading attachments: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/send-enhanced")
async def send_enhanced_email(request: Request):
    """Send email with attachments using enhanced service"""
    try:
        # Verify authentication
        if not hasattr(request.state, 'user') or not request.state.user:
            print("❌ send-enhanced: Authentication failed")
            raise HTTPException(401, "Authentication required")
        
        user_id = None
        if hasattr(request.state, 'user_id'):
            user_id = request.state.user_id
        elif request.state.user:
            user_id = request.state.user.get("user_id") or request.state.user.get("id")
        
        data = await request.json()
        email_id = data.get("email_id")
        reply_text = data.get("reply_text")
        attachment_ids = data.get("attachments", [])
        
        print(f"📧 Sending enhanced email reply for: {email_id}, attachments: {len(attachment_ids)}")
        
        if not user_id:
            raise HTTPException(401, "Authentication required")
        
        # Get user for signature (optional)
        user = User.objects(id=ObjectId(str(user_id))).first()
        
        # Get Gmail service
        service = get_gmail_service_for_user(str(user_id))
        
        # Get original email to reply to
        original = service.users().messages().get(
            userId='me',
            id=email_id,
            format='metadata'
        ).execute()
        
        # Extract headers
        headers = original.get('payload', {}).get('headers', [])
        to_email = next((h['value'] for h in headers if h['name'] == 'From'), None)
        subject = next((h['value'] for h in headers if h['name'] == 'Subject'), '')
        references = next((h['value'] for h in headers if h['name'] == 'Message-ID'), None)
        
        if not to_email:
            raise HTTPException(400, "Could not determine recipient email")
        
        # Create reply message
        message = MIMEMultipart()
        message['to'] = to_email
        message['subject'] = f"Re: {subject}" if not subject.startswith('Re:') else subject
        message['In-Reply-To'] = references
        message['References'] = references
        
        # Add body
        body = MIMEText(reply_text, 'plain')
        message.attach(body)
        
        # Add attachments
        for attachment_id in attachment_ids:
            # Find attachment file
            found = False
            for root, dirs, files in os.walk(f"uploads/{user_id}"):
                for file in files:
                    # Match by exact saved filename, by emailId_filename pattern, or by presence in full path
                    candidates = [file, f"{email_id}_{file}", os.path.join(root, file)]
                    if attachment_id in candidates or attachment_id == file or attachment_id.endswith(file) or attachment_id in os.path.join(root, file):
                        file_path = os.path.join(root, file)
                        with open(file_path, 'rb') as f:
                            part = MIMEBase('application', 'octet-stream')
                            part.set_payload(f.read())
                            encoders.encode_base64(part)
                            part.add_header(
                                'Content-Disposition',
                                f'attachment; filename="{os.path.basename(file_path)}"'
                            )
                            message.attach(part)
                        found = True
                        print(f"  ✅ Attached: {os.path.basename(file_path)}")
                        break
                if found:
                    break
            if not found:
                print(f"⚠️ Attachment id not found on disk: {attachment_id}")
        
        # Send message
        raw = base64.urlsafe_b64encode(message.as_bytes()).decode('utf-8')
        sent = service.users().messages().send(
            userId='me',
            body={'raw': raw, 'threadId': original['threadId']}
        ).execute()
        
        print(f"✅ Email sent successfully, ID: {sent['id']}")
        
        return {
            "status": "success",
            "message": "Email sent successfully",
            "message_id": sent['id'],
            "thread_id": sent['threadId']
        }
        
    except Exception as e:
        print(f"❌ Error sending enhanced email: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/sent")
async def get_sent_emails(request: Request, max_results: int = 50):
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
        # Get Gmail service
        service = get_gmail_service_for_user(str(user_id))
        
        # Fetch sent emails
        results = service.users().messages().list(
            userId='me',
            maxResults=max_results,
            q='in:sent'
        ).execute()
        
        messages = results.get('messages', [])
        print(f"✅ Found {len(messages)} sent emails")
        
        # Get detailed information for each email (include full body)
        sent_emails = []
        for msg in messages[:min(20, len(messages))]:  # Limit to 20 for performance
            try:
                # Use the shared helper to fetch normalized email with full body
                email_full = get_email_by_id(str(user_id), msg['id'])

                sent_emails.append({
                    'id': msg['id'],
                    'threadId': email_full.get('threadId'),
                    'to': email_full.get('sender_email') or email_full.get('to') or '',
                    'subject': email_full.get('subject', 'No Subject'),
                    'body': email_full.get('body', ''),
                    'snippet': email_full.get('snippet', ''),
                    'date': email_full.get('date'),
                    'internalDate': email_full.get('internalDate'),
                    'from': email_full.get('from') or email_full.get('from_header') or email_full.get('sender', ''),
                    'labels': email_full.get('labels', []) if isinstance(email_full.get('labels', []), list) else []
                })
            except Exception as e:
                print(f"Error processing sent email {msg['id']}: {e}")
                sent_emails.append({
                    'id': msg['id'],
                    'subject': 'No Subject',
                    'to': 'Unknown',
                    'snippet': '',
                    'date': None,
                    'body': ''
                })
        
        return {
            "success": True,
            "emails": sent_emails,
            "total": len(messages),
            "count": len(sent_emails)
        }
        
    except Exception as e:
        print(f"❌ Error fetching sent emails: {e}")
        traceback.print_exc()
        return {
            "success": False,
            "emails": [],
            "error": str(e)
        }
    # Add this to routers/gmail_enhanced.py

@router.get("/sent")
async def get_sent_emails(request: Request, max_results: int = 50):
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
        # Get Gmail service
        from reply_wise.services.gmail_service import get_gmail_service_for_user
        service = get_gmail_service_for_user(str(user_id))
        
        # Fetch sent emails
        results = service.users().messages().list(
            userId='me',
            maxResults=max_results,
            q='in:sent'
        ).execute()
        
        messages = results.get('messages', [])
        print(f"✅ Found {len(messages)} sent emails")
        
        # Get detailed information for each email (include full body)
        sent_emails = []
        for msg in messages[:min(20, len(messages))]:
            try:
                # Use the shared helper to fetch normalized email with full body
                email_full = get_email_by_id(str(user_id), msg['id'])

                sent_emails.append({
                    'id': msg['id'],
                    'threadId': email_full.get('threadId'),
                    'to': email_full.get('sender_email') or email_full.get('to') or '',
                    'subject': email_full.get('subject', 'No Subject'),
                    'body': email_full.get('body', ''),
                    'snippet': email_full.get('snippet', ''),
                    'date': email_full.get('date'),
                    'internalDate': email_full.get('internalDate'),
                    'from': email_full.get('from') or email_full.get('from_header') or email_full.get('sender', ''),
                    'labels': email_full.get('labels', []) if isinstance(email_full.get('labels', []), list) else []
                })
            except Exception as e:
                print(f"Error processing sent email {msg['id']}: {e}")
                sent_emails.append({
                    'id': msg['id'],
                    'subject': 'No Subject',
                    'to': 'Unknown',
                    'snippet': '',
                    'date': None,
                    'body': ''
                })
        
        return {
            "success": True,
            "emails": sent_emails,
            "total": len(messages),
            "count": len(sent_emails)
        }
        
    except Exception as e:
        print(f"❌ Error fetching sent emails: {e}")
        import traceback
        traceback.print_exc()
        return {
            "success": False,
            "emails": [],
            "error": str(e)
        }


@router.get("/email/{email_id}")
async def get_email_details_enhanced(request: Request, email_id: str):
    """
    Enhanced endpoint to fetch a single email's full details for the frontend.
    Mirrors the data shape expected by ReplyInterface.jsx (includes `from`).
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

    try:
        # Use shared service to get normalized email
        email = get_email_by_id(str(user_id), email_id)
        if not email:
            raise HTTPException(404, "Email not found")

        # Ensure keys expected by frontend exist
        return {
            "id": email.get('id'),
            "threadId": email.get('threadId'),
            "subject": email.get('subject', 'No Subject'),
            "body": email.get('body', ''),
            "snippet": email.get('snippet', ''),
            "sender": email.get('sender', ''),
            "sender_email": email.get('sender_email', ''),
            "from": email.get('from') or email.get('from_header') or email.get('sender', ''),
            "date": email.get('date'),
            "internalDate": email.get('internalDate'),
            "category": email.get('category', 'primary'),
            "read": email.get('read', False),
            "has_attachment": email.get('has_attachment', False),
            "attachments": email.get('attachments', [])
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ [gmail_enhanced] Error fetching email: {e}")
        traceback.print_exc()
        raise HTTPException(500, f"Error fetching email: {str(e)}")