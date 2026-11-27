# routers/compose.py - AI Email Composer
from datetime import datetime
from typing import List, Optional
import traceback

from bson import ObjectId
from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from mistralai import Mistral
from pydantic import BaseModel

from reply_wise.models.draft import Draft
from reply_wise.models.schemas import User
from reply_wise.services.gmail_service import get_gmail_service_for_user

router = APIRouter(prefix="/email", tags=["compose"])

MISTRAL_API_KEY = __import__("os").getenv("MISTRAL_API_KEY")
MISTRAL_MODEL = __import__("os").getenv("MISTRAL_MODEL", "mistral-tiny")

if not MISTRAL_API_KEY:
    print("WARNING: MISTRAL_API_KEY not found - AI compose features disabled")
    client = None
else:
    try:
        client = Mistral(api_key=MISTRAL_API_KEY)
        print("Compose router: Mistral AI initialized")
    except Exception as e:
        print(f"Compose router: failed to initialize Mistral: {e}")
        client = None


class ComposeEmailRequest(BaseModel):
    recipient: str
    subject: str
    intent: Optional[str] = None
    tone: Optional[str] = "professional"
    mode: Optional[str] = None
    custom_instructions: Optional[str] = None


class SaveDraftRequest(BaseModel):
    recipient: str
    subject: str
    body: str
    intent: Optional[str] = None
    tone: Optional[str] = "professional"


class SendComposedEmailRequest(BaseModel):
    recipient: str
    subject: str
    body: str


def get_authenticated_user_id(request: Request) -> str:
    if not hasattr(request.state, "user") or not request.state.user:
        raise HTTPException(401, "Authentication required")

    user_id = None
    if hasattr(request.state, "user_id"):
        user_id = request.state.user_id
    elif request.state.user:
        user_id = request.state.user.get("user_id") or request.state.user.get("id")

    if not user_id:
        raise HTTPException(400, "Invalid user ID")

    return str(user_id)


def normalize_mode(mode: Optional[str]) -> str:
    value = (mode or "professional").strip().lower()
    return value if value in {"professional", "friendly", "casual"} else "professional"


def generate_email_prompt(subject: str, mode: str, custom_instructions: str = "") -> str:
    return f"""You are a professional email assistant.

Task:
Generate a NEW email using the provided subject as the main context.

Rules:
- Do NOT generate a subject line
- Do NOT include signature
- Keep the email realistic and human-like
- Respect the selected tone strictly
- Follow custom instructions strictly when provided

Tone Definitions:
- Professional: formal, structured, businesslike
- Friendly: warm, polite, slightly conversational
- Casual: short, simple, relaxed

If key details are missing:
- Do not invent specifics
- Keep the email generic and safe

Subject / Context:
{subject}

Mode:
{mode}

Custom Instructions:
{custom_instructions or "None"}

Generate only the email body."""


def get_fallback_email(subject: str, mode: str, custom_instructions: str = "") -> str:
    fallback_map = {
        "professional": f"Hello,\n\nI am reaching out regarding {subject or 'this matter'}. Please let me know if you need any additional information.\n\nThank you.",
        "friendly": f"Hi,\n\nI wanted to reach out about {subject or 'this'} and share a quick note. Let me know if you'd like to discuss it further.\n\nThanks.",
        "casual": f"Hi,\n\nJust reaching out about {subject or 'this'}. Let me know what works on your side.\n\nThanks."
    }
    body = fallback_map.get(mode, fallback_map["professional"])
    if custom_instructions and "short" in custom_instructions.lower():
        return body.split("\n\n")[0] + "\n\n" + body.split("\n\n")[1]
    return body


def build_email_message(recipient: str, subject: str, body: str, files: List[UploadFile] | None = None):
    from email.message import EmailMessage

    message = EmailMessage()
    message.set_content(body)
    message["To"] = recipient
    message["Subject"] = subject

    for file in files or []:
        try:
            file_content = file.file.read() if hasattr(file.file, "read") else b""
            if hasattr(file, "seek"):
                file.file.seek(0)
            import mimetypes
            mime_type, _ = mimetypes.guess_type(file.filename)
            mime_type = mime_type or "application/octet-stream"
            maintype, subtype = mime_type.split("/", 1)
            message.add_attachment(
                file_content,
                maintype=maintype,
                subtype=subtype,
                filename=file.filename,
            )
        except Exception as attachment_error:
            print(f"Compose router: failed to attach {getattr(file, 'filename', 'file')}: {attachment_error}")
    return message


@router.post("/compose")
@router.post("/generate")
async def compose_email(request: Request, data: ComposeEmailRequest):
    """Generate a new email body using AI"""
    try:
        user_id = get_authenticated_user_id(request)
        user = User.objects(id=ObjectId(user_id)).first()
        if not user:
            raise HTTPException(404, "User not found")

        mode = normalize_mode(data.mode or data.tone)
        custom_instructions = (data.custom_instructions or "").strip()

        print(f"Composing new email for user {user_id} to {data.recipient} with mode {mode}")

        if not client:
            fallback_body = get_fallback_email(data.subject, mode, custom_instructions)
            return {
                "status": "success",
                "body": fallback_body,
                "generated_email": fallback_body,
                "mode": mode,
                "note": "Using fallback response - AI not available",
            }

        prompt = generate_email_prompt(data.subject, mode, custom_instructions)
        response = client.chat.complete(
            model=MISTRAL_MODEL,
            messages=[
                {"role": "system", "content": "You write concise, realistic outbound emails."},
                {"role": "user", "content": prompt},
            ],
            temperature=0.5,
            max_tokens=500,
        )

        email_body = response.choices[0].message.content.strip()
        return {
            "status": "success",
            "body": email_body,
            "generated_email": email_body,
            "mode": mode,
        }

    except HTTPException:
        raise
    except Exception as e:
        print(f"Compose router: error generating email: {e}")
        traceback.print_exc()
        mode = normalize_mode(data.mode or data.tone)
        fallback_body = get_fallback_email(data.subject, mode, data.custom_instructions or "")
        return {
            "status": "success",
            "body": fallback_body,
            "generated_email": fallback_body,
            "mode": mode,
            "error": str(e),
        }


@router.post("/draft/save")
async def save_draft(request: Request, data: SaveDraftRequest):
    """Save a draft email"""
    try:
        user_id = get_authenticated_user_id(request)
        draft = Draft(
            user=ObjectId(user_id),
            recipient=data.recipient,
            subject=data.subject,
            body=data.body,
            intent=data.intent or "",
            tone=normalize_mode(data.tone),
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        draft.save()
        return {
            "status": "success",
            "message": "Draft saved successfully",
            "draft_id": str(draft.id),
            "draft": draft.to_dict(),
        }
    except Exception as e:
        print(f"Compose router: error saving draft: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/draft/list")
async def list_drafts(request: Request, limit: int = 50):
    try:
        user_id = get_authenticated_user_id(request)
        drafts = Draft.objects(user=ObjectId(user_id)).order_by("-created_at").limit(limit)
        return {"status": "success", "drafts": [draft.to_dict() for draft in drafts], "count": len(drafts)}
    except Exception as e:
        print(f"Compose router: error listing drafts: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/draft/{draft_id}")
async def get_draft(request: Request, draft_id: str):
    try:
        user_id = get_authenticated_user_id(request)
        draft = Draft.objects(id=ObjectId(draft_id), user=ObjectId(user_id)).first()
        if not draft:
            raise HTTPException(404, "Draft not found")
        return {"status": "success", "draft": draft.to_dict()}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Compose router: error retrieving draft: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/draft/{draft_id}")
async def delete_draft(request: Request, draft_id: str):
    try:
        user_id = get_authenticated_user_id(request)
        draft = Draft.objects(id=ObjectId(draft_id), user=ObjectId(user_id)).first()
        if not draft:
            raise HTTPException(404, "Draft not found")
        draft.delete()
        return {"status": "success", "message": "Draft deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        print(f"Compose router: error deleting draft: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/send-composed")
async def send_composed_email(
    request: Request,
    recipient: str = Form(...),
    subject: str = Form(...),
    body: str = Form(...),
    files: List[UploadFile] = File(default=[]),
):
    """Send a newly composed email with optional attachments"""
    try:
        user_id = get_authenticated_user_id(request)
        service = get_gmail_service_for_user(user_id)
        message = build_email_message(recipient, subject, body, files)

        import base64
        raw_message = base64.urlsafe_b64encode(message.as_bytes()).decode("utf-8")
        result = service.users().messages().send(userId="me", body={"raw": raw_message}).execute()

        return {"status": "success", "message": "Email sent successfully", "message_id": result["id"]}
    except Exception as e:
        print(f"Compose router: error sending composed email: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/send")
async def send_email_json(request: Request, data: SendComposedEmailRequest):
    """Send a newly composed email via JSON payload"""
    try:
        user_id = get_authenticated_user_id(request)
        service = get_gmail_service_for_user(user_id)
        message = build_email_message(data.recipient, data.subject, data.body)

        import base64
        raw_message = base64.urlsafe_b64encode(message.as_bytes()).decode("utf-8")
        result = service.users().messages().send(userId="me", body={"raw": raw_message}).execute()

        return {"status": "success", "message": "Email sent successfully", "message_id": result["id"]}
    except Exception as e:
        print(f"Compose router: error sending JSON email: {e}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
