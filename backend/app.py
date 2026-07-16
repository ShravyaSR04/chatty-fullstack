"""
app.py
------
FastAPI backend for the Claude-inspired chatbot.

Responsibilities:
  1. Expose a POST /chat endpoint that accepts the full conversation
     history from the frontend and returns the AI's reply.
  2. Talk to an LLM through the OpenAI-compatible Chat Completions API.
     Because many providers (OpenAI, Groq, Together, local Ollama, etc.)
     implement this same API shape, you can point this backend at almost
     any of them just by changing the .env values - no code changes needed.
  3. Handle errors (missing key, network issues, rate limits) gracefully
     and return clean JSON error responses instead of crashing.

Run locally with:
    pip install -r requirements.txt
    uvicorn app:app --reload
"""

import os
import time
import logging
from typing import List, Literal

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from dotenv import load_dotenv
from openai import OpenAI, APIError, APIConnectionError, RateLimitError, AuthenticationError

# ---------------------------------------------------------------------------
# Setup
# ---------------------------------------------------------------------------

load_dotenv()  # reads variables from a local .env file if present

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("chatbot-backend")

# Environment configuration -------------------------------------------------
# LLM_API_KEY   - your provider's API key
# LLM_BASE_URL  - override to point at a different OpenAI-compatible provider
#                 (e.g. https://api.groq.com/openai/v1, http://localhost:11434/v1 for Ollama)
# LLM_MODEL     - which model to call
LLM_API_KEY = os.getenv("LLM_API_KEY", "")
LLM_BASE_URL = os.getenv("LLM_BASE_URL") or None  # None => OpenAI's default endpoint
LLM_MODEL = os.getenv("LLM_MODEL", "gpt-4o-mini")

SYSTEM_PROMPT = (
    "You are a helpful, friendly AI assistant in a chat app. "
    "Format answers with Markdown when useful (headings, lists, tables, "
    "and fenced code blocks with a language tag)."
)

client: OpenAI | None = None
if LLM_API_KEY:
    client = OpenAI(api_key=LLM_API_KEY, base_url=LLM_BASE_URL)
else:
    logger.warning(
        "LLM_API_KEY is not set. The /chat endpoint will return a clear "
        "error until you add a key to backend/.env"
    )

# ---------------------------------------------------------------------------
# FastAPI app
# ---------------------------------------------------------------------------

app = FastAPI(title="Claude-Inspired Chatbot API", version="1.0.0")

# Allow the React dev server (and any other origin during local dev) to call this API.
# In production, replace "*" with your actual frontend domain.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Request / response models
# ---------------------------------------------------------------------------

class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    # The frontend sends the *entire* conversation so far, so the backend
    # stays stateless and simple - no session storage needed for a demo app.
    messages: List[ChatMessage] = Field(..., min_length=1)


class ChatResponse(BaseModel):
    reply: str
    model: str
    response_time_ms: int


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@app.get("/")
def health_check():
    """Simple health check so you can confirm the server is running."""
    return {"status": "ok", "service": "chatbot-backend"}


@app.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    """
    Accepts the full chat history and returns the next AI reply.

    The conversation history (list of {role, content}) is forwarded to the
    LLM as-is, prefixed with a system prompt, so the model has full context
    of everything said so far in the session.
    """
    if client is None:
        raise HTTPException(
            status_code=500,
            detail=(
                "Server is missing LLM_API_KEY. Add it to backend/.env "
                "and restart the server."
            ),
        )

    # Build the message list the LLM API expects.
    llm_messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    llm_messages.extend({"role": m.role, "content": m.content} for m in request.messages)

    start = time.time()
    try:
        completion = client.chat.completions.create(
            model=LLM_MODEL,
            messages=llm_messages,
            temperature=0.7,
            max_tokens=1024,
        )
        reply_text = completion.choices[0].message.content or ""

    except AuthenticationError:
        logger.error("LLM authentication failed - check LLM_API_KEY")
        raise HTTPException(status_code=401, detail="Invalid LLM API key. Check your .env file.")

    except RateLimitError:
        logger.error("LLM rate limit exceeded")
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please try again shortly.")

    except APIConnectionError:
        logger.error("Could not connect to the LLM provider")
        raise HTTPException(status_code=503, detail="Could not reach the AI provider. Check your network or LLM_BASE_URL.")

    except APIError as e:
        logger.error(f"LLM API error: {e}")
        raise HTTPException(status_code=502, detail="The AI provider returned an error. Please try again.")

    except Exception as e:  # noqa: BLE001 - final safety net so the API never hard-crashes
        logger.exception("Unexpected error while calling the LLM")
        raise HTTPException(status_code=500, detail=f"Unexpected server error: {str(e)}")

    elapsed_ms = int((time.time() - start) * 1000)

    return ChatResponse(reply=reply_text, model=LLM_MODEL, response_time_ms=elapsed_ms)
