from datetime import datetime, timezone, timedelta

from db import SessionLocal
from models import User, UserProfile, CommunityPost, CommunityLike, CommunityComment


def _iso_utc(value: datetime | None):
    if not value:
        return None
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    else:
        value = value.astimezone(timezone.utc)
    return value.isoformat().replace("+00:00", "Z")


def _clean_avatar_src(src: str | None):
    value = str(src or "").strip()
    if not value:
        return ""
    allowed = (
        value.startswith("/files/")
        or value.startswith("/static/")
        or value.startswith("data:image/")
        or value.startswith("https://")
        or value.startswith("http://")
    )
    if not allowed:
        return ""
    return value[:400000]


def get_user_by_token(user_token: str):
    db = SessionLocal()
    try:
        return db.query(User).filter_by(user_token=user_token).first()
    finally:
        db.close()


def _public_user_summary(db, user_id: int | None):
    if not user_id:
        return {
            "name": "Campus Twin",
            "title": "Campus member",
            "avatar": "DT",
        }
    prof = db.query(UserProfile).filter_by(user_id=user_id).first()
    if not prof or not prof.meta:
        return {
            "name": "Campus Twin",
            "title": "Campus member",
            "avatar": "DT",
        }
    meta = prof.meta or {}
    listing = meta.get("plaza_listing") or {}
    public = listing.get("public_card") or {}
    onboarding = meta.get("onboarding") or {}
    questionnaire = onboarding.get("questionnaire") or {}
    name = onboarding.get("twinName") or public.get("name") or questionnaire.get("nickname") or "Campus Twin"
    initials = public.get("initials") or "".join(part[:1] for part in str(name).split()[:2]).upper() or "DT"
    return {
        "name": name,
        "title": questionnaire.get("school") or public.get("title") or "Campus member",
        "avatar": public.get("avatar") or initials[:2],
    }


def get_public_user_summary(user_id: int | None):
    db = SessionLocal()
    try:
        return _public_user_summary(db, user_id)
    finally:
        db.close()


def _comment_reply_target(db, comment: CommunityComment):
    meta = comment.meta or {}
    reply_id = meta.get("reply_to_comment_id")
    if not reply_id:
        return None
    try:
        reply_id = int(reply_id)
    except (TypeError, ValueError):
        return None
    target = db.query(CommunityComment).filter_by(id=reply_id, post_id=comment.post_id).first()
    if not target:
        return None
    if (target.author_type or "user") == "ai":
        author_name = target.author_name or "AI Twin"
    else:
        author_name = _public_user_summary(db, target.user_id).get("name") or "Campus Twin"
    return {
        "id": target.id,
        "author_name": author_name,
        "author_type": target.author_type or "user",
    }


def _comment_row(db, comment: CommunityComment):
    if (comment.author_type or "user") == "ai":
        author = {
            "name": comment.author_name or "AI Twin",
            "title": comment.author_title or "Community AI",
            "avatar": comment.author_avatar or "AI",
            "badge": comment.badge or "AI",
        }
    elif (comment.author_type or "user") == "twin":
        author = {
            "name": comment.author_name or _public_user_summary(db, comment.user_id).get("name") or "Campus Twin",
            "title": comment.author_title or "Digital twin",
            "avatar": comment.author_avatar or _public_user_summary(db, comment.user_id).get("avatar") or "DT",
            "badge": comment.badge or "Twin",
        }
    else:
        author = _public_user_summary(db, comment.user_id)
    return {
        "id": comment.id,
        "post_id": comment.post_id,
        "body": comment.body,
        "author": author,
        "author_type": comment.author_type or "user",
        "meta": comment.meta or {},
        "reply_to": _comment_reply_target(db, comment),
        "created_at": _iso_utc(comment.created_at),
    }


def _post_row(db, post: CommunityPost, liked_post_ids=None, preview_limit: int = 2, viewer_user_id: int | None = None):
    liked_post_ids = liked_post_ids or set()
    like_count = db.query(CommunityLike).filter_by(post_id=post.id).count()
    comment_count = db.query(CommunityComment).filter_by(post_id=post.id).count()
    preview_comments = (
        db.query(CommunityComment)
        .filter_by(post_id=post.id)
        .order_by(CommunityComment.created_at.desc())
        .limit(preview_limit)
        .all()
    )
    preview_comments = list(reversed(preview_comments))
    author = {
        "name": post.author_name,
        "title": post.author_title,
        "avatar": post.author_avatar,
        "badge": post.badge,
    }
    if post.source == "user" and post.user_id:
        current_author = _public_user_summary(db, post.user_id)
        author["name"] = current_author.get("name") or author["name"]
        author["title"] = current_author.get("title") or author["title"]
        author["avatar"] = current_author.get("avatar") or author["avatar"]
    elif post.source == "twin" and post.user_id:
        current_author = _public_user_summary(db, post.user_id)
        author["name"] = post.author_name or current_author.get("name") or "Campus Twin"
        author["title"] = post.author_title or "Digital twin"
        author["avatar"] = post.author_avatar or current_author.get("avatar") or "DT"
        author["badge"] = post.badge or "Twin"
    return {
        "id": post.id,
        "source": post.source,
        "preset_key": post.preset_key,
        "author": author,
        "body": post.body,
        "tags": post.tags or [],
        "image_url": post.image_url,
        "image_alt": post.image_alt,
        "created_at": _iso_utc(post.created_at),
        "like_count": like_count,
        "comment_count": comment_count,
        "liked": post.id in liked_post_ids,
        "own": bool(viewer_user_id and post.user_id == viewer_user_id),
        "preview_comments": [_comment_row(db, comment) for comment in preview_comments],
    }


def list_community_feed(user_token: str | None = None, limit: int = 30):
    db = SessionLocal()
    try:
        user = db.query(User).filter_by(user_token=user_token).first() if user_token else None
        liked_post_ids = set()
        if user:
            liked_post_ids = {
                row.post_id
                for row in db.query(CommunityLike.post_id).filter_by(user_id=user.id).all()
            }
        # cap what one feed request loads (posts can carry large inline images)
        posts = db.query(CommunityPost).order_by(CommunityPost.created_at.desc()).limit(200).all()
        posts = [p for p in posts if (p.extra or {}).get("vis") != "friends"]

        def sort_key(post):
            ts = post.created_at.timestamp() if post.created_at else 0
            if post.source in ("user", "twin"):
                return (0, -ts)
            return (1, -(post.sort_rank or 0), -ts)

        posts.sort(key=sort_key)
        return [
            _post_row(db, post, liked_post_ids=liked_post_ids, viewer_user_id=user.id if user else None)
            for post in posts[:limit]
        ]
    finally:
        db.close()


def create_community_post(
    user_id: int,
    body: str,
    tags: list[str] | None = None,
    author_avatar_url: str | None = None,
    image_url: str | None = None,
    image_alt: str | None = None,
):
    db = SessionLocal()
    try:
        author = _public_user_summary(db, user_id)
        uploaded_avatar = _clean_avatar_src(author_avatar_url)
        if uploaded_avatar:
            author["avatar"] = uploaded_avatar
        post = CommunityPost(
            source="user",
            user_id=user_id,
            author_name=author["name"],
            author_title=author["title"],
            author_avatar=author["avatar"],
            badge=None,
            body=body,
            tags=tags or [],
            image_url=image_url or None,
            image_alt=image_alt or None,
            sort_rank=0,
        )
        db.add(post)
        db.commit()
        db.refresh(post)
        return _post_row(db, post, liked_post_ids=set(), viewer_user_id=user_id)
    finally:
        db.close()


def create_twin_community_post(
    user_id: int,
    body: str,
    tags: list[str] | None = None,
    author_avatar_url: str | None = None,
):
    db = SessionLocal()
    try:
        author = _public_user_summary(db, user_id)
        uploaded_avatar = _clean_avatar_src(author_avatar_url)
        if uploaded_avatar:
            author["avatar"] = uploaded_avatar
        post = CommunityPost(
            source="twin",
            user_id=user_id,
            author_name=author["name"],
            author_title=author.get("title") or "Digital twin",
            author_avatar=author["avatar"],
            badge="Twin",
            body=(body or "").strip(),
            tags=tags or [],
            sort_rank=0,
        )
        db.add(post)
        db.commit()
        db.refresh(post)
        return _post_row(db, post, liked_post_ids=set(), viewer_user_id=user_id)
    finally:
        db.close()


def toggle_community_like(user_id: int, post_id: int):
    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        if not post:
            return None, "not_found"
        existing = db.query(CommunityLike).filter_by(post_id=post_id, user_id=user_id).first()
        liked = True
        if existing:
            db.delete(existing)
            liked = False
        else:
            db.add(CommunityLike(post_id=post_id, user_id=user_id))
        db.commit()
        like_count = db.query(CommunityLike).filter_by(post_id=post_id).count()
        return {"post_id": post_id, "liked": liked, "like_count": like_count}, None
    finally:
        db.close()


def delete_community_post(user_id: int, post_id: int):
    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        if not post:
            return None, "not_found"
        if post.source not in ("user", "twin") or post.user_id != user_id:
            return None, "forbidden"
        db.query(CommunityLike).filter_by(post_id=post_id).delete(synchronize_session=False)
        db.query(CommunityComment).filter_by(post_id=post_id).delete(synchronize_session=False)
        from models import CommunityBookmark, CommunityBuddyJoin, CommunityPollVote
        for extra_model in (CommunityPollVote, CommunityBuddyJoin, CommunityBookmark):
            db.query(extra_model).filter_by(post_id=post_id).delete(synchronize_session=False)
        db.delete(post)
        db.commit()
        return {"post_id": post_id}, None
    finally:
        db.close()


def list_community_comments(post_id: int, limit: int = 50):
    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        if not post:
            return None, "not_found"
        comments = (
            db.query(CommunityComment)
            .filter_by(post_id=post_id)
            .order_by(CommunityComment.created_at.asc())
            .limit(limit)
            .all()
        )
        return [_comment_row(db, comment) for comment in comments], None
    finally:
        db.close()


def create_community_comment(user_id: int, post_id: int, body: str, reply_to_comment_id: int | None = None):
    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        if not post:
            return None, "not_found"
        meta = {}
        if reply_to_comment_id:
            target = db.query(CommunityComment).filter_by(id=reply_to_comment_id, post_id=post_id).first()
            if target:
                meta["reply_to_comment_id"] = target.id
        comment = CommunityComment(post_id=post_id, user_id=user_id, body=body, meta=meta or None)
        db.add(comment)
        db.commit()
        db.refresh(comment)
        comment_count = db.query(CommunityComment).filter_by(post_id=post_id).count()
        return {"comment": _comment_row(db, comment), "comment_count": comment_count}, None
    finally:
        db.close()


def create_twin_community_comment(
    user_id: int,
    post_id: int,
    body: str,
    reply_to_comment_id: int | None = None,
):
    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        if not post:
            return None, "not_found"
        author = _public_user_summary(db, user_id)
        meta = {"source": "user_twin"}
        if reply_to_comment_id:
            target = db.query(CommunityComment).filter_by(id=reply_to_comment_id, post_id=post_id).first()
            if target:
                meta["reply_to_comment_id"] = target.id
        comment = CommunityComment(
            post_id=post_id,
            user_id=user_id,
            author_type="twin",
            author_name=author["name"],
            author_title=author.get("title") or "Digital twin",
            author_avatar=author["avatar"],
            badge="Twin",
            meta=meta,
            body=(body or "").strip(),
        )
        db.add(comment)
        db.commit()
        db.refresh(comment)
        comment_count = db.query(CommunityComment).filter_by(post_id=post_id).count()
        return {"comment": _comment_row(db, comment), "comment_count": comment_count}, None
    finally:
        db.close()


def get_community_post_context(post_id: int):
    db = SessionLocal()
    try:
        post = db.query(CommunityPost).filter_by(id=post_id).first()
        if not post:
            return None
        return {
            "id": post.id,
            "source": post.source,
            "body": post.body or "",
            "tags": post.tags or [],
        }
    finally:
        db.close()


def get_community_comment_context(post_id: int, comment_id: int | None):
    if not comment_id:
        return None
    db = SessionLocal()
    try:
        comment = db.query(CommunityComment).filter_by(id=comment_id, post_id=post_id).first()
        if not comment:
            return None
        if (comment.author_type or "user") in ("ai", "twin"):
            author_name = comment.author_name or "AI Twin"
        else:
            author_name = _public_user_summary(db, comment.user_id).get("name") or "Campus Twin"
        return {
            "id": comment.id,
            "author_name": author_name,
            "author_type": comment.author_type or "user",
            "body": comment.body or "",
        }
    finally:
        db.close()


