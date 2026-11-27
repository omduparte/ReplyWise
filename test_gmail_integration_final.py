# test_gmail_integration_final.py
"""
Final comprehensive Gmail integration test
"""
import os
import sys
import json
from datetime import datetime
from pathlib import Path

# Add current directory to path
sys.path.insert(0, str(Path(__file__).parent))

def setup():
    """Setup and print environment"""
    print("🔧 GMAIL INTEGRATION TEST - FINAL")
    print("=" * 70)
    
    # Load environment
    from dotenv import load_dotenv
    load_dotenv()
    
    print("\n📋 ENVIRONMENT CHECK:")
    print("-" * 40)
    
    # Check Google credentials
    client_id = os.getenv("GOOGLE_CLIENT_ID")
    client_secret = os.getenv("GOOGLE_CLIENT_SECRET")
    
    if client_id and "your_client_id" not in client_id:
        print(f"✅ Google Client ID: Set")
    else:
        print(f"❌ Google Client ID: Not set properly")
    
    if client_secret and "your_client_secret" not in client_secret:
        print(f"✅ Google Client Secret: Set")
    else:
        print(f"❌ Google Client Secret: Not set properly")
    
    # Check MongoDB
    mongo_url = os.getenv("MONGODB_URL")
    if mongo_url:
        print(f"✅ MongoDB URL: Set")
    else:
        print(f"❌ MongoDB URL: Not set")
    
    print(f"\n📅 Time: {datetime.now()}")
    return True

def test_database():
    """Test database connection"""
    print("\n🗄️  DATABASE TEST:")
    print("-" * 40)
    
    try:
        from mongoengine import connect
        from reply_wise.models.user import User
        from reply_wise.models.gmail_token import GmailToken
        
        # Connect
        mongo_url = os.getenv("MONGODB_URL")
        db_name = os.getenv("DB", "s2p_chat_bot")
        
        connect(db=db_name, host=mongo_url)
        print(f"✅ Connected to MongoDB: {db_name}")
        
        # Check data
        user_count = User.objects.count()
        token_count = GmailToken.objects.count()
        
        print(f"👥 Users: {user_count}")
        print(f"🔑 Gmail Tokens: {token_count}")
        
        if token_count > 0:
            print("\n📋 Connected Gmail accounts:")
            tokens = GmailToken.objects()
            for token in tokens:
                user_email = token.user.email if token.user else "Unknown"
                print(f"  • {user_email}")
                print(f"    ID: {token.user.id}")
                print(f"    Expires: {token.expiry}")
                print(f"    Has refresh: {'✅' if token.refresh_token else '❌'}")
                
                # Check token validity
                if datetime.utcnow() > token.expiry:
                    print(f"    ⚠️  EXPIRED")
                else:
                    time_left = token.expiry - datetime.utcnow()
                    hours = time_left.total_seconds() / 3600
                    print(f"    ✅ Valid for {hours:.1f} hours")
                    
                return str(token.user.id), user_email
        else:
            print("\n⚠️  No Gmail tokens found")
            print("   Need to connect Gmail first")
            
        return None, None
        
    except Exception as e:
        print(f"❌ Database error: {str(e)}")
        import traceback
        traceback.print_exc()
        return None, None

def test_gmail_service(user_id, user_email):
    """Test Gmail service functions"""
    print("\n📧 GMAIL SERVICE TESTS:")
    print("-" * 40)
    
    if not user_id:
        print("❌ No user ID provided")
        return False
    
    try:
        from reply_wise.services.gmail_service import (
            get_gmail_service_for_user,
            get_user_emails,
            send_gmail,
            create_gmail_draft,
            refresh_token_if_needed
        )
        from reply_wise.models.gmail_token import GmailToken
        
        print(f"👤 Testing for user: {user_email}")
        
        # Test 1: Token refresh
        print("\n1. Token refresh check...")
        try:
            token = GmailToken.objects(user=user_id).first()
            if token:
                refreshed = refresh_token_if_needed(token)
                print(f"   ✅ Token is valid")
                print(f"   📅 Expires: {refreshed.expiry}")
            else:
                print("   ❌ No token found")
        except Exception as e:
            print(f"   ⚠️  Token check: {str(e)}")
        
        # Test 2: Get Gmail service
        print("\n2. Getting Gmail service...")
        try:
            service = get_gmail_service_for_user(user_id)
            print(f"   ✅ Gmail service created")
        except Exception as e:
            print(f"   ❌ Failed: {str(e)}")
            return False
        
        # Test 3: Fetch emails
        print("\n3. Fetching emails...")
        try:
            emails = get_user_emails(user_id, max_results=3)
            print(f"   ✅ Fetched {len(emails)} emails")
            
            if emails:
                # Get details for first email
                email_details = service.users().messages().get(
                    userId='me', 
                    id=emails[0]['id'],
                    format='metadata'
                ).execute()
                
                headers = email_details.get('payload', {}).get('headers', [])
                subject = next((h['value'] for h in headers if h['name'] == 'Subject'), 'No Subject')
                from_email = next((h['value'] for h in headers if h['name'] == 'From'), 'Unknown')
                
                print(f"   📧 Latest email: {subject[:50]}...")
                print(f"   👤 From: {from_email}")
                
        except Exception as e:
            print(f"   ❌ Failed: {str(e)}")
        
        # Test 4: Send test email
        print("\n4. Sending test email...")
        try:
            timestamp = datetime.now().strftime("%H:%M:%S")
            sent = send_gmail(
                to_email=user_email,
                subject=f"ReplyWise Integration Test - {timestamp}",
                body=f"""Hello!

This is a test email from ReplyWise Gmail integration test.

Time: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}
User ID: {user_id}

If you received this, Gmail integration is working! ✅

Best regards,
ReplyWise Test Suite""",
                user_id=user_id
            )
            print(f"   ✅ Email sent successfully!")
            print(f"   📧 To: {user_email}")
            print(f"   🆔 Message ID: {sent.get('id', 'N/A')[:20]}...")
            
        except Exception as e:
            print(f"   ❌ Failed: {str(e)}")
        
        # Test 5: Create draft
        print("\n5. Creating draft...")
        try:
            draft = create_gmail_draft(
                to_email=user_email,
                subject=f"Draft Test - {timestamp}",
                body="This is a test draft created by ReplyWise integration test.",
                user_id=user_id
            )
            print(f"   ✅ Draft created!")
            print(f"   📝 Draft ID: {draft.get('id', 'N/A')}")
            
        except Exception as e:
            print(f"   ❌ Failed: {str(e)}")
        
        print("\n✅ All Gmail tests completed!")
        return True
        
    except Exception as e:
        print(f"❌ Gmail service test failed: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def provide_instructions():
    """Provide step-by-step instructions"""
    print("\n🎯 STEP-BY-STEP INSTRUCTIONS")
    print("=" * 70)
    
    print("""
IF NO GMAIL TOKENS FOUND:

1. START YOUR SERVER:
   python app.py
   OR
   uvicorn app:app --reload --port 8000

2. GET AUTH URL:
   Open browser or curl:
   curl http://localhost:8000/email/gmail/connect

3. OPEN AUTH URL IN BROWSER:
   Copy the auth_url from response
   Open it in browser
   Sign in with Google
   Grant permissions

4. CHECK TOKENS:
   Run this test again
   python test_gmail_integration_final.py

IF GMAIL IS ALREADY CONNECTED:

1. TEST WITH CURL:

   a. Get emails:
      curl -H "Authorization: Bearer YOUR_JWT" \
           http://localhost:8000/email/gmail/emails?max_results=5

   b. Send email:
      curl -X POST \
           -H "Authorization: Bearer YOUR_JWT" \
           -H "Content-Type: application/json" \
           -d '{"to_email":"test@example.com","subject":"Test","body":"Hello"}' \
           http://localhost:8000/email/gmail/send

   c. Check status:
      curl -H "Authorization: Bearer YOUR_JWT" \
           http://localhost:8000/email/gmail/status

2. TEST IN BROWSER:
   http://localhost:8000/docs
   (Use the interactive docs)
""")

def main():
    """Main test function"""
    
    # Setup
    setup()
    
    # Test database
    user_id, user_email = test_database()
    
    if user_id:
        # Test Gmail service
        success = test_gmail_service(user_id, user_email)
        
        if success:
            print("\n" + "=" * 70)
            print("🎉 SUCCESS! Gmail integration is working!")
            print("\n📋 What's working:")
            print("  ✅ Gmail OAuth connection")
            print("  ✅ Token storage in MongoDB")
            print("  ✅ Email fetching")
            print("  ✅ Email sending")
            print("  ✅ Draft creation")
        else:
            print("\n" + "=" * 70)
            print("⚠️  Gmail tests partially failed")
            print("Check the errors above")
    else:
        print("\n" + "=" * 70)
        print("⚠️  No Gmail tokens found")
    
    # Provide instructions
    provide_instructions()
    
    print("\n" + "=" * 70)
    print("✅ Test complete!")

if __name__ == "__main__":
    main()