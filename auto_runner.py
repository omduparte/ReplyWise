from reply_wise.services.auto_reply import auto_reply_unread_emails


def main():
    print("🚀 ReplyWise Auto-Reply Worker Started...")

    try:
        auto_reply_unread_emails()
    except Exception as e:
        print("❌ Auto-reply crashed:", e)


if __name__ == "__main__":
    main()
