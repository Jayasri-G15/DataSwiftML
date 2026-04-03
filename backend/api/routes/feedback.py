import json
import os
import smtplib
import uuid
from datetime import datetime
from email.message import EmailMessage
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from config import settings
from utils.logger import setup_logger

router = APIRouter()
logger = setup_logger(__name__)

FEEDBACK_FILE = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "feedback.json")
MIN_FEEDBACK_MESSAGE_LENGTH = 5


class FeedbackRequest(BaseModel):
    name: str
    email: str
    message: str
    rating: Optional[int] = None
    category: Optional[str] = None


def _send_feedback_email(entry: dict) -> None:
    if not settings.SMTP_USERNAME or not settings.SMTP_PASSWORD:
        raise RuntimeError("SMTP credentials are not configured")

    from_email = settings.SMTP_FROM_EMAIL or settings.SMTP_USERNAME

    msg = EmailMessage()
    msg["Subject"] = f"DataSwiftML Feedback from {entry['name']}"
    msg["From"] = from_email
    msg["To"] = settings.FEEDBACK_TO_EMAIL
    msg.set_content(
        "\n".join(
            [
                f"Feedback ID: {entry['id']}",
                f"Timestamp: {entry['timestamp']}",
                f"Name: {entry['name']}",
                f"Email: {entry['email']}",
                f"Category: {entry.get('category') or 'general'}",
                f"Rating: {entry.get('rating') if entry.get('rating') is not None else 'N/A'}",
                "",
                "Message:",
                entry["message"],
            ]
        )
    )

    with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT, timeout=20) as server:
        if settings.SMTP_USE_TLS:
            server.starttls()
        server.login(settings.SMTP_USERNAME, settings.SMTP_PASSWORD)
        server.send_message(msg)


@router.post("")
async def submit_feedback(feedback: FeedbackRequest):
    if len(feedback.message.strip()) < MIN_FEEDBACK_MESSAGE_LENGTH:
        raise HTTPException(
            status_code=400,
            detail=f"Message must be at least {MIN_FEEDBACK_MESSAGE_LENGTH} characters",
        )

    entry = {
        "id": str(uuid.uuid4()),
        "name": feedback.name,
        "email": feedback.email,
        "message": feedback.message,
        "category": feedback.category,
        "rating": feedback.rating,
        "timestamp": datetime.utcnow().isoformat(),
    }

    existing = []
    if os.path.exists(FEEDBACK_FILE):
        try:
            with open(FEEDBACK_FILE, "r") as f:
                existing = json.load(f)
        except Exception:
            existing = []

    existing.append(entry)
    with open(FEEDBACK_FILE, "w") as f:
        json.dump(existing, f, indent=2)

    email_sent = True
    try:
        _send_feedback_email(entry)
    except Exception as exc:
        email_sent = False
        logger.exception(f"Feedback email send failed: {exc}")

    logger.info(f"Feedback from {feedback.email}")
    return {
        "message": "Thank you for your feedback!",
        "id": entry["id"],
        "email_sent": email_sent,
    }
