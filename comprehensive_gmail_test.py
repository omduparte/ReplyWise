# comprehensive_gmail_test.py
import os
import sys
import json
import webbrowser
from datetime import datetime
from typing import Dict, List, Optional

# Add current directory to path
sys.path.insert(0, os.getcwd())

def setup_test_environment():
    """Setup and test the complete Gmail integration"""
    print("🔧 GMAIL INTEGRATION TEST SUITE")
    print("=" * 70)
    
    # 1. Check environment
    print("\n📋 1. ENVIRONMENT CHECK")
    print("-" * 40)
    
    env_vars = {}
    missing_vars = []
    
    # Try to load .env
    try:
        from dotenv import load_dotenv
        load_dotenv()
        print("✅ .env file loaded")
    except ImportError:
        print("⚠️  python-dotenv not installed. Install: pip install python-dotenv")
    
    # Check required variables
    required = ['MONGODB_URI', 'GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET', 'SECRET_KEY']
    for var in required:
        value = os.getenv(var)
        if value:
            print(f"✅ {var}: Set")
            env_vars[var] = value
        else:
            print(f"❌ {var}: Missing")
            missing_vars.append(var)
    
    if missing_vars:
        print(f"\n⚠️  Missing: {', '.join(missing_vars)}")
        print("\nCreate a .env file with:")
        print("MONGODB_URI=mongodb://localhost:27017/reply_wise")
        print("GOOGLE_CLIENT_ID=your_client_id")
        print("GOOGLE_CLIENT_SECRET=your_client_secret")
        print("SECRET_KEY=your_secret_key")
        return False
    
    print("\n✅ Environment check passed!")
    return True

def test_database_connection():
    """Test MongoDB connection"""
    print("\n🗄️  2. DATABASE CONNECTION TEST")
    print("-" * 40)
    
    try:
        from mongoengine import connect, disconnect
        from models.user import User
        from models.gmail_token import GmailToken
        
        # Disconnect first to avoid multiple connections
        disconnect()
        
        # Connect to MongoDB
        mongo_uri = os.getenv("MONGODB_URI")
        connect(host=mongo_uri)
        
        print(f"✅ Connected to MongoDB: {mongo_uri}")
        
        # Check if database has data
        user_count = User.objects.count()
        token_count = GmailToken.objects.count()
        
        print(f"👥 Users in database: {user_count}")
        print(f"🔑 Gmail tokens: {token_count}")
        
        if token_count == 0:
            print("\n⚠️  No Gmail tokens found. Need to connect Gmail account.")
            print("   After starting server, go to: http://localhost:8000/auth/google")
            return False, 0
        
        # List users with tokens
        print("\n📋 Users with Gmail tokens:")
        tokens = GmailToken.objects()
        user_ids = []
        for i, token in enumerate(tokens, 1):
            user_email = token.user.email if token.user else "Unknown"
            user_id = str(token.user.id) if token.user else "N/A"
            user_ids.append(user_id)
            print(f"{i}. {user_email} (ID: {user_id})")
            print(f"   Token expiry: {token.expiry}")
            print(f"   Refresh token: {'✅ Yes' if token.refresh_token else '❌ No'}")
        
        return True, user_ids[0] if user_ids else None
        
    except Exception as e:
        print(f"❌ Database error: {str(e)}")
        import traceback
        traceback.print_exc()
        return False, None

def test_gmail_service(user_id: str):
    """Test Gmail service functions"""
    print("\n📧 3. GMAIL SERVICE TESTS")
    print("-" * 40)
    
    try:
        from services.gmail_service import (
            get_gmail_service_for_user,
            get_user_emails,
            send_gmail,
            create_gmail_draft,
            refresh_token_if_needed
        )
        
        # Test 1: Token refresh
        print("🔄 Test 1: Token refresh check")
        try:
            from models.gmail_token import GmailToken
            token = GmailToken.objects(user=user_id).first()
            if token:
                refreshed = refresh_token_if_needed(token)
                print(f"✅ Token is valid, expires: {refreshed.expiry}")
            else:
                print("❌ No token found for user")
        except Exception as e:
            print(f"⚠️  Token refresh test: {str(e)}")
        
        # Test 2: Get Gmail service
        print("\n🔌 Test 2: Get Gmail service")
        try:
            service = get_gmail_service_for_user(user_id)
            print("✅ Gmail service created successfully")
        except Exception as e:
            print(f"❌ Failed: {str(e)}")
            return False
        
        # Test 3: Fetch emails
        print("\n📥 Test 3: Fetch emails (2 emails)")
        try:
            emails = get_user_emails(user_id, max_results=2)
            print(f"✅ Success! Found {len(emails)} emails")
            
            if emails:
                # Get more details for first email
                try:
                    email_details = service.users().messages().get(
                        userId='me', 
                        id=emails[0]['id']
                    ).execute()
                    
                    headers = email_details.get('payload', {}).get('headers', [])
                    subject = next((h['value'] for h in headers if h['name'] == 'Subject'), 'No Subject')
                    from_email = next((h['value'] for h in headers if h['name'] == 'From'), 'Unknown')
                    
                    print(f"   Latest email: {subject[:50]}...")
                    print(f"   From: {from_email}")
                except:
                    print(f"   First email ID: {emails[0]['id']}")
        except Exception as e:
            print(f"❌ Failed: {str(e)}")
        
        # Test 4: Send test email
        print("\n📤 Test 4: Send test email")
        try:
            # Get user email for sending test
            from models.user import User
            user = User.objects(id=user_id).first()
            test_email = user.email if user else input("Enter test email: ")
            
            timestamp = datetime.now().strftime("%H:%M:%S")
            sent = send_gmail(
                to_email=test_email,
                subject=f"ReplyWise Test - {timestamp}",
                body=f"""Hello!

This is a test email sent from ReplyWise Gmail integration test.

Time: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}
User ID: {user_id}

If you received this, Gmail integration is working! ✅

Best regards,
ReplyWise Test Suite""",
                user_id=user_id
            )
            print(f"✅ Email sent successfully!")
            print(f"   Message ID: {sent.get('id')[:20]}...")
            print(f"   To: {test_email}")
        except Exception as e:
            print(f"❌ Failed: {str(e)}")
        
        # Test 5: Create draft
        print("\n📝 Test 5: Create draft")
        try:
            draft = create_gmail_draft(
                to_email=test_email,
                subject=f"Draft Test - {timestamp}",
                body="This is a test draft created by ReplyWise integration test.",
                user_id=user_id
            )
            print(f"✅ Draft created!")
            print(f"   Draft ID: {draft.get('id', 'N/A')}")
        except Exception as e:
            print(f"❌ Failed: {str(e)}")
        
        print("\n✅ All Gmail service tests completed!")
        return True
        
    except Exception as e:
        print(f"❌ Gmail service test failed: {str(e)}")
        import traceback
        traceback.print_exc()
        return False

def start_oauth_flow():
    """Guide user to start OAuth flow"""
    print("\n🔐 4. GMAIL OAUTH SETUP")
    print("-" * 40)
    
    print("To connect Gmail account:")
    print("\n1. Start your FastAPI server:")
    print("   python app.py")
    print("   OR")
    print("   uvicorn app:app --reload --port 8000")
    
    print("\n2. Open browser to:")
    print("   http://localhost:8000/auth/google")
    
    print("\n3. Sign in with Google account")
    print("4. Grant permissions to ReplyWise")
    print("5. You'll be redirected back")
    
    print("\n6. Check database for tokens:")
    print("   python -c \"")
    print("   from mongoengine import connect")
    print("   from dotenv import load_dotenv")
    print("   import os")
    print("   load_dotenv()")
    print("   connect(host=os.getenv('MONGODB_URI'))")
    print("   from models.gmail_token import GmailToken")
    print("   print(f'Tokens: {GmailToken.objects.count()}')")
    print("   \"")
    
    response = input("\nDo you want to open the OAuth URL now? (y/n): ").lower()
    if response == 'y':
        webbrowser.open("http://localhost:8000/auth/google")

def quick_status_check():
    """Quick status check without running full tests"""
    print("\n⚡ QUICK STATUS CHECK")
    print("=" * 40)
    
    try:
        from dotenv import load_dotenv
        load_dotenv()
        
        from mongoengine import connect
        connect(host=os.getenv("MONGODB_URI"))
        
        from models.gmail_token import GmailToken
        
        tokens = GmailToken.objects()
        print(f"🔑 Gmail tokens in DB: {tokens.count()}")
        
        if tokens.count() > 0:
            print("\n📋 Connected accounts:")
            for token in tokens:
                user_email = token.user.email if token.user else "Unknown"
                print(f"  • {user_email}")
                print(f"    ID: {token.user.id}")
                print(f"    Expires: {token.expiry}")
                print(f"    Has refresh: {'✅' if token.refresh_token else '❌'}")
                
                # Check if token is expired
                from datetime import datetime
                if datetime.utcnow() > token.expiry:
                    print("    ⚠️  TOKEN EXPIRED - needs refresh")
                else:
                    time_left = token.expiry - datetime.utcnow()
                    hours = time_left.total_seconds() / 3600
                    print(f"    ✅ Valid for {hours:.1f} hours")
        else:
            print("\n❌ No Gmail accounts connected")
            print("Run OAuth: http://localhost:8000/auth/google")
            
    except Exception as e:
        print(f"❌ Error: {str(e)}")

def main():
    """Main test runner"""
    print("🎯 REPLYWISE GMAIL INTEGRATION VALIDATION")
    print("=" * 70)
    
    print("\nOptions:")
    print("1. Full end-to-end test")
    print("2. Quick status check")
    print("3. Start OAuth flow guide")
    print("4. Test with existing user ID")
    
    choice = input("\nEnter choice (1-4): ").strip()
    
    if choice == "1":
        # Full test
        if not setup_test_environment():
            return
        
        db_ok, user_id = test_database_connection()
        
        if db_ok and user_id:
            test_gmail_service(user_id)
        else:
            start_oauth_flow()
            
    elif choice == "2":
        quick_status_check()
        
    elif choice == "3":
        start_oauth_flow()
        
    elif choice == "4":
        user_id = input("Enter user ID: ").strip()
        if user_id:
            test_gmail_service(user_id)
        else:
            print("No user ID provided")
            
    else:
        print("Invalid choice")
    
    print("\n" + "=" * 70)
    print("✅ Test suite completed!")
    print("\nNext steps:")
    print("1. If tests failed: Check .env file and MongoDB")
    print("2. If no tokens: Run OAuth flow")
    print("3. Run tests again after connecting Gmail")

if __name__ == "__main__":
    main()