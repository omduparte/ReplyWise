# test_mistral.py
import os
import sys
from pathlib import Path

print("=" * 50)
print("MISTRAL API KEY DIAGNOSTIC")
print("=" * 50)

# Check current directory
print(f"Current directory: {os.getcwd()}")

# Check if .env exists
env_path = Path('.env')
print(f".env exists: {env_path.exists()}")
if env_path.exists():
    print(f".env absolute path: {env_path.absolute()}")
    
    # Read the file and look for MISTRAL_API_KEY
    with open(env_path, 'r') as f:
        content = f.read()
        if 'MISTRAL_API_KEY' in content:
            print("✓ MISTRAL_API_KEY found in .env file")
            
            # Extract the value (simple parsing)
            for line in content.split('\n'):
                if 'MISTRAL_API_KEY' in line and not line.strip().startswith('#'):
                    print(f"  Line: {line}")
        else:
            print("✗ MISTRAL_API_KEY NOT found in .env file")
else:
    print("✗ .env file not found")

print("\n" + "=" * 50)
print("LOADING WITH DOTENV")
print("=" * 50)

# Try to load with dotenv
from dotenv import load_dotenv
load_dotenv()

# Check environment variables
print(f"MISTRAL_API_KEY from os.getenv: {os.getenv('MISTRAL_API_KEY', 'NOT FOUND')}")
print(f"MISTRAL_MODEL from os.getenv: {os.getenv('MISTRAL_MODEL', 'NOT FOUND')}")

print("\n" + "=" * 50)
print("CHECKING ALL ENVIRONMENT VARIABLES")
print("=" * 50)

# List all environment variables that start with MISTRAL or GOOGLE
for key, value in os.environ.items():
    if key.startswith('MISTRAL') or key.startswith('GOOGLE'):
        print(f"{key}: {value[:20]}..." if value else f"{key}: EMPTY")

print("\n" + "=" * 50)
print("TRYING TO USE MISTRAL CLIENT")
print("=" * 50)

try:
    from mistralai import Mistral
    api_key = os.getenv('MISTRAL_API_KEY')
    if api_key:
        print(f"API Key found (length: {len(api_key)})")
        client = Mistral(api_key=api_key)
        print("✓ Mistral client created successfully")
        
        # Try a simple test
        try:
            response = client.chat.complete(
                model="mistral-tiny",
                messages=[{"role": "user", "content": "Say 'Hello' in one word"}],
                max_tokens=10
            )
            print(f"✓ API call successful: {response.choices[0].message.content}")
        except Exception as e:
            print(f"✗ API call failed: {e}")
    else:
        print("✗ No API key found")
except ImportError:
    print("✗ mistralai package not installed")
except Exception as e:
    print(f"✗ Error: {e}")

print("\n" + "=" * 50)
print("DIAGNOSTIC COMPLETE")
print("=" * 50)