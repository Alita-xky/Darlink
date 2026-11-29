"""POST /api/companion/opener: Xiaoda opens the conversation."""
from typing import Dict, List

from fastapi import APIRouter
from pydantic import BaseModel, Field

import companion
import crud

router = APIRouter()


class OpenerBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    recent: List[Dict[str, str]] = Field(default_factory=list, max_length=20)
    lang: str = Field("zhHans", max_length=8)


@router.post("/api/companion/opener")
async def opener(req: OpenerBody):
    user = crud.get_user_by_token((req.user_token or "").strip())
    if not user:
        return {"ok": False, "reason": "auth_required"}
    text = await companion.opener(user.id, req.recent, req.lang)
    return {"ok": bool(text), "text": text or ""}
