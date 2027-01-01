"""Tutor engine: language/subject/topic/intent detection + KB answers.

The engine sits behind a small protocol so an external LLM provider can be
plugged in later (see ``get_engine``) without changing the API layer. The
default knowledge-base engine needs no API key and answers in the same
style the student used: Bangla script, Banglish, or English.
"""

from __future__ import annotations

import re
from typing import Any, Protocol

from .content import SUBJECTS, TOPICS, get_subject
from .quiz_data import QUESTIONS

_BANGLA_RE = re.compile(r"[\u0980-\u09ff]")

_BANGLISH_WORDS = {
    "ki", "kivabe", "kemne", "bujhiye", "bujhie", "dao", "daw", "koto",
    "ache", "ase", "hobe", "hoi", "hoy", "mane", "bolte", "chao", "chai",
    "amake", "amar", "tumi", "koro", "kore", "er", "te", "ta", "gulo",
    "shikhte", "porte", "porbo", "jani", "jana", "lagbe", "dorkar",
    "udhahoron", "sutro", "proshno", "uttor", "shohaj", "shohoj", "kothin",
    "banglay", "bangla", "bujhi", "bujhlam", "na", "keno", "kothay",
    "kobe", "ke", "kader", "nijer", "ekta", "ektu", "bhalo", "valo",
}

_INTENT_KEYWORDS: dict[str, list[str]] = {
    "quiz": [
        "quiz", "mcq", "কুইজ", "প্রশ্ন দাও", "proshno dao", "test nao",
        "পরীক্ষা নাও", "practice question", "অনুশীলনী প্রশ্ন",
    ],
    "formula": [
        "formula", "সূত্র", "sutro", "equation", "সমীকরণগুলো", "formula sheet",
    ],
    "example": [
        "example", "উদাহরণ", "udhahoron", "udahoron", "অঙ্ক", "ongko",
        "solve kore", "সমাধান করে",
    ],
    "summary": [
        "summary", "সারসংক্ষেপ", "sarshongkhep", "সংক্ষেপে", "short e",
        "মূল কথা", "revision", "রিভিশন",
    ],
    "explain": [
        "explain", "বুঝিয়ে", "bujhiye", "bujhie", "কী", "ki", "what is",
        "how", "কিভাবে", "kivabe", "ব্যাখ্যা", "মানে",
    ],
}


def detect_language(message: str) -> str:
    bangla_chars = len(_BANGLA_RE.findall(message))
    latin_chars = len(re.findall(r"[a-zA-Z]", message))
    if bangla_chars > 0 and bangla_chars >= latin_chars * 0.3:
        return "bn"
    words = set(re.findall(r"[a-z]+", message.lower()))
    if words & _BANGLISH_WORDS:
        return "banglish"
    return "en"


def detect_intent(message: str) -> str:
    lowered = message.lower()
    for intent in ("quiz", "formula", "example", "summary"):
        if any(keyword in lowered for keyword in _INTENT_KEYWORDS[intent]):
            return intent
    return "explain"


def _score_topic(message_lower: str, topic: dict[str, Any]) -> int:
    score = 0
    for keyword in topic["keywords"]:
        if keyword.lower() in message_lower:
            score += 3 if len(keyword) > 3 else 2
    for title in (topic["title_en"], topic["title_bn"]):
        if title.lower() in message_lower:
            score += 5
    return score


def match_topic(
    message: str, subject_id: str | None
) -> tuple[str | None, dict[str, Any] | None]:
    lowered = message.lower()
    candidates: list[tuple[int, str, dict[str, Any]]] = []
    subject_ids = [subject_id] if subject_id else list(TOPICS.keys())
    for sid in subject_ids:
        for topic in TOPICS.get(sid, []):
            score = _score_topic(lowered, topic)
            if subject_id:
                score += 1  # small boost for the requested subject
            candidates.append((score, sid, topic))
    if not candidates:
        return subject_id, None
    candidates.sort(key=lambda item: item[0], reverse=True)
    best_score, best_subject, best_topic = candidates[0]
    if best_score <= (1 if subject_id else 0):
        # No topic matched; maybe only a subject was mentioned.
        if subject_id:
            return subject_id, None
        for subject in SUBJECTS:
            if any(kw.lower() in lowered for kw in subject["keywords"]):
                return subject["id"], None
        return None, None
    return best_subject, best_topic


class TutorEngine(Protocol):
    name: str
    model: str

    def chat(
        self, message: str, subject_id: str | None = None
    ) -> dict[str, Any]: ...


class KnowledgeBaseEngine:
    """Deterministic tutor over the built-in knowledge base (no LLM key)."""

    name = "knowledge-base"
    model = "kb-tutor-v1"

    def chat(self, message: str, subject_id: str | None = None) -> dict[str, Any]:
        language = detect_language(message)
        intent = detect_intent(message)
        matched_subject, topic = match_topic(message, subject_id)

        if topic is None:
            reply = self._clarify_reply(language, matched_subject)
            return {
                "reply": reply,
                "language": language,
                "subject_id": matched_subject,
                "topic_id": None,
                "intent": intent,
                "suggestions": self._suggestions(language, matched_subject, None),
            }

        reply = self._topic_reply(language, intent, matched_subject or "", topic)
        return {
            "reply": reply,
            "language": language,
            "subject_id": matched_subject,
            "topic_id": topic["id"],
            "intent": intent,
            "suggestions": self._suggestions(language, matched_subject, topic),
        }

    # ------------------------------------------------------------ replies
    def _clarify_reply(self, language: str, subject_id: str | None) -> str:
        subject = get_subject(subject_id) if subject_id else None
        if language == "bn":
            if subject:
                topics = ", ".join(t["title_bn"] for t in TOPICS[subject["id"]])
                return (
                    f"{subject['name_bn']} নিয়ে সাহায্য করতে পারি। কোন টপিকটা বুঝতে চাও?\n"
                    f"টপিকগুলো: {topics}।\n"
                    "যেমন লিখতে পারো: 'সন্ধি বুঝিয়ে দাও' বা 'সূত্রগুলো দাও'।"
                )
            names = ", ".join(s["name_bn"] for s in SUBJECTS)
            return (
                "আমি তোমার পড়াশোনার সহকারী। কোন বিষয়ের কোন টপিক বুঝতে চাও বলো তো?\n"
                f"বিষয়গুলো: {names}।\n"
                "যেমন: 'দ্বিঘাত সমীকরণ বুঝিয়ে দাও' বা 'pH কী?'"
            )
        if language == "banglish":
            if subject:
                topics = ", ".join(t["title_en"] for t in TOPICS[subject["id"]])
                return (
                    f"{subject['name_en']} niye help korte pari. Kon topic ta bujhte chao?\n"
                    f"Topic gulo: {topics}.\n"
                    "Jemon likhte paro: 'shondhi bujhiye dao' ba 'sutro gulo dao'."
                )
            names = ", ".join(s["name_en"] for s in SUBJECTS)
            return (
                "Ami tomar porashonar assistant. Kon subject er kon topic bujhte chao bolo to?\n"
                f"Subject gulo: {names}.\n"
                "Jemon: 'quadratic equation bujhiye dao' ba 'pH ki?'"
            )
        if subject:
            topics = ", ".join(t["title_en"] for t in TOPICS[subject["id"]])
            return (
                f"I can help with {subject['name_en']}. Which topic would you like?\n"
                f"Topics: {topics}.\n"
                "For example: 'Explain sandhi' or 'Give me the formulas'."
            )
        names = ", ".join(s["name_en"] for s in SUBJECTS)
        return (
            "I am your study assistant. Which subject and topic shall we study?\n"
            f"Subjects: {names}.\n"
            "For example: 'Explain quadratic equations' or 'What is pH?'"
        )

    def _topic_reply(
        self, language: str, intent: str, subject_id: str, topic: dict[str, Any]
    ) -> str:
        if intent == "quiz":
            return self._quiz_reply(language, subject_id, topic)
        if language == "bn":
            return self._reply_bn(intent, topic)
        if language == "banglish":
            return self._reply_banglish(intent, topic)
        return self._reply_en(intent, topic)

    def _reply_bn(self, intent: str, topic: dict[str, Any]) -> str:
        title = topic["title_bn"]
        if intent == "summary":
            mistakes = "\n".join(f"• {m}" for m in topic["common_mistakes"])
            return (
                f"📌 {title} — সারসংক্ষেপ\n{topic['summary_bn']}\n\n"
                f"সাধারণ ভুল:\n{mistakes}"
            )
        if intent == "formula":
            lines = "\n".join(
                f"• {f['name']}: {f['formula']} ({f['note']})"
                for f in topic["key_formulas"]
            )
            return f"📌 {title}-এর গুরুত্বপূর্ণ সূত্র:\n{lines}"
        if intent == "example":
            lines = "\n\n".join(
                f"উদাহরণ: {e['question']}\nসমাধান: {e['solution']}"
                for e in topic["examples"]
            )
            return f"📌 {title} — উদাহরণসহ বুঝি:\n{topic['explanation_simple_bn']}\n\n{lines}"
        formulas = "\n".join(
            f"• {f['name']}: {f['formula']}" for f in topic["key_formulas"]
        )
        example = topic["examples"][0]
        return (
            f"📌 {title}\n\n"
            f"সহজ করে বললে: {topic['explanation_simple_bn']}\n\n"
            f"বিস্তারিত: {topic['explanation_detailed_bn']}\n\n"
            f"মনে রাখার সূত্র/নিয়ম:\n{formulas}\n\n"
            f"উদাহরণ: {example['question']}\nসমাধান: {example['solution']}"
        )

    def _reply_banglish(self, intent: str, topic: dict[str, Any]) -> str:
        title = topic["title_en"]
        formulas = "\n".join(
            f"• {f['name']}: {f['formula']}" for f in topic["key_formulas"]
        )
        example = topic["examples"][0]
        if intent == "formula":
            return f"📌 {title} er important sutro gulo:\n{formulas}"
        if intent == "summary":
            return f"📌 {title} — short e:\n{topic['summary_banglish']}\n\nSutro:\n{formulas}"
        if intent == "example":
            lines = "\n\n".join(
                f"Udhahoron: {e['question']}\nSomadhan: {e['solution']}"
                for e in topic["examples"]
            )
            return f"📌 {title} — udhahoron diye bujhi:\n{topic['summary_banglish']}\n\n{lines}"
        return (
            f"📌 {title}\n\n"
            f"Step 1 — mul kotha: {topic['summary_banglish']}\n\n"
            f"Step 2 — sutro/niom gulo mone rakho:\n{formulas}\n\n"
            f"Step 3 — udhahoron: {example['question']}\nSomadhan: {example['solution']}\n\n"
            "Aro bistarito Banglay porte chaile bolo, ami bujhiye dibo."
        )

    def _reply_en(self, intent: str, topic: dict[str, Any]) -> str:
        title = topic["title_en"]
        formulas = "\n".join(
            f"• {f['name']}: {f['formula']}" for f in topic["key_formulas"]
        )
        example = topic["examples"][0]
        if intent == "formula":
            return f"📌 Key formulas for {title}:\n{formulas}"
        if intent == "summary":
            return f"📌 {title} in short:\n{topic['summary_en']}\n\nFormulas:\n{formulas}"
        if intent == "example":
            lines = "\n\n".join(
                f"Example: {e['question']}\nSolution: {e['solution']}"
                for e in topic["examples"]
            )
            return f"📌 {title} with examples:\n{topic['summary_en']}\n\n{lines}"
        return (
            f"📌 {title}\n\n"
            f"Step 1 — the idea: {topic['summary_en']}\n\n"
            f"Step 2 — key formulas/rules:\n{formulas}\n\n"
            f"Step 3 — example: {example['question']}\nSolution: {example['solution']}"
        )

    def _quiz_reply(
        self, language: str, subject_id: str, topic: dict[str, Any]
    ) -> str:
        pool = [
            q for q in QUESTIONS
            if q["subject_id"] == subject_id and q["topic_id"] == topic["id"]
        ] or [q for q in QUESTIONS if q["subject_id"] == subject_id]
        question = pool[0]
        options = "\n".join(
            f"{chr(0x0995 + i)}) {option}" if language == "bn"
            else f"{chr(65 + i)}) {option}"
            for i, option in enumerate(question["options"])
        )
        if language == "bn":
            return (
                f"ঠিক আছে, {topic['title_bn']} থেকে একটি প্রশ্ন:\n\n"
                f"{question['question']}\n{options}\n\n"
                "উত্তরটা বলো, আমি যাচাই করে ব্যাখ্যা দেব। "
                "আরও প্রশ্ন চাইলে কুইজ শুরু করো।"
            )
        if language == "banglish":
            return (
                f"Thik ache, {topic['title_en']} theke ekta proshno:\n\n"
                f"{question['question']}\n{options}\n\n"
                "Uttor ta bolo, ami check kore bujhiye dibo. "
                "Aro proshno chaile quiz start koro."
            )
        return (
            f"Here is a question on {topic['title_en']}:\n\n"
            f"{question['question']}\n{options}\n\n"
            "Tell me your answer and I will check it with an explanation. "
            "Start a quiz for more questions."
        )

    def _suggestions(
        self,
        language: str,
        subject_id: str | None,
        topic: dict[str, Any] | None,
    ) -> list[str]:
        if topic is None:
            if language == "bn":
                return ["দ্বিঘাত সমীকরণ বুঝিয়ে দাও", "সন্ধি কী?", "pH-এর সূত্র দাও"]
            if language == "banglish":
                return [
                    "quadratic equation bujhiye dao",
                    "shondhi ki?",
                    "photosynthesis er sutro dao",
                ]
            return [
                "Explain quadratic equations",
                "What is sandhi?",
                "Give me the formulas for pH",
            ]
        if language == "bn":
            return [
                f"{topic['title_bn']}-এর উদাহরণ দাও",
                f"{topic['title_bn']} থেকে কুইজ দাও",
                f"{topic['title_bn']}-এর সারসংক্ষেপ দাও",
            ]
        if language == "banglish":
            return [
                f"{topic['title_en']} er udhahoron dao",
                f"{topic['title_en']} theke quiz dao",
                f"{topic['title_en']} short e bolo",
            ]
        return [
            f"Give an example of {topic['title_en']}",
            f"Quiz me on {topic['title_en']}",
            f"Summarise {topic['title_en']}",
        ]


def get_engine(provider: str, model: str, api_key: str | None) -> TutorEngine:
    """Return the configured tutor engine.

    Only the built-in knowledge-base engine ships today; an external LLM
    provider can implement :class:`TutorEngine` and be selected here via
    ``LLM_PROVIDER``/``LLM_MODEL``/``LLM_API_KEY`` without API changes.
    Until then, any provider setting safely falls back to the KB engine.
    """
    engine = KnowledgeBaseEngine()
    if provider and provider != "knowledge-base" and api_key:
        # Placeholder for a future external provider; KB remains the
        # fallback so the service never depends on an external key.
        engine.model = model or engine.model
    return engine
