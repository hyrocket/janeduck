"""Run from the repo root: python -m pytest api/tests"""
import sys
import time
import uuid
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).parent.parent))

import index  # noqa: E402
import security  # noqa: E402

SECRET = "test-secret"
USER = "0b7e3c52-6a4f-5c1e-9a57-3f1d2c4b5a69"
# Made by signUserToken(USER, 1_700_000_000_000) in lib/writing/backend.ts with the secret above.
TOKEN_FROM_NEXT = "1700000060.0b7e3c52-6a4f-5c1e-9a57-3f1d2c4b5a69.90cc0f6b83d8b76e785fbcaa4aa7f5cc85c6e770349bcedcd64a6c45c2a53fa4"


@pytest.fixture(autouse=True)
def secret(monkeypatch):
    monkeypatch.setenv("AUTH_SECRET", SECRET)
    monkeypatch.delenv("NEXTAUTH_SECRET", raising=False)


def test_accepts_a_token_made_by_the_next_side():
    assert security.verify_user_token(TOKEN_FROM_NEXT, now=1_700_000_000) == USER


def test_rejects_expired_changed_or_malformed_tokens(monkeypatch):
    assert security.verify_user_token(TOKEN_FROM_NEXT, now=1_700_000_061) is None
    assert security.verify_user_token(TOKEN_FROM_NEXT.replace(USER, str(uuid.uuid4())), now=1_700_000_000) is None
    for bad in ("", "a.b", "a.b.c", "1.2.3.4", "é.é.é"):
        assert security.verify_user_token(bad) is None
    monkeypatch.delenv("AUTH_SECRET")
    assert security.verify_user_token(TOKEN_FROM_NEXT, now=1_700_000_000) is None


@pytest.mark.parametrize("path, body", [
    ("/writing/start", {"card_id": "c", "word": "w", "definition": "d", "user_id": USER}),
    ("/writing/submit", {"thread_id": "t", "user_text": "I am reluctant to go."}),
    ("/writing/action", {"thread_id": "t", "action": "next_word"}),
])
def test_writing_endpoints_need_a_token(path, body):
    client = TestClient(index.fastapi_app)
    assert client.post(path, json=body).status_code == 401
    assert client.post(path, json=body, headers={"Authorization": f"Bearer {TOKEN_FROM_NEXT}"}).status_code == 401
    assert time.time() > 1_700_000_061
