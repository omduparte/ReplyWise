import os
from langchain_mistralai import ChatMistralAI
from langchain_core.messages import HumanMessage
from dotenv import load_dotenv

load_dotenv()

# Initialize Mistral LLM once (global, reused)
llm = ChatMistralAI(
    model="mistral-small",
    temperature=0.3,
    api_key=os.getenv("MISTRAL_API_KEY")
)


def generate_email_reply(data):
    """
    Generate an automated email reply using AI.
    Supports BOTH:
    - API calls (Pydantic model)
    - Automation calls (dict)
    """

    # -------- NORMALIZE INPUT (CRITICAL FIX) --------
    agent_id = data.agent_id if hasattr(data, "agent_id") else data["agent_id"]
    sender = data.sender if hasattr(data, "sender") else data["sender"]
    subject = data.subject if hasattr(data, "subject") else data["subject"]
    body = data.body if hasattr(data, "body") else data["body"]
    # ------------------------------------------------

    agent_role = agent_id.lower()

    # Tone selection logic
    if "support" in agent_role:
        tone = "polite and apologetic customer support"
    elif "sales" in agent_role:
        tone = "professional and persuasive sales"
    else:
        tone = "professional and neutral"

    prompt = f"""
You are an AI email assistant.

Write a {tone} email reply for the following email.

Sender: {sender}
Subject: {subject}

Email Body:
{body}

Reply:
"""

    response = llm.invoke([
        HumanMessage(content=prompt)
    ])

    return {
        "agent_id": agent_id,
        "generated_reply": response.content
    }
