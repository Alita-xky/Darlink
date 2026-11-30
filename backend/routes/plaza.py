from fastapi import APIRouter
from pydantic import BaseModel, Field

import crud

router = APIRouter(prefix="/api/plaza")


class PlazaClickRequest(BaseModel):
    id: str = Field(..., min_length=1, max_length=128)
    type: str = Field(..., min_length=1, max_length=32)
    name: str = Field(default="", max_length=256)
    meta: str = Field(default="", max_length=512)


def _real_card(item: dict) -> dict:
    listing = item["listing"]
    public = listing.get("public_card") or {}
    return {
        "id": listing.get("profile_id") or f"user-{item['user_id']}",
        "type": "user_twin",
        "category": listing.get("category") or "social",
        "name": public.get("name") or "Campus Twin",
        "title": public.get("title") or "",
        "body": public.get("body") or "",
        "tags": public.get("tags") or [],
        "initials": public.get("initials") or "DT",
        "colors": public.get("colors") or ["#6f5092", "#fcaad6"],
        "avatar": public.get("avatar") or "",
    }


@router.get("/feed")
async def plaza_feed(user_token: str = ""):
    real_rows = crud.list_published_plaza_users()
    real_users = [_real_card(item) for item in real_rows]
    viewer = crud.get_user_by_token(user_token.strip()) if user_token.strip() else None
    if viewer:  # nobody needs to meet themselves on the plaza
        mine = f"user-{viewer.id}"
        real_users = [u for u in real_users if u.get("id") != mine and not str(u.get("id", "")).startswith(mine + "-")]
        try:  # how close each card is to the viewer: shared answers and shared interests
            import re as _re
            import tongpin
            uid_of = {u["id"]: int(_re.match(r"user-(\d+)", str(u["id"])).group(1)) for u in real_users if _re.match(r"user-(\d+)", str(u["id"]))}
            notes = tongpin.plaza_annotations(viewer.id, list(uid_of.values()))
            for u in real_users:
                u.update(notes.get(uid_of.get(u["id"]), {}))
        except Exception:
            pass
    return {"ok": True, "real_users": real_users, "demo_users": []}


@router.get("/leaderboard")
async def plaza_leaderboard(limit: int = 3):
    limit = max(1, min(int(limit or 3), 20))
    # only twins that are still on the plaza (unpublished or deleted accounts drop out)
    items = [i for i in crud.get_plaza_leaderboard(limit * 4)
             if i.get("type") != "user_twin" or crud.get_plaza_card_by_profile_id(i.get("id", ""))][:limit]
    return {"ok": True, "items": items}


@router.post("/click")
async def plaza_click(req: PlazaClickRequest):
    allowed_types = {"user_twin", "celebrity", "module"}
    item_type = (req.type or "").strip()
    item_id = (req.id or "").strip()
    if item_type not in allowed_types or not item_id:
        return {"ok": False, "reason": "invalid_item"}
    name, meta, trusted = req.name or "", req.meta or "", False
    if item_type == "user_twin":
        # names of real users come from their own card, never from the click payload
        card = crud.get_plaza_card_by_profile_id(item_id)
        if not card:
            return {"ok": False, "reason": "invalid_item"}
        public = card.get("public_card") or {}
        name = public.get("name") or card.get("twinName") or ""
        trusted = True
    row = crud.increment_plaza_click(item_type, item_id, name, meta, overwrite=trusted)
    return {"ok": True, "item": row}


@router.get("/card/{profile_id}")
async def plaza_card(profile_id: str):
    card = crud.get_plaza_card_by_profile_id(profile_id)
    if not card:
        return {"ok": False, "reason": "not_found"}
    public = card.get("public_card") or {}
    user_id = card.get("user_id")
    onboarding_bundle = crud.get_onboarding_profile_by_user_id(user_id) if user_id else None
    onboarding = (onboarding_bundle or {}).get("onboarding") or {}
    questionnaire = onboarding.get("questionnaire") or {}
    intent = card.get("intent") or onboarding.get("intent") or card.get("category") or "social"
    sync_key = {"study": "studySync", "social": "socialSync", "romance": "romanceSync"}.get(intent, "socialSync")
    step3_sync = onboarding.get("step3_sync") or questionnaire.get(sync_key) or {}
    return {
        "ok": True,
        "profile_id": card["profile_id"],
        "category": card.get("category") or intent,
        "name": public.get("name") or card.get("twinName"),
        "title": public.get("title") or "",
        "body": public.get("body") or "",
        "tags": public.get("tags") or [],
        "initials": public.get("initials") or "DT",
        "colors": public.get("colors") or ["#6f5092", "#fcaad6"],
        "avatar": public.get("avatar") or "",
        "cards": card.get("cards") or onboarding.get("cards") or [],
        "school": card.get("school"),
        "grade": card.get("grade"),
        "majorDirection": card.get("majorDirection"),
        "nickname": card.get("nickname"),
        "twinName": card.get("twinName"),
        "intent": intent,
    }
