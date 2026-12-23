"""
Who is calling the writing API.

Only the Next.js routes (app/api/writing/*) may call it: they check the login session and send a
short-lived signed token with the user's id. The user id always comes from this token, never from
the request body. The token is made in lib/writing/backend.ts — change both together.
"""
import hashlib
import hmac
import os
import time
import uuid
from typing import Optional

from fastapi import Header, HTTPException


def _secret() -> str:
    return os.environ.get("AUTH_SECRET") or os.environ.get("NEXTAUTH_SECRET") or ""


def verify_user_token(token: str, now: Optional[float] = None) -> Optional[str]:
    """The user id in a valid token, or None."""
    secret = _secret()
    parts = token.split(".")
    if not secret or len(parts) != 3:
        return None
    expires, user_id, signature = parts
    expected = hmac.new(
        secret.encode(), f"janeduck-writing-v1:{expires}.{user_id}".encode(), hashlib.sha256
    ).hexdigest()
    if not hmac.compare_digest(expected.encode(), signature.encode()):
        return None
    try:
        if int(expires) < (time.time() if now is None else now):
            return None
        return str(uuid.UUID(user_id))
    except ValueError:
        return None


async def require_user(authorization: str = Header(default="")) -> str:
    """FastAPI dependency: the signed-in user's id, or 401."""
    scheme, _, token = authorization.partition(" ")
    user_id = verify_user_token(token) if scheme == "Bearer" else None
    if user_id is None:
        raise HTTPException(401, "Not signed in")
    return user_id
