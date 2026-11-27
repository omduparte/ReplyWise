from fastapi import APIRouter, Depends, Query, HTTPException
from typing import Literal

from reply_wise.database.email_repo import (
    get_emails_by_category,
    get_email_by_gmail_id
)
from reply_wise.utils.helper import get_current_token

router = APIRouter()


# =====================================
# INBOX (TAB VIEW)
# =====================================
@router.get(
    "/inbox",
    dependencies=[Depends(get_current_token)]
)
def get_inbox(
    category: Literal[
        "primary",
        "promotions",
        "social",
        "updates",
        "spam"
    ] = Query("primary")
):
    """
    Inbox index API
    Used by frontend tabs
    """

    emails = get_emails_by_category(category)

    return {
        "category": category,
        "count": len(emails),
        "emails": emails
    }


# =====================================
# OPEN SINGLE EMAIL (READ PANEL)
# =====================================
@router.get(
    "/email/{gmail_id}",
    dependencies=[Depends(get_current_token)]
)
def get_email(gmail_id: str):
    """
    Fetch single email for reading / editing reply
    """

    email = get_email_by_gmail_id(gmail_id)

    if not email:
        raise HTTPException(
            status_code=404,
            detail="Email not found"
        )

    return email
