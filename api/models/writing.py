from pydantic import BaseModel, Field
from typing import Optional, List, Literal


class StartWritingRequest(BaseModel):
    card_id:                  str
    word:                     str
    definition:               str
    session_id:               Optional[str] = None
    is_first_word_in_session: bool = True


class SubmitWritingRequest(BaseModel):
    thread_id: str
    user_text: str = Field(max_length=2000)


class ActionRequest(BaseModel):
    thread_id: str
    action: Literal["try_again", "master_challenge", "next_word"]
