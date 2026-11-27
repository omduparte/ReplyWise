import re
import base64
from reply_wise.services.gmail_auth import get_gmail_service


# ===============================
# Fetch ALL unread emails
# ===============================
def get_unread_emails(max_results=20):
    """
    Fetch all unread emails (all categories)
    """

    try:
        service = get_gmail_service()

        results = service.users().messages().list(
            userId="me",
            q="is:unread",
            maxResults=max_results
        ).execute()

        return results.get("messages", [])

    except Exception as e:
        print("❌ Gmail fetch error:", e)
        return []


# ===============================
# Read email content + category
# ===============================
def read_email_content(msg_id):
    """
    Extract subject, sender, body, category
    """

    try:
        service = get_gmail_service()

        msg = service.users().messages().get(
            userId="me",
            id=msg_id,
            format="full"
        ).execute()

        payload = msg.get("payload", {})
        headers = payload.get("headers", [])
        labels = msg.get("labelIds", [])

        subject = ""
        sender = ""

        for h in headers:
            if h["name"] == "Subject":
                subject = h["value"]

            elif h["name"] == "From":
                sender = _extract_email(h["value"])

        body = _extract_body(payload)
        category = _detect_category(labels)

        return subject, sender, body, category, msg_id

    except Exception as e:
        print("❌ Read email error:", e)
        return "", "", "", "unknown", msg_id


# ===============================
# Detect Gmail category (PRIORITY ORDER)
# ===============================
def _detect_category(labels):
    """
    Map Gmail labels → category
    Priority matters.
    """

    if "SPAM" in labels:
        return "spam"

    if "CATEGORY_PRIMARY" in labels:
        return "primary"

    if "CATEGORY_PROMOTIONS" in labels:
        return "promotions"

    if "CATEGORY_SOCIAL" in labels:
        return "social"

    if "CATEGORY_UPDATES" in labels:
        return "updates"

    return "unknown"


# ===============================
# Extract body (text + html)
# ===============================
def _extract_body(payload):

    # Direct body
    if payload.get("body", {}).get("data"):
        return _decode(payload["body"]["data"])

    # Multipart
    for part in payload.get("parts", []):
        mime = part.get("mimeType")

        if mime in ("text/plain", "text/html"):
            data = part.get("body", {}).get("data")
            if data:
                return _decode(data)

        # Nested parts
        if part.get("parts"):
            text = _extract_body(part)
            if text:
                return text

    return ""


def _decode(data):
    try:
        return base64.urlsafe_b64decode(data).decode("utf-8", errors="ignore")
    except Exception:
        return ""


# ===============================
# Extract clean email
# ===============================
def _extract_email(text):
    """
    John Doe <john@gmail.com> → john@gmail.com
    """

    match = re.search(r"<(.+?)>", text)
    return match.group(1) if match else text.strip()


# ===============================
# Mark email as read
# ===============================
def mark_as_read(msg_id):

    try:
        service = get_gmail_service()

        service.users().messages().modify(
            userId="me",
            id=msg_id,
            body={"removeLabelIds": ["UNREAD"]}
        ).execute()

    except Exception as e:
        print("❌ Mark read error:", e)
