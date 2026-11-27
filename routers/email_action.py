from fastapi import APIRouter, Depends, HTTPException, Body, Request, BackgroundTasks
from reply_wise.utils.helper import get_current_token
from reply_wise.services.gmail_service import create_gmail_draft, get_user_emails, get_email_by_id
from reply_wise.services.email_service import generate_email_reply
from reply_wise.services.gmail_sender import send_email
from reply_wise.database.email_repo import (
    get_email_by_gmail_id,
    save_email,
    mark_as_sent,
    delete_after_send
)
from reply_wise.models.email import EmailRequest
from reply_wise.models.gmail_token import GmailToken
from reply_wise.models.schemas import User
from bson import ObjectId
import json
from typing import Dict, List

router = APIRouter()

# =====================================================
# NEW: Helper function to get user with tone preferences
# =====================================================
def get_user_with_tone(user_id: str):
    """Get user with tone preferences for AI generation"""
    try:
        user = User.objects(id=ObjectId(user_id)).first()
        if not user:
            return None
        return user
    except Exception as e:
        print(f"❌ Error getting user: {str(e)}")
        return None


# =====================================================
# GMAIL STATUS ENDPOINT
# =====================================================
@router.get("/status")
def gmail_connection_status(request: Request):
    """
    Check if user has Gmail connected.
    """
    if not hasattr(request.state, 'user') or not request.state.user:
        raise HTTPException(401, "Authentication required")
    
    # Get user_id from request.state
    user_id = request.state.user_id
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    print(f"🔍 [email_action.py] /gmail/status - User ID: {user_id}")
    
    if not user_id:
        return {
            "connected": False,
            "message": "No user ID found in JWT token"
        }
    
    try:
        # Get user info for response
        user = User.objects(id=ObjectId(str(user_id))).first()
        token = GmailToken.objects(user=ObjectId(str(user_id))).first()
        
        return {
            "connected": token is not None,
            "user_id": str(user_id),
            "user_email": user.email if user else None,
            "user_name": user.name if user else None,
            "designation": user.designation if user else None,
            "company": user.company if user else None,
            "preferred_tone": user.preferred_tone if user else None,
            "communication_style": user.communication_style if user else None,
            "expires_at": token.expiry.isoformat() if token else None,
        }
    except Exception as e:
        print(f"❌ [email_action.py] /gmail/status error: {str(e)}")
        return {
            "connected": False,
            "error": str(e)
        }


# =====================================================
# GET INBOX EMAILS WITH CATEGORIES
# =====================================================
@router.get("/inbox")
async def get_gmail_inbox(request: Request, max_results: int = 50, category: str = None):
    """
    Fetch inbox emails with category filtering.
    category: 'primary', 'promotions', 'social', 'updates', 'forums'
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
    
    print(f"📧 [email_action.py] Fetching inbox for user: {user_id}, category: {category}")
    
    try:
        # Get emails with category filter
        emails = get_user_emails(user_id, max_results, category)
        
        # Format emails for frontend
        formatted_emails = []
        for email in emails:
            formatted_emails.append({
                'id': email['id'],
                'threadId': email.get('threadId'),
                'subject': email.get('subject', 'No Subject'),
                'snippet': email.get('snippet', ''),
                'sender': email.get('sender', ''),
                'date': email.get('internalDate'),
                'category': email.get('category', 'primary'),
                'read': email.get('read', False),
                'has_attachment': email.get('has_attachment', False)
            })
        
        return {
            "emails": formatted_emails,
            "total": len(formatted_emails),
            "category": category or "all"
        }
        
    except Exception as e:
        print(f"❌ [email_action.py] Error fetching inbox: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(500, f"Error fetching inbox: {str(e)}")


# =====================================================
# GET SPECIFIC EMAIL DETAILS
# =====================================================
@router.get("/email/{email_id}")
async def get_email_details(request: Request, email_id: str):
    """
    Get full details of a specific email.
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
        email = get_email_by_id(user_id, email_id)
        if not email:
            raise HTTPException(404, "Email not found")
        
        return {
            "id": email['id'],
            "threadId": email.get('threadId'),
            "subject": email.get('subject', 'No Subject'),
            "body": email.get('body', ''),
            "snippet": email.get('snippet', ''),
            "sender": email.get('sender', ''),
            "sender_email": email.get('sender_email', ''),
            "from": email.get('from') or email.get('from_header') or email.get('sender', ''),
            "date": email.get('date'),
            "category": email.get('category', 'primary'),
            "read": email.get('read', False),
            "has_attachment": email.get('has_attachment', False),
            "attachments": email.get('attachments', [])
        }
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"❌ [email_action.py] Error fetching email: {str(e)}")
        raise HTTPException(500, f"Error fetching email: {str(e)}")


# =====================================================
# GENERATE AI REPLY WITH USER TONE PREFERENCES
# =====================================================
@router.post(
    "/{gmail_id}/generate-reply",
    dependencies=[Depends(get_current_token)]
)
def generate_reply_for_email(
    request: Request,
    gmail_id: str,
    background_tasks: BackgroundTasks = None
):
    """
    Generate AI reply using user's tone preferences.
    """
    # Get user info for tone preferences
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        raise HTTPException(400, "Invalid user ID")
    
    # Get user with tone preferences
    user = get_user_with_tone(user_id)
    if not user:
        raise HTTPException(404, "User not found")
    
    # Get email details
    email = get_email_by_id(user_id, gmail_id)
    if not email:
        # Try getting from database cache
        email_data = get_email_by_gmail_id(gmail_id)
        if not email_data:
            raise HTTPException(404, "Email not found")
        email = {
            "sender": email_data.get("sender"),
            "subject": email_data.get("subject"),
            "body": email_data.get("body"),
            "category": email_data.get("category", "primary")
        }
    
    # Create email request with user tone context
    email_data = EmailRequest(
        agent_id="user-agent",
        sender=email.get("sender") or email.get("sender_email", ""),
        subject=email.get("subject", "No Subject"),
        body=email.get("body", "")
    )
    
    # Generate AI reply with user's tone preferences
    tone_context = f"""
    User Tone Preferences:
    - Communication Style: {user.communication_style}
    - Preferred Tone: {user.preferred_tone}
    - Designation: {user.designation}
    - Company: {user.company}
    
    Please generate a reply that matches these preferences.
    """
    
    # Modify the prompt to include tone context
    # Assuming generate_email_reply accepts additional context
    ai_response = generate_email_reply(email_data, tone_context=tone_context)
    generated_reply = ai_response.get("generated_reply", "")
    
    # Save to database
    if background_tasks:
        background_tasks.add_task(
            save_email,
            sender=email.get("sender") or email.get("sender_email", ""),
            subject=email.get("subject", "No Subject"),
            body=email.get("body", ""),
            gmail_id=gmail_id,
            category=email.get("category", "primary"),
            generated_reply=generated_reply,
            user_id=user_id
        )
    else:
        save_email(
            sender=email.get("sender") or email.get("sender_email", ""),
            subject=email.get("subject", "No Subject"),
            body=email.get("body", ""),
            gmail_id=gmail_id,
            category=email.get("category", "primary"),
            generated_reply=generated_reply,
            user_id=user_id
        )
    
    return {
        "success": True,
        "gmail_id": gmail_id,
        "generated_reply": generated_reply,
        "tone_used": {
            "communication_style": user.communication_style,
            "preferred_tone": user.preferred_tone,
            "designation": user.designation
        }
    }


# =====================================================
# SAVE EDITED REPLY AS GMAIL DRAFT
# =====================================================
@router.post(
    "/{gmail_id}/save-draft",
    dependencies=[Depends(get_current_token)]
)
def save_draft(
    request: Request,
    gmail_id: str,
    edited_reply: str = Body(..., embed=True),
    subject: str = Body(None, embed=True)
):
    """
    Save edited reply as Gmail draft.
    """
    # Get user_id
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        raise HTTPException(400, "Invalid user ID")
    
    # Get email to reply to
    email = get_email_by_id(user_id, gmail_id)
    if not email:
        email_data = get_email_by_gmail_id(gmail_id)
        if not email_data:
            raise HTTPException(404, "Email not found")
        email = email_data
    
    # Use custom subject or default
    reply_subject = subject if subject else f"Re: {email.get('subject', 'No Subject')}"
    
    # Create draft in Gmail
    draft = create_gmail_draft(
        user_id=user_id,
        to_email=email.get("sender") or email.get("sender_email", ""),
        subject=reply_subject,
        body=edited_reply,
        thread_id=email.get("threadId")
    )
    
    return {
        "success": True,
        "message": "Draft saved successfully",
        "draft_id": draft.get("id"),
        "subject": reply_subject
    }


# =====================================================
# SEND EMAIL DIRECTLY
# =====================================================
@router.post(
    "/{gmail_id}/send",
    dependencies=[Depends(get_current_token)]
)
def send_direct_email(
    request: Request,
    gmail_id: str,
    edited_reply: str = Body(..., embed=True),
    subject: str = Body(None, embed=True)
):
    """
    Send email directly using Gmail API.
    """
    # Get user_id
    user_id = None
    if hasattr(request.state, 'user_id'):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")
    
    if not user_id:
        raise HTTPException(400, "Invalid user ID")
    
    # Get email to reply to
    email = get_email_by_id(user_id, gmail_id)
    if not email:
        email_data = get_email_by_gmail_id(gmail_id)
        if not email_data:
            raise HTTPException(404, "Email not found")
        email = email_data
    
    # Use custom subject or default
    reply_subject = subject if subject else f"Re: {email.get('subject', 'No Subject')}"
    
    # Send email
    send_email(
        user_id=user_id,
        to_email=email.get("sender") or email.get("sender_email", ""),
        subject=reply_subject,
        body=edited_reply,
        thread_id=email.get("threadId")
    )
    
    # Update DB status
    mark_as_sent(gmail_id)
    
    return {
        "success": True,
        "message": "Email sent successfully",
        "to": email.get("sender") or email.get("sender_email", ""),
        "subject": reply_subject
    }


# =====================================================
# GET EMAIL CATEGORIES (NEW)
# =====================================================
@router.get("/categories")
async def get_email_categories(request: Request):
    """
    Get available email categories and counts.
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
        categories = ['primary', 'promotions', 'social', 'updates', 'forums']
        result = {}
        
        for category in categories:
            emails = get_user_emails(user_id, max_results=20, category=category)
            result[category] = {
                "count": len(emails),
                "unread": sum(1 for e in emails if not e.get('read', False))
            }
        
        return {
            "success": True,
            "categories": result,
            "user_id": user_id
        }
        
    except Exception as e:
        print(f"❌ Error getting categories: {str(e)}")
        return {
            "success": False,
            "error": str(e),
            "categories": {}
        }


# =====================================================
# UPDATE USER TONE PREFERENCES (NEW)
# =====================================================
@router.post("/update-tone")
async def update_tone_preferences(
    request: Request,
    communication_style: str = Body(None),
    preferred_tone: str = Body(None),
    designation: str = Body(None),
    company: str = Body(None),
    industry: str = Body(None)
):
    """
    Update user's tone preferences.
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
        user = User.objects(id=ObjectId(user_id)).first()
        if not user:
            raise HTTPException(404, "User not found")
        
        # Update fields if provided
        updates = {}
        if communication_style:
            user.communication_style = communication_style
            updates["communication_style"] = communication_style
        if preferred_tone:
            user.preferred_tone = preferred_tone
            updates["preferred_tone"] = preferred_tone
        if designation:
            user.designation = designation
            updates["designation"] = designation
        if company:
            user.company = company
            updates["company"] = company
        if industry:
            user.industry = industry
            updates["industry"] = industry
        
        user.save()
        
        return {
            "success": True,
            "message": "Tone preferences updated successfully",
            "updates": updates,
            "user": user.to_dict()
        }
        
    except Exception as e:
        print(f"❌ Error updating tone preferences: {str(e)}")
        raise HTTPException(500, f"Error updating preferences: {str(e)}")