import base64
from email.message import EmailMessage

# ✅ Fixed import
from reply_wise.services.gmail_auth import get_gmail_service


def send_email(to_email: str, subject: str, body: str):
    """
    Send email directly via Gmail API
    """

    service = get_gmail_service()

    message = EmailMessage()
    message.set_content(body)

    message["To"] = to_email
    message["Subject"] = subject


    encoded = base64.urlsafe_b64encode(
        message.as_bytes()
    ).decode("utf-8")


    sent = service.users().messages().send(
        userId="me",
        body={"raw": encoded}
    ).execute()


    return sent
