"""Remove private answers (email, height/weight) from text that public twins are built from.

The questionnaire answers themselves are left untouched; only the generated twin SKILL text
(user_profiles.meta -> onboarding_skill) and user_profiles.profile_text are cleaned.

    python scripts/scrub_private_from_twins.py path/to/darlink.sqlite          # dry run
    python scripts/scrub_private_from_twins.py path/to/darlink.sqlite --apply  # write
"""
import json
import re
import sqlite3
import sys

EMAIL = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
HEIGHT_WEIGHT = re.compile(
    r"(身高|体重|體重|height|weight)[^\n。；;,，]{0,24}?\d{2,3}(\.\d)?\s*(cm|厘米|公分|kg|公斤|斤|lbs?)"
    r"(\s*[/、,，]\s*\d{2,3}(\.\d)?\s*(cm|厘米|公分|kg|公斤|斤|lbs?))?"
    r"|\b\d{3}\s*(cm|厘米|公分)\s*[/、,，]?\s*\d{2,3}\s*(kg|公斤|斤)",
    re.IGNORECASE,
)
MASK = "[已隐藏]"


def scrub(text):
    if not isinstance(text, str) or not text:
        return text, 0
    new, n1 = EMAIL.subn(MASK, text)
    new, n2 = HEIGHT_WEIGHT.subn(MASK, new)
    return new, n1 + n2


def main(path, apply):
    db = sqlite3.connect(path, timeout=30)
    changed_rows = hits = 0
    rows = db.execute("select id, profile_text, meta from user_profiles").fetchall()
    for row_id, profile_text, meta in rows:
        new_text, n_text = scrub(profile_text)
        n_skill = 0
        new_meta = meta
        try:
            data = json.loads(meta or "{}")
        except ValueError:
            data = None
        if isinstance(data, dict) and isinstance(data.get("onboarding_skill"), str):
            data["onboarding_skill"], n_skill = scrub(data["onboarding_skill"])
            if n_skill:
                new_meta = json.dumps(data, ensure_ascii=False)
        if n_text or n_skill:
            changed_rows += 1
            hits += n_text + n_skill
            if apply:
                db.execute("update user_profiles set profile_text=?, meta=? where id=?", (new_text, new_meta, row_id))
    if apply:
        db.commit()
    print(f"{'applied' if apply else 'dry run'}: {hits} private snippets in {changed_rows} of {len(rows)} profiles")


if __name__ == "__main__":
    main(sys.argv[1], "--apply" in sys.argv)
