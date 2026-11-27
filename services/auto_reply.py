from reply_wise.services.gmail_reader import (
    get_unread_emails,
    read_email_content,
    mark_as_read
)

from reply_wise.services.email_service import generate_email_reply
from reply_wise.services.gmail_service import create_gmail_draft
from reply_wise.database.email_repo import save_email
from reply_wise.models.email import EmailRequest


def auto_reply_unread_emails():
    """
    Worker flow:
    Gmail → MongoDB → Draft
    (NO auto send)
    """

    messages = get_unread_emails()

    if not messages:
        print("📭 No unread emails found.")
        return

    for msg in messages:

        # ✅ UPDATED RETURN SIGNATURE
        subject, sender, body, category, msg_id = read_email_content(msg["id"])

        # 1️⃣ Prepare AI input
        email_data = EmailRequest(
            agent_id="auto-agent",
            sender=sender,
            subject=subject,
            body=body
        )

        # 2️⃣ Generate AI reply
        ai_reply = generate_email_reply(email_data)
        generated_text = ai_reply["generated_reply"]

        save_email(
            sender=sender,
            subject=subject,
            body=body,
            gmail_id=msg_id,
            category=category,
            generated_reply=generated_text   # REQUIRED
        )


        print(f"📥 Saved [{category}] email:", subject)

        # 4️⃣ Create Gmail draft (editable in frontend)
        create_gmail_draft(
            to_email=sender,
            subject=f"Re: {subject}",
            body=generated_text
        )

        # 5️⃣ Prevent duplicate processing
        mark_as_read(msg_id)

    print(f"✅ Generated drafts for {len(messages)} emails.")
