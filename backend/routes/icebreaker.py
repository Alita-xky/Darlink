"""POST /api/icebreaker: let my twin and another student's published twin talk first."""
from fastapi import APIRouter
from pydantic import BaseModel, Field

import crud
import icebreaker

router = APIRouter()


class IcebreakerBody(BaseModel):
    user_token: str = Field(..., max_length=64)
    target_profile_id: str = Field(..., max_length=64)
    lang: str = Field("zhHans", max_length=8)


@router.post("/api/icebreaker")
async def run_icebreaker(req: IcebreakerBody):
    user = crud.get_user_by_token((req.user_token or "").strip())
    if not user:
        return {"ok": False, "reason": "auth_required"}
    other_id = crud.parse_user_profile_id(req.target_profile_id)
    if not other_id or other_id == user.id:
        return {"ok": False, "reason": "bad_target"}
    card = crud.get_plaza_card_by_profile_id(req.target_profile_id)  # only published twins can be used
    if not card:
        return {"ok": False, "reason": "not_found"}
    if not crud.get_onboarding_profile_by_user_id(user.id):
        return {"ok": False, "reason": "profile_not_ready"}
    result = await icebreaker.break_ice(user.id, other_id, req.lang)
    if not result:
        return {"ok": False, "reason": "model_unavailable"}
    return {"ok": True, **result}
