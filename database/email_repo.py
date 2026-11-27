from reply_wise.config.mongodb import db
from datetime import datetime


# =====================================
# SAVE EMAIL + GENERATED REPLY
# =====================================
def save_email(
    sender: str,
    subject: str,
    body: str,
    gmail_id: str,
    category: str,
    generated_reply: str
):
    """
    Save fetched email + AI reply into MongoDB.
    This collection is the SOURCE OF TRUTH for frontend.
    """

    email = {
        "sender": sender,
        "subject": subject,
        "body": body,
        "generated_reply": generated_reply,
        "gmail_id": gmail_id,
        "category": category,              # primary / spam / promotions / social
        "status": "draft_generated",
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow()
    }

    db.emails.update_one(
        {"gmail_id": gmail_id},
        {"$setOnInsert": email},
        upsert=True
    )


# =====================================
# FETCH EMAILS FOR INBOX TABS
# =====================================
def get_emails_by_category(category: str):
    """
    Used by frontend inbox tabs
    """

    return list(
        db.emails.find(
            {
                "category": category,
                "status": "draft_generated"
            },
            {"_id": 0}
        ).sort("created_at", -1)
    )


# =====================================
# 🔴 STEP 2 CORE FUNCTION (OPEN EMAIL)
# =====================================
def get_email_by_gmail_id(gmail_id: str):
    """
    Fetch a SINGLE email for read panel
    """

    return db.emails.find_one(
        {"gmail_id": gmail_id},
        {"_id": 0}
    )


# =====================================
# AFTER SEND ACTIONS
# =====================================
def mark_as_sent(gmail_id: str):
    """
    Call AFTER user clicks [Send directly]
    """

    db.emails.update_one(
        {"gmail_id": gmail_id},
        {
            "$set": {
                "status": "sent",
                "updated_at": datetime.utcnow()
            }
        }
    )


def delete_after_send(gmail_id: str):
    """
    Optional cleanup (only if user enables auto-delete)
    """

    db.emails.delete_one(
        {"gmail_id": gmail_id}
    )
