import time
import asyncio


# ✅ Correct package imports
from reply_wise.services.gmail_reader import (
    get_primary_unread_emails,
    read_email_content,
    mark_as_read
)

from reply_wise.database.email_repo import save_email
from reply_wise.app import notify_new_mail


def run_sync():

    print("Gmail sync worker started...")

    while True:

        try:
            mails = get_primary_unread_emails()

            if mails:
                print(f"Found {len(mails)} new emails")

                for mail in mails:

                    subject, sender, body, msg_id = read_email_content(
                        mail["id"]
                    )

                    # Save in DB
                    save_email(
                        sender=sender,
                        subject=subject,
                        body=body,
                        gmail_id=msg_id
                    )

                    # Mark as read
                    mark_as_read(msg_id)

                # 🔥 Push update to frontend
                asyncio.run(notify_new_mail())

        except Exception as e:
            print("Sync error:", e)

        time.sleep(60)   # Check every 60 seconds


# ✅ Start worker
if __name__ == "__main__":
    run_sync()
