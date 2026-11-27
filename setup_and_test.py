# setup_and_test.py
import os
import sys
import subprocess
from pathlib import Path

def setup_environment():
    """Setup environment file"""
    print("🔧 Setting up environment...")
    
    env_file = Path(".env")
    
    # Check if .env exists
    if env_file.exists():
        print("📁 .env file exists, checking contents...")
        with open(env_file, 'r') as f:
            content = f.read()
            
        # Check for required variables
        required = {
            'MONGODB_URI': 'mongodb://localhost:27017/reply_wise',
            'GOOGLE_CLIENT_ID': 'your_actual_client_id_here',
            'GOOGLE_CLIENT_SECRET': 'your_actual_client_secret_here',
            'SECRET_KEY': 'your_very_strong_secret_key_here_change_this_123456',
            'ALLOWED_ORIGINS': 'http://localhost:5173,http://localhost:3000',
            'FRONTEND_URL': 'http://localhost:5173',
            'GOOGLE_REDIRECT_URI': 'http://localhost:8000/email/gmail/callback'
        }
        
        needs_update = False
        for key, default_value in required.items():
            if key not in content or key in content and 'your_' in content:
                print(f"⚠️  {key} needs to be set")
                needs_update = True
        
        if not needs_update:
            print("✅ .env file looks good!")
            return True
    else:
        print("📝 Creating .env file...")
    
    # Create/update .env file
    env_content = """# ReplyWise Environment Variables

# MongoDB
MONGODB_URI=mongodb://localhost:27017/reply_wise

# Google OAuth
GOOGLE_CLIENT_ID=your_actual_client_id_here
GOOGLE_CLIENT_SECRET=your_actual_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:8000/email/gmail/callback

# JWT Secret
SECRET_KEY=your_very_strong_secret_key_here_change_this_123456

# Frontend
FRONTEND_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# App Settings
DEBUG=True
"""
    
    with open(env_file, 'w') as f:
        f.write(env_content)
    
    print("✅ .env file created/updated")
    print("⚠️  Please update with your actual Google OAuth credentials")
    return False

def check_mongodb():
    """Check if MongoDB is running"""
    print("\n🗄️  Checking MongoDB...")
    
    try:
        import pymongo
        client = pymongo.MongoClient('mongodb://localhost:27017/', serverSelectionTimeoutMS=3000)
        client.server_info()
        print("✅ MongoDB is running")
        return True
    except Exception as e:
        print(f"❌ MongoDB not running: {str(e)}")
        print("\n💡 Start MongoDB with:")
        print("1. Open MongoDB Compass")
        print("2. Or run: mongod (in separate terminal)")
        print("3. Or use MongoDB Atlas (cloud)")
        return False

def check_dependencies():
    """Check Python dependencies"""
    print("\n📦 Checking dependencies...")
    
    required_packages = [
        'fastapi',
        'uvicorn',
        'pymongo',
        'mongoengine',
        'python-dotenv',
        'google-api-python-client',
        'google-auth-httplib2',
        'google-auth-oauthlib',
        'pydantic',
        'python-jose',
        'passlib',
        'websockets'
    ]
    
    try:
        import pkg_resources
        installed = {pkg.key for pkg in pkg_resources.working_set}
        
        missing = []
        for pkg in required_packages:
            if pkg not in installed and pkg.replace('-', '_') not in installed:
                missing.append(pkg)
        
        if missing:
            print(f"❌ Missing packages: {', '.join(missing)}")
            print("\n💡 Install with:")
            print(f"pip install {' '.join(missing)}")
            return False
        else:
            print("✅ All dependencies installed")
            return True
            
    except Exception as e:
        print(f"⚠️  Could not check dependencies: {str(e)}")
        return True

def create_test_user():
    """Create a test user if none exists"""
    print("\n👤 Creating test user...")
    
    try:
        from dotenv import load_dotenv
        load_dotenv()
        
        from mongoengine import connect
        connect(host=os.getenv("MONGODB_URI", "mongodb://localhost:27017/reply_wise"))
        
        from reply_wise.models.user import User
        
        # Check if any user exists
        if User.objects.count() == 0:
            user = User(
                email="test@replywise.com",
                name="Test User",
                password="test123"  # This should be hashed in real scenario
            )
            user.save()
            print(f"✅ Test user created: {user.email}")
            return str(user.id)
        else:
            user = User.objects.first()
            print(f"✅ User exists: {user.email}")
            return str(user.id)
            
    except Exception as e:
        print(f"⚠️  Could not create test user: {str(e)}")
        return None

def run_quick_test():
    """Run a quick integration test"""
    print("\n🧪 Running quick test...")
    
    try:
        from dotenv import load_dotenv
        load_dotenv()
        
        from mongoengine import connect
        connect(host=os.getenv("MONGODB_URI", "mongodb://localhost:27017/reply_wise"))
        
        from reply_wise.models.user import User
        from reply_wise.models.gmail_token import GmailToken
        
        # Check users
        user_count = User.objects.count()
        token_count = GmailToken.objects.count()
        
        print(f"📊 Database stats:")
        print(f"  Users: {user_count}")
        print(f"  Gmail tokens: {token_count}")
        
        if token_count > 0:
            print("\n🔗 Connected Gmail accounts:")
            tokens = GmailToken.objects()
            for token in tokens:
                user_email = token.user.email if token.user else "Unknown"
                print(f"  • {user_email} (expires: {token.expiry})")
        else:
            print("\n⚠️  No Gmail accounts connected")
            print("   Connect at: http://localhost:8000/email/gmail/connect")
            
        return token_count > 0
        
    except Exception as e:
        print(f"❌ Test failed: {str(e)}")
        return False

def provide_next_steps(gmail_connected=False):
    """Provide next steps based on current state"""
    print("\n🎯 NEXT STEPS")
    print("=" * 60)
    
    if not gmail_connected:
        print("""
1. UPDATE .ENV FILE:
   - Open .env file
   - Replace Google credentials with your actual ones
   - Get from: https://console.cloud.google.com/

2. START MONGODB:
   - Open MongoDB Compass
   - Or run: mongod (in separate terminal)

3. START SERVER:
   python app.py
   OR
   uvicorn app:app --reload --port 8000

4. CONNECT GMAIL:
   Open browser to: http://localhost:8000/email/gmail/connect

5. TEST:
   python comprehensive_gmail_test.py
""")
    else:
        print("""
✅ Gmail is already connected!

1. TEST EMAIL FETCH:
   curl -H "Authorization: Bearer YOUR_TOKEN" \\
        http://localhost:8000/email/gmail/emails

2. SEND TEST EMAIL:
   curl -X POST -H "Authorization: Bearer YOUR_TOKEN" \\
        -H "Content-Type: application/json" \\
        -d '{"to_email":"test@example.com","subject":"Test","body":"Hello"}' \\
        http://localhost:8000/email/gmail/send

3. CHECK STATUS:
   curl -H "Authorization: Bearer YOUR_TOKEN" \\
        http://localhost:8000/email/gmail/status
""")

def main():
    """Main setup function"""
    print("🔧 REPLYWISE SETUP & TEST")
    print("=" * 60)
    
    # Setup environment
    env_ok = setup_environment()
    
    # Check dependencies
    deps_ok = check_dependencies()
    
    # Check MongoDB
    mongo_ok = check_mongodb()
    
    # Create test user
    user_id = create_test_user()
    
    # Run quick test
    if mongo_ok:
        gmail_connected = run_quick_test()
    else:
        gmail_connected = False
    
    # Provide next steps
    provide_next_steps(gmail_connected)
    
    print("\n" + "=" * 60)
    print("📋 SUMMARY:")
    print(f"  Environment: {'✅ Ready' if env_ok else '⚠️ Needs update'}")
    print(f"  Dependencies: {'✅ Installed' if deps_ok else '❌ Missing'}")
    print(f"  MongoDB: {'✅ Running' if mongo_ok else '❌ Not running'}")
    print(f"  Gmail: {'✅ Connected' if gmail_connected else '❌ Not connected'}")

if __name__ == "__main__":
    # Add current directory to path
    sys.path.insert(0, str(Path(__file__).parent))
    
    try:
        main()
    except Exception as e:
        print(f"❌ Error: {str(e)}")
        import traceback
        traceback.print_exc()