import base64
from email.utils import parseaddr
from datetime import datetime
from email.message import EmailMessage
from fastapi import HTTPException
from google.oauth2.credentials import Credentials
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from bson import ObjectId

from reply_wise.models.gmail_token import GmailToken
from reply_wise.services.gmail_auth import CLIENT_ID, CLIENT_SECRET, SCOPES


def refresh_token_if_needed(token_doc: GmailToken):
    """
    Auto-refresh expired Gmail tokens.
    
    Args:
        token_doc: GmailToken document from database
        
    Returns:
        Updated token_doc with fresh tokens
    """
    # Handle timezone properly
    if token_doc.expiry.tzinfo is not None:
        expiry_with_buffer = token_doc.expiry.replace(tzinfo=None)
    else:
        expiry_with_buffer = token_doc.expiry
    
    if datetime.utcnow() >= expiry_with_buffer:
        try:
            creds = Credentials(
                token=token_doc.access_token,
                refresh_token=token_doc.refresh_token,
                token_uri="https://oauth2.googleapis.com/token",
                client_id=CLIENT_ID,
                client_secret=CLIENT_SECRET,
                scopes=SCOPES
            )
            
            # Refresh the token
            creds.refresh(Request())
            
            # Update stored token
            token_doc.access_token = creds.token
            token_doc.expiry = creds.expiry.replace(tzinfo=None) if creds.expiry.tzinfo else creds.expiry
            token_doc.save()
            
            print(f"✅ Token refreshed for user {token_doc.user.id}")
            
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to refresh Gmail token: {str(e)}")
    
    return token_doc


def create_credentials_from_token(token_doc: GmailToken):
    """
    Create Google Credentials object from stored token.
    
    Args:
        token_doc: GmailToken document
        
    Returns:
        google.oauth2.credentials.Credentials
    """
    return Credentials(
        token=token_doc.access_token,
        refresh_token=token_doc.refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=CLIENT_ID,
        client_secret=CLIENT_SECRET,
        scopes=SCOPES
    )


def get_gmail_service_for_user(user_id: str):
    """
    Get authenticated Gmail service for a specific user.
    
    Args:
        user_id: User's MongoDB ID
        
    Returns:
        googleapiclient.discovery.Resource: Gmail API service
    """
    # Validate ObjectId
    if not ObjectId.is_valid(str(user_id)):
        raise HTTPException(status_code=400, detail="Invalid user ID format")
    
    # Get stored tokens
    token_doc = GmailToken.objects(user=ObjectId(str(user_id))).first()
    if not token_doc:
        # Try to find by string ID
        token_doc = GmailToken.objects(user=user_id).first()
    
    if not token_doc:
        raise HTTPException(status_code=400, detail="Gmail not connected for this user")
    
    # Refresh token if expired
    token_doc = refresh_token_if_needed(token_doc)
    
    # Build Gmail service with refreshed token
    creds = create_credentials_from_token(token_doc)
    
    return build("gmail", "v1", credentials=creds)


def get_user_emails(user_id: str, max_results: int = 10):
    """
    Fetch recent emails for authenticated user.
    
    Args:
        user_id: User's MongoDB ID
        max_results: Number of emails to fetch (default 10)
        
    Returns:
        list: Email messages
    """
    service = get_gmail_service_for_user(user_id)
    
    # Fetch emails
    try:
        results = service.users().messages().list(
            userId='me',
            maxResults=max_results,
            labelIds=['INBOX']
        ).execute()
        
        messages = results.get('messages', [])
        return messages
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch emails: {str(e)}")


def get_email_by_id(user_id: str, email_id: str):
    """
    Fetch a specific email by ID.
    
    Args:
        user_id: User's MongoDB ID
        email_id: Gmail message ID
        
    Returns:
        dict: Email message with full details
    """
    service = get_gmail_service_for_user(user_id)
    
    try:
        # Get email details (full format)
        message = service.users().messages().get(
            userId='me',
            id=email_id,
            format='full'  # Get full message including headers and body
        ).execute()

        # Helper: safely decode base64 urlsafe data with padding
        def _b64_decode(data: str) -> str:
            if not data:
                return ""
            # Add padding if necessary
            rem = len(data) % 4
            if rem > 0:
                data += "=" * (4 - rem)
            try:
                return base64.urlsafe_b64decode(data).decode('utf-8', errors='replace')
            except Exception:
                try:
                    return base64.b64decode(data).decode('utf-8', errors='replace')
                except Exception:
                    return ""

        # Extract headers into a dict
        headers = {}
        for h in message.get('payload', {}).get('headers', []):
            headers[h.get('name')] = h.get('value')

        # Recursively walk payload parts to extract plain text body and attachments
        body_text = ""
        attachments = []

        def _walk_parts(part):
            nonlocal body_text, attachments
            mime_type = part.get('mimeType', '')
            filename = part.get('filename', '')
            part_body = part.get('body', {})

            # If this part is an attachment
            if filename:
                attachments.append({
                    'filename': filename,
                    'mimeType': mime_type,
                    'size': part_body.get('size'),
                    'attachmentId': part_body.get('attachmentId')
                })

            # If this part is text/plain or text/html, prefer text/plain
            if mime_type == 'text/plain' and part_body.get('data'):
                decoded = _b64_decode(part_body.get('data'))
                if decoded:
                    body_text += decoded
                    return

            if mime_type == 'text/html' and part_body.get('data') and not body_text:
                # fallback to html only if no plain text found
                decoded = _b64_decode(part_body.get('data'))
                if decoded:
                    body_text += decoded

            # Recurse into sub-parts
            for sub in part.get('parts', []) or []:
                _walk_parts(sub)

        payload = message.get('payload', {})
        # If payload has direct body
        if payload.get('body', {}).get('data') and payload.get('mimeType', '').startswith('text'):
            body_text += _b64_decode(payload.get('body', {}).get('data'))
        # Walk parts
        for p in payload.get('parts', []) or []:
            _walk_parts(p)

        # If still empty, use snippet
        if not body_text:
            body_text = message.get('snippet', '')

        # Parse the From header into name and email
        from_header = headers.get('From', '') or ''
        parsed_name, parsed_email = parseaddr(from_header)

        # Build a friendly `from` string the frontend can display
        local_part = parsed_email.split("@")[0] if parsed_email else ""
        if parsed_name:
            from_display = f"{parsed_name} <{parsed_email}>" if parsed_email else parsed_name
        elif parsed_email:
            from_display = parsed_email
        elif local_part:
            from_display = local_part
        else:
            from_display = from_header or ""

        normalized = {
            'id': message.get('id'),
            'threadId': message.get('threadId'),
            'subject': headers.get('Subject', '') or headers.get('subject', ''),
            'body': body_text,
            'snippet': message.get('snippet', ''),
            'sender': parsed_name or parsed_email or from_header,
            'sender_email': parsed_email,
            'from_header': from_header,
            'from': from_display,
            'date': headers.get('Date'),
            'internalDate': message.get('internalDate'),
            'category': None,
            'read': 'UNREAD' not in message.get('labelIds', []),
            'has_attachment': len(attachments) > 0,
            'attachments': attachments
        }

        return normalized

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch email: {str(e)}")


def create_gmail_draft(to_email: str, subject: str, body: str, user_id: str = None):
    """
    Create a Gmail draft.
    
    Args:
        to_email: Recipient email address
        subject: Email subject
        body: Email body content
        user_id: Optional user ID (if not using global service)
        
    Returns:
        dict: Draft object with 'id' and 'message' fields
    """
    # Get Gmail service
    if user_id:
        service = get_gmail_service_for_user(user_id)
    else:
        # Fallback to global service
        try:
            from reply_wise.services.gmail_auth import get_gmail_service
            service = get_gmail_service()
        except ImportError:
            raise HTTPException(
                status_code=500, 
                detail="Global Gmail service not configured and no user_id provided"
            )
    
    # Create email message
    message = EmailMessage()
    message.set_content(body)
    message["To"] = to_email
    message["Subject"] = subject
    
    # Encode message
    encoded = base64.urlsafe_b64encode(message.as_bytes()).decode("utf-8")
    
    # Create draft
    try:
        draft = service.users().drafts().create(
            userId="me",
            body={"message": {"raw": encoded}}
        ).execute()
        
        return draft
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create draft: {str(e)}")


def send_gmail(to_email: str, subject: str, body: str, user_id: str = None):
    """
    Send email directly via Gmail API.
    
    Args:
        to_email: Recipient email address
        subject: Email subject
        body: Email body content
        user_id: Optional user ID (if not using global service)
        
    Returns:
        dict: Sent message object
    """
    # Get Gmail service
    if user_id:
        service = get_gmail_service_for_user(user_id)
    else:
        # Fallback to global service
        try:
            from reply_wise.services.gmail_auth import get_gmail_service
            service = get_gmail_service()
        except ImportError:
            raise HTTPException(
                status_code=500, 
                detail="Global Gmail service not configured and no user_id provided"
            )
    
    # Create email message
    message = EmailMessage()
    message.set_content(body)
    message["To"] = to_email
    message["Subject"] = subject
    
    # Encode message
    encoded = base64.urlsafe_b64encode(message.as_bytes()).decode("utf-8")
    
    # Send email
    try:
        sent = service.users().messages().send(
            userId="me",
            body={"raw": encoded}
        ).execute()
        
        return sent
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to send email: {str(e)}")