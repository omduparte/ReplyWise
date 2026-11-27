# ReplyWise - System Architecture Design

## 📋 Project Overview

**ReplyWise** is an AI-powered email automation platform that helps users compose intelligent replies to emails using AI assistance. It combines modern web technologies with advanced AI/ML capabilities to provide smart email management.

---

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (Frontend)                      │
│  React + Vite + Tailwind CSS (Port: 5173)                       │
│  - User Authentication & Authorization                           │
│  - Email Management UI                                           │
│  - Email Composition & Reply Interface                           │
│  - Chat Bot Integration                                          │
│  - User Profile & Settings                                       │
└─────────────────────────────────────────────────────────────────┘
                              ↕
                    HTTP/REST API (CORS)
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                    API LAYER (Backend)                           │
│  FastAPI (Port: 8000)                                           │
│  - Routers: Auth, Email, Chat, Compose, User                   │
│  - Middleware: JWT Auth, CORS, Exception Handling              │
│  - WebSocket Support                                            │
│  - OAuth 2.0 Integration (Gmail)                               │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                   SERVICE LAYER (Business Logic)                │
│  - Gmail Service (Reader, Sender, Auth)                         │
│  - Email Service                                                 │
│  - User Service                                                  │
│  - ChatBot Service                                               │
│  - Auto Reply Service                                            │
│  - Pinecone Service (AI Embeddings)                             │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                   DATA ACCESS LAYER                              │
│  - MongoDB Repository (Email, User, Drafts)                     │
│  - MongoEngine ORM                                               │
└─────────────────────────────────────────────────────────────────┘
                              ↕
┌─────────────────────────────────────────────────────────────────┐
│                    DATABASE LAYER                               │
│  MongoDB (NoSQL Database)                                        │
│  - Collections: user, email, draft, oauth_state, gmail_token   │
└─────────────────────────────────────────────────────────────────┘
                              
         ┌──────────────────────────────────────────┐
         │      EXTERNAL SERVICES & APIs            │
         ├──────────────────────────────────────────┤
         │ • Google Gmail API                       │
         │ • Google OAuth 2.0                       │
         │ • Pinecone Vector DB (AI embeddings)     │
         │ • Mistral AI (Response generation)       │
         │ • LangChain (AI/ML framework)            │
         └──────────────────────────────────────────┘
```

---

## 🗂️ Directory Structure & Components

### **Backend Structure**

```
reply_wise/
├── routers/              # API Endpoints
│   ├── auth.py          # Authentication (signup, login, check-email)
│   ├── email.py         # Email retrieval & Gmail OAuth
│   ├── email_action.py  # Email actions (read, star, delete, mark)
│   ├── email_index.py   # Email indexing & search
│   ├── compose.py       # Email composition
│   ├── chat_bot.py      # ChatBot conversation endpoints
│   ├── chat_bot_files.py # File management for ChatBot
│   ├── user.py          # User profile management
│   └── gmail_enhanced.py # Enhanced Gmail operations
│
├── services/            # Business Logic & External Integrations
│   ├── gmail_auth.py    # Google OAuth flow, token management
│   ├── gmail_service.py # Gmail API operations
│   ├── gmail_reader.py  # Email reading & parsing
│   ├── gmail_sender.py  # Email sending functionality
│   ├── email_service.py # Email processing & storage
│   ├── user_service.py  # User operations
│   ├── chat_bot_service.py    # ChatBot AI logic
│   ├── chat_bot_files_service.py # ChatBot file handling
│   ├── auto_reply.py    # Auto-reply generation
│   └── pinecone_service.py # Vector storage & AI embeddings
│
├── models/              # Data Models & Schemas
│   ├── schemas.py       # MongoDB User schema with fields:
│   │                    # - name, email, password
│   │                    # - company, designation, industry
│   │                    # - communication_style, preferred_tone
│   │                    # - gmail_connected, gmail_tokens
│   ├── email.py         # Email model
│   ├── draft.py         # Draft email model
│   ├── gmail_token.py   # Gmail token storage
│   ├── oauth_state.py   # OAuth state management
│   └── dto.py           # Data Transfer Objects
│
├── database/            # Data Access Layer
│   ├── mongodb.py       # MongoDB connection & initialization
│   └── email_repo.py    # Email repository operations
│
├── config/              # Configuration
│   ├── mongodb.py       # Database configuration
│   ├── constants.py     # Application constants
│   └── __init__.py
│
├── utils/               # Utility Functions
│   ├── jwt.py           # JWT token creation & validation
│   ├── exception.py     # Custom exception handling
│   ├── cors.py          # CORS configuration
│   ├── helper.py        # Helper functions
│   └── processor.py     # Background processing
│
├── workers/             # Background Jobs
│   └── gmail_sync.py    # Email synchronization worker
│
├── app.py               # FastAPI application entry point
└── requirements.txt     # Python dependencies
```

### **Frontend Structure**

```
frontend/replywise-frontend/src/
├── pages/               # Page Components
│   ├── Home.jsx        # Landing page
│   ├── Login.jsx       # Login page
│   ├── Signup.jsx      # Registration page
│   ├── Dashboard.jsx   # Main dashboard
│   ├── Inbox.jsx       # Email inbox view
│   ├── Sent.jsx        # Sent emails view
│   ├── Drafts.jsx      # Draft emails view
│   ├── ConnectGmail.jsx  # Gmail connection
│   ├── GmailCallback.jsx  # OAuth callback handler
│   ├── EmailDetail.jsx   # Email detail view
│   ├── ReplyInterface.jsx # Reply composition
│   ├── ComposeEmail.jsx   # New email composition
│   ├── Profile.jsx      # User profile
│   └── Settings.jsx     # User settings
│
├── components/          # Reusable Components
│   ├── Navbar.jsx      # Navigation bar
│   ├── EmailCard.jsx   # Email list card
│   ├── EmailInterface.jsx # Email display
│   ├── Loader.jsx      # Loading indicator
│   ├── ProtectedRoute.jsx # Route protection
│   └── PrivateRoute.jsx  # Private route wrapper
│
├── hooks/               # React Hooks
│   └── useAuth.jsx     # Authentication hook
│
├── services/            # API Services
│   ├── api.js          # Axios instance & API calls
│   └── auth.js         # Authentication services
│
├── app/                 # App Setup
│   ├── routes.jsx      # Route configuration
│   └── ProtectedRoute.jsx
│
├── App.jsx             # Root component
├── main.jsx            # React entry point
├── index.css           # Global styles
│
└── styles/
    └── email.css       # Email component styles
```

---

## 🔄 Data Flow Architecture

### **1. User Authentication Flow**

```
User (Frontend)
    ↓
[Login/Signup Page]
    ↓
POST /auth/login or /auth/signup
    ↓
[Auth Router]
    ↓
[User Service]
    ↓
[MongoDB - User Collection]
    ↓
JWT Token Generated
    ↓
[Frontend stores token in localStorage]
    ↓
Frontend redirected to Dashboard
```

### **2. Email Synchronization Flow**

```
User clicks "Connect Gmail"
    ↓
[ConnectGmail Component]
    ↓
GET /email/gmail/connect (redirects to Google OAuth)
    ↓
User authorizes ReplyWise
    ↓
Google redirects to /email/gmail/callback
    ↓
[Gmail Auth Service - exchange_code_for_tokens]
    ↓
Tokens stored in User document (gmail_tokens)
    ↓
gmail_connected = true
    ↓
[Gmail Reader Service fetches emails]
    ↓
Emails stored in MongoDB
    ↓
[EmailCard components render emails]
```

### **3. Email Reply Generation Flow**

```
User opens email and clicks "Reply"
    ↓
[ReplyInterface Component]
    ↓
GET /email/{email_id}
    ↓
[Email Service returns email details]
    ↓
User clicks "Generate Reply"
    ↓
POST /compose/generate-reply (with email context)
    ↓
[Chat Bot Service processes request]
    ↓
[Pinecone Service - retrieve similar emails]
    ↓
[Mistral AI - generate personalized reply]
    ↓
AI-generated reply returned to frontend
    ↓
[User can edit/refine the reply]
    ↓
POST /email/send
    ↓
[Gmail Sender Service]
    ↓
Email sent via Gmail API
    ↓
Confirmation returned to frontend
```

### **4. Email Processing & Indexing**

```
Gmail Inbox
    ↓ (Gmail Reader Service)
    ↓
[Extract email metadata & content]
    ↓
MongoDB Storage (Email Collection)
    ↓
[Email Index Service]
    ↓
Generate embeddings via LangChain + Mistral
    ↓
Store vectors in Pinecone
    ↓
Enable semantic search & similarity matching
    ↓
Used for reply generation based on similar emails
```

---

## 🛠️ Technology Stack

### **Backend**
| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | FastAPI | Fast, modern web framework with async support |
| **Server** | Uvicorn | ASGI server for FastAPI |
| **Database** | MongoDB | NoSQL document database |
| **ORM** | MongoEngine | Python ODM for MongoDB |
| **Authentication** | JWT + Bcrypt | Token-based auth + password hashing |
| **API Auth** | OAuth 2.0 | Google OAuth for Gmail integration |
| **AI/ML** | LangChain + Mistral | AI framework and LLM for reply generation |
| **Vector DB** | Pinecone | Semantic search & embeddings storage |
| **Email API** | Google Gmail API | Email reading/sending |

### **Frontend**
| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Framework** | React 19 | UI component library |
| **Build Tool** | Vite | Fast build tool and dev server |
| **Styling** | Tailwind CSS | Utility-first CSS framework |
| **Routing** | React Router v6 | Client-side routing |
| **HTTP Client** | Axios | Promise-based HTTP client |
| **Notifications** | React Toastify | Toast notifications |
| **Auth** | JWT (localStorage) | Client-side authentication |

### **Infrastructure**
| Component | Technology |
|-----------|-----------|
| **Runtime** | Python 3.11 |
| **Package Manager** | pip + npm |
| **Environment** | .env (dotenv) |
| **Deployment** | TBD (Uvicorn ready) |

---

## 🗄️ Database Schema

### **MongoDB Collections**

#### **1. User Collection**
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  phone_number: String,
  
  // Profile Information
  designation: String (MANAGER, DEVELOPER, SALES, etc.),
  company: String,
  industry: String (TECHNOLOGY, FINANCE, etc.),
  
  // Communication Preferences
  communication_style: String (FORMAL, CASUAL, TECHNICAL, FRIENDLY),
  preferred_tone: String (PROFESSIONAL, CONVERSATIONAL, etc.),
  
  // Legacy Fields
  company_name: String,
  status: String (ACTIVE),
  role: String (KNOWLEDGE_OWNER),
  product: String (KNOWLEDGE_MANAGER),
  
  // Gmail Integration
  gmail_connected: Boolean,
  gmail_tokens: {
    access_token: String,
    refresh_token: String,
    expires_in: Number,
    token_type: String
  },
  
  // Timestamps
  created_at: DateTime,
  updated_at: DateTime
}
```

#### **2. Email Collection**
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (references User),
  gmail_message_id: String (unique),
  from: String,
  to: [String],
  subject: String,
  body: String,
  html_body: String,
  
  status: String (read, unread, archived, deleted),
  labels: [String],
  starred: Boolean,
  
  received_at: DateTime,
  processed_at: DateTime,
  
  // AI/ML metadata
  embedding: [Float] (Pinecone reference),
  summarization: String,
  
  attachments: [
    {
      filename: String,
      mime_type: String,
      file_id: String
    }
  ]
}
```

#### **3. Draft Collection**
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (references User),
  parent_email_id: ObjectId (references Email),
  
  to: String,
  subject: String,
  body: String,
  
  status: String (draft, sent),
  created_at: DateTime,
  updated_at: DateTime,
  
  ai_generated: Boolean,
  generation_model: String (e.g., "mistral-large")
}
```

#### **4. GmailToken Collection**
```javascript
{
  _id: ObjectId,
  user_id: ObjectId (references User),
  
  access_token: String,
  refresh_token: String,
  token_type: String,
  expires_in: Number,
  expires_at: DateTime,
  
  scope: String,
  created_at: DateTime,
  updated_at: DateTime
}
```

#### **5. OAuthState Collection**
```javascript
{
  _id: ObjectId,
  state: String (unique),
  user_id: ObjectId,
  created_at: DateTime,
  expires_at: DateTime
}
```

---

## 🔐 Security Architecture

### **Authentication & Authorization**
- **Login**: Email + Password → Bcrypt hashing → MongoDB verification
- **Token Generation**: JWT tokens with user_id and email claims
- **Token Validation**: JWT middleware on all protected routes
- **Refresh Mechanism**: OAuth token refresh for Gmail API

### **Protected Routes**
```
Exempt Routes (Public):
- /auth/signup, /auth/login, /auth/check-email
- /email/gmail/connect, /email/gmail/callback
- /docs, /openapi.json, /redoc
- /health

Protected Routes (Require JWT):
- /email/* (except connect/callback)
- /user/*
- /chat/*
- /compose/*
```

### **CORS Policy**
- Allowed Origins: `localhost:5173` (frontend) + `localhost:3000`
- Allowed Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS
- Credentials: Enabled (for cookies if needed)

---

## 📡 API Endpoints Overview

### **Authentication Router** (`/auth`)
```
POST   /auth/signup              # User registration
POST   /auth/login               # User login
POST   /auth/check-email         # Check email availability
GET    /auth/options             # Auth options
```

### **Email Router** (`/email`)
```
GET    /email/gmail/connect      # Initiate Gmail OAuth
GET    /email/gmail/callback     # OAuth callback handler
GET    /email/inbox              # Fetch inbox emails
GET    /email/{email_id}         # Get email details
POST   /email/send               # Send email
POST   /email/draft              # Create draft
```

### **Email Action Router** (`/email/action`)
```
POST   /email/action/mark-read   # Mark as read
POST   /email/action/star        # Star email
POST   /email/action/delete      # Delete email
```

### **Compose Router** (`/compose`)
```
POST   /compose/generate-reply   # AI reply generation
POST   /compose/save-draft       # Save draft
```

### **ChatBot Router** (`/chat`)
```
POST   /chat/message             # Send chat message
GET    /chat/history             # Get chat history
```

### **User Router** (`/user`)
```
GET    /user/profile             # Get user profile
PUT    /user/profile             # Update profile
GET    /user/preferences         # Get preferences
```

---

## 🚀 Deployment Considerations

### **Environment Variables Required**
```
# Authentication
GOOGLE_CLIENT_ID=<google_oauth_client_id>
GOOGLE_CLIENT_SECRET=<google_oauth_secret>
GOOGLE_REDIRECT_URI=http://localhost:8000/email/gmail/callback
JWT_SECRET_KEY=<your_jwt_secret>

# Database
MONGODB_URI=<mongodb_connection_string>
MONGODB_DB=replywise_db

# AI/ML Services
PINECONE_API_KEY=<pinecone_api_key>
PINECONE_ENV=<pinecone_environment>
PINECONE_INDEX=<pinecone_index_name>
MISTRAL_API_KEY=<mistral_api_key>

# Frontend
FRONTEND_URL=http://localhost:5173
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# Backend
ALLOWED_HOSTS=localhost,127.0.0.1
```

### **Development Setup**
1. Backend: `uvicorn reply_wise.app:app --reload`
2. Frontend: `npm run dev` (runs on port 5173)
3. MongoDB: Local or Atlas URI

### **Production Deployment**
- Use environment-specific configurations
- Store secrets in secure vault (e.g., AWS Secrets Manager)
- Enable HTTPS
- Implement rate limiting
- Set up monitoring & logging

---

## 🔄 Data Processing Pipeline

### **Email Ingestion Pipeline**
```
Gmail Account
    ↓
Gmail API (Reader)
    ↓
Email Extraction (Subject, Body, Attachments)
    ↓
MongoDB Storage
    ↓
Text Processing (LangChain)
    ↓
Generate Embeddings (Mistral)
    ↓
Store in Pinecone (Vector DB)
    ↓
Enable Semantic Search & Similarity
```

### **Reply Generation Pipeline**
```
User selects email to reply
    ↓
Retrieve email context & metadata
    ↓
Query Pinecone for similar emails
    ↓
Combine with user preferences:
   - Communication style
   - Tone preference
   - Company/Industry context
    ↓
Call Mistral LLM for reply generation
    ↓
Post-processing & formatting
    ↓
Present to user for review/editing
    ↓
User approves & sends via Gmail API
```

---

## 🔌 External Service Integrations

### **Google Gmail API**
- **Purpose**: Read emails, send emails, manage labels
- **Auth**: OAuth 2.0 with refresh token flow
- **Scopes**: Gmail read/write, user info
- **Integration Points**: `gmail_reader.py`, `gmail_sender.py`, `gmail_service.py`

### **Pinecone Vector Database**
- **Purpose**: Store email embeddings for semantic search
- **Use Cases**: 
  - Find similar emails for context
  - Semantic search across inbox
  - ML-based email clustering
- **Integration**: `pinecone_service.py`, `email_index.py`

### **Mistral AI LLM**
- **Purpose**: Generate intelligent email replies
- **Model**: Mistral-large (or configurable)
- **Integration**: `chat_bot_service.py`, `auto_reply.py`
- **Prompt Engineering**: Incorporates user preferences + email context

---

## 📊 System Scalability Considerations

| Component | Scalability Approach |
|-----------|----------------------|
| **API** | Horizontal scaling via load balancer + multiple Uvicorn instances |
| **Database** | MongoDB sharding for large datasets |
| **AI Processing** | Async task queue (Celery) for email processing |
| **File Storage** | S3 or cloud storage for attachments |
| **Vector DB** | Pinecone handles scale automatically |
| **Frontend** | CDN for static assets, lazy loading |

---

## 🔧 Development Workflow

### **Adding New Features**
1. Create router in `routers/` for endpoint definition
2. Implement service logic in `services/`
3. Update MongoDB models if needed in `models/`
4. Update frontend components in `frontend/src/`
5. Test endpoints using FastAPI docs (`/docs`)
6. Test UI in Vite dev server

### **Database Migrations**
- Use MongoEngine schema updates
- Backward compatibility for legacy fields

### **Testing**
- Test files: `test_*.py` scripts provided
- Test endpoints: `test_backend.py`
- Test Gmail integration: `test_gmail_integration_final.py`

---

## ✅ Summary

**ReplyWise** is a modern, scalable AI-powered email platform with:
- ✅ Clean separation of concerns (routers → services → models)
- ✅ Secure authentication (JWT + OAuth 2.0)
- ✅ Real-time email synchronization
- ✅ AI-powered intelligent reply generation
- ✅ Semantic search via vector embeddings
- ✅ User preference personalization
- ✅ Production-ready FastAPI backend
- ✅ Modern React/Vite frontend
- ✅ NoSQL database flexibility (MongoDB)
- ✅ Extensible service architecture

This architecture supports current features and is designed for easy maintenance, testing, and future scaling.
