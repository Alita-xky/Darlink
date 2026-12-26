"""Small direct LLM helpers shared by the light features (stance cards, icebreakers, live games,
Xiaoda openers, link previews, 今日同频 guesses).

One non-streaming Doubao call with reasoning off: fast, and no time-to-first-token fallback games.
"""
import json
import os

import httpx


def parse_json(text: str):
    text = (text or "").strip()
    if text.startswith("```"):
        text = text.strip("`")
        text = text[text.find("\n") + 1:] if "\n" in text else text
    starts = [i for i in (text.find("{"), text.find("[")) if i != -1]
    if not starts:
        raise ValueError("no json")
    start = min(starts)
    end = max(text.rfind("}"), text.rfind("]"))
    return json.loads(text[start:end + 1])


async def llm(system: str, user: str, max_tokens: int = 900) -> str:
    url = os.getenv("DOUBAO_API_URL", "https://ark.cn-beijing.volces.com/api/v3/chat/completions")
    key = os.getenv("DOUBAO_API_KEY") or os.getenv("ARK_API_KEY") or ""
    model = os.getenv("DOUBAO_MODEL", "doubao-seed-evolving")
    async with httpx.AsyncClient(timeout=60.0) as client:
        res = await client.post(
            url,
            headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
            json={
                "model": model,
                "thinking": {"type": "disabled"},
                "messages": [{"role": "system", "content": system}, {"role": "user", "content": user}],
                "max_tokens": max_tokens,
                "temperature": 0.2,
            },
        )
        res.raise_for_status()
        return res.json()["choices"][0]["message"]["content"]


# older call sites import the underscored names
_llm = llm
_parse_json = parse_json
