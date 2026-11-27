# test_backend.py
import requests
import json

BASE_URL = "http://localhost:8000"

# Test 1: Check if API is running
print("Testing API connection...")
response = requests.get(f"{BASE_URL}/health")
print(f"Health check: {response.status_code} - {response.json()}")

# Test 2: Try to sign up
print("\nTesting signup...")
signup_data = {
    "name": "Test User",
    "email": "test@example.com",
    "password": "test123",
    "phone_number": "1234567890",
    "designation": "Developer",
    "company": "Test Corp",
    "industry": "Technology",
    "communication_style": "formal",
    "preferred_tone": "professional"
}

response = requests.post(f"{BASE_URL}/auth/signup", json=signup_data)
print(f"Signup: {response.status_code} - {response.json()}")

# Test 3: Try to login
print("\nTesting login...")
login_data = {
    "email": "test@example.com",
    "password": "test123"
}

response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
print(f"Login: {response.status_code} - {response.json()}")