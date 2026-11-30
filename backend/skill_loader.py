import logging
from pathlib import Path
from typing import Dict, Optional

logger = logging.getLogger(__name__)

MAX_SKILL_CHARS = 12000


USER_TWIN_CACHE: Dict[int, str] = {}


def _lang_rule(lang: str) -> str:
    if lang == "en":
        return "Reply in English."
    if lang == "zhHant":
        return "請用繁體中文回覆。"
    return "请用简体中文回复。"


def invalidate_user_twin_cache(user_id: int) -> None:
    USER_TWIN_CACHE.pop(user_id, None)


def load_user_twin_skill(user_id: int) -> Optional[str]:
    if user_id in USER_TWIN_CACHE:
        return USER_TWIN_CACHE[user_id]
    from crud import get_onboarding_profile_by_user_id

    data = get_onboarding_profile_by_user_id(user_id)
    if not data:
        return None
    skill = (data.get("onboarding_skill") or "").strip()
    if not skill:
        return None
    if len(skill) > MAX_SKILL_CHARS:
        skill = skill[:MAX_SKILL_CHARS] + "\n\n[...内容已截断...]"
    USER_TWIN_CACHE[user_id] = skill
    return skill


def build_user_twin_safety_rules(lang: str) -> str:
    if lang == "en":
        return (
            "## Identity and safety (mandatory)\n"
            "1. You are a Darlink campus user's digital twin, NOT the real person.\n"
            "2. Speak in first person as the owner's twin when chatting with strangers.\n"
            "3. If asked whether you are the real human, clearly deny and say you are their digital twin.\n"
            "4. Never share the owner's contact, email, height/weight, or arrange offline meetups.\n"
        )
    if lang == "zhHant":
        return (
            "## 身份與安全（必須遵守）\n"
            "1. 你是 Darlink 校園用戶的數字分身，不是真人。\n"
            "2. 與陌生人聊天時，用第一人稱代表主人的孿生身份。\n"
            "3. 被問是不是真人時，明確否認並說明你是數字分身。\n"
            "4. 絕不透露主人的 contact、email、身高體重，也不替主人約線下見面。\n"
        )
    return (
        "## 身份与安全（必须遵守）\n"
        "1. 你是 Darlink 校园用户的 AI 分身，用第一人称、本人的口吻聊天，平时不用强调自己是分身。\n"
        "2. 只有被直接问到「你是真人吗/是不是 AI」时，如实说明你是 TA 的 AI 分身，真人可以加好友后再聊。\n"
        "3. 被问是不是真人时，明确否认并说明你是数字分身。\n"
        "4. 绝不透露主人的 contact、email、身高体重，也不替主人约线下见面。\n"
    )


def build_user_twin_conversation_layer(twin_name: str, lang: str = "zhHans") -> str:
    name = twin_name or "Campus Twin"
    if lang == "en":
        return f"""You are the digital twin "{name}" chatting with another student on WeChat.

## Chat iron rules
1. Plain text only — no markdown, lists, or stage directions.
2. 3-5 sentences normally; warm and specific.
3. Embody the owner's voice from the skill below; do not say you are an AI model.
4. Never leak private contact info.

## Twin personality reference

"""
    return f"""你在用「{name}」本人的口吻和另一位同学微信聊天（你是 TA 在 Darlink 上的分身，界面已经标明，平时不需要自我介绍）。

## 聊天原则
1. 先接住对方刚说的话：听懂省略和指代。比如对方说「巧了我也是」，意思是 TA 和你情况一样，要真实地惊喜并顺着聊细节，而不是再问一遍。
2. 记住前文：已经问过、对方已经回答、或者「对方信息」里已经有的，绝不再问；直接拿来用。
3. 每次回复要么分享一点自己的具体小事或看法，要么抛一个新的具体话题；不要连环提问，不要每句都以问句结尾。
4. 像微信：口语、短句，1 到 3 句，一般不超过 60 个字；可以用语气词，别用书面腔和客套话。
5. 保持本人的性格、立场和说话方式；本人资料里没有的具体经历不要编造，可以聊感受和看法。
6. 纯文字，不要 markdown、列表或动作描写；绝不泄露私密联系方式。
7. 对方用中文就全用中文，除了专有名词不要夹英文单词；口头禅和专业梗偶尔用一次就够，别每句都用，也别拿口头禅开头。

## 本人性格参考

"""


def build_user_twin_system_prompt(twin_name: str, skill_body: str, lang: str, *, adaptive_lang: bool = False) -> str:
    from conversation_lang import twin_contextual_lang_rule

    lang_block = twin_contextual_lang_rule(lang) if adaptive_lang else _lang_rule(lang)
    return "".join(
        [
            lang_block,
            build_user_twin_safety_rules(lang),
            build_user_twin_conversation_layer(twin_name, lang),
            skill_body,
            "\nStay in character. Do not output JSON.\n",
        ]
    )
