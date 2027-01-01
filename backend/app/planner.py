"""Study-routine planner: day-by-day plan up to the exam date."""

from __future__ import annotations

from datetime import date, timedelta
from typing import Any

from .content import SUBJECT_IDS, TOPICS, get_subject

_ACTIVITIES = [
    "নতুন টপিক পড়া ও নোট করা",
    "অনুশীলনী ও উদাহরণ সমাধান",
    "MCQ প্র্যাকটিস",
    "আগের পড়া রিভিশন",
    "সৃজনশীল প্রশ্ন অনুশীলন",
]

_MAX_PLAN_DAYS = 90


def build_routine(
    *,
    class_level: int,
    exam_date: date,
    weak_subjects: list[str],
    hours_per_day: float,
    today: date | None = None,
) -> dict[str, Any]:
    today = today or date.today()
    days_left = (exam_date - today).days
    if days_left < 0:
        raise ValueError("পরীক্ষার তারিখ অতীতে হতে পারে না।")
    unknown = [s for s in weak_subjects if s not in SUBJECT_IDS]
    if unknown:
        raise ValueError(f"অজানা বিষয়: {', '.join(unknown)}")

    total_minutes = int(round(hours_per_day * 60))
    # Weak subjects get double weight in the rotation.
    rotation: list[str] = []
    for subject_id in SUBJECT_IDS:
        rotation.append(subject_id)
        if subject_id in weak_subjects:
            rotation.append(subject_id)

    plan_days = max(1, min(days_left, _MAX_PLAN_DAYS))
    topic_cursor: dict[str, int] = {sid: 0 for sid in SUBJECT_IDS}
    plan: list[dict[str, Any]] = []

    for day_index in range(plan_days):
        current = today + timedelta(days=day_index)
        is_final = days_left > 0 and day_index >= plan_days - 2
        sessions = _sessions_for_day(
            day_index=day_index,
            rotation=rotation,
            weak_subjects=weak_subjects,
            total_minutes=total_minutes,
            topic_cursor=topic_cursor,
            final_revision=is_final,
        )
        focus = list(dict.fromkeys(s["subject_id"] for s in sessions))
        plan.append(
            {
                "day": day_index + 1,
                "date": current.isoformat(),
                "focus_subjects": focus,
                "sessions": sessions,
            }
        )

    effective_days = max(days_left, 1)
    tips = _tips(class_level, days_left, weak_subjects, hours_per_day)
    return {
        "days_left": days_left,
        "total_hours": round(effective_days * hours_per_day, 1),
        "plan": plan,
        "tips": tips,
    }


def _sessions_for_day(
    *,
    day_index: int,
    rotation: list[str],
    weak_subjects: list[str],
    total_minutes: int,
    topic_cursor: dict[str, int],
    final_revision: bool,
) -> list[dict[str, Any]]:
    # Split the day into 45-90 minute sessions.
    session_count = max(1, min(8, round(total_minutes / 60)))
    base = total_minutes // session_count
    remainder = total_minutes - base * session_count

    if final_revision:
        subjects = (weak_subjects or SUBJECT_IDS[:2]) + [
            s for s in SUBJECT_IDS if s not in weak_subjects
        ]
    else:
        offset = (day_index * session_count) % len(rotation)
        subjects = [rotation[(offset + i) % len(rotation)] for i in range(session_count)]

    sessions: list[dict[str, Any]] = []
    for i in range(session_count):
        subject_id = subjects[i % len(subjects)]
        topics = TOPICS[subject_id]
        topic = topics[topic_cursor[subject_id] % len(topics)]
        topic_cursor[subject_id] += 1
        if final_revision:
            activity = "মডেল টেস্ট ও ভুল সংশোধন" if i % 2 == 0 else "সূত্র ও সারসংক্ষেপ রিভিশন"
            topic_title = f"{topic['title_bn']} (রিভিশন)"
        else:
            activity = _ACTIVITIES[(day_index + i) % len(_ACTIVITIES)]
            topic_title = topic["title_bn"]
        sessions.append(
            {
                "subject_id": subject_id,
                "topic": topic_title,
                "minutes": base + (1 if i < remainder else 0),
                "activity": activity,
            }
        )
    return sessions


def _tips(
    class_level: int, days_left: int, weak_subjects: list[str], hours: float
) -> list[str]:
    tips = [
        "প্রতিটি সেশনের পর ৫-১০ মিনিট বিরতি নাও; একটানা পড়লে মনোযোগ কমে।",
        "পড়া শেষে বই বন্ধ করে নিজে নিজে মূল পয়েন্টগুলো বলার চেষ্টা করো (active recall)।",
        "ভুল করা MCQ গুলো খাতায় লিখে রাখো এবং সপ্তাহে একবার রিভিশন দাও।",
    ]
    if weak_subjects:
        names = ", ".join(
            (get_subject(s) or {}).get("name_bn", s) for s in weak_subjects
        )
        tips.append(f"দুর্বল বিষয় ({names})-এ দ্বিগুণ সময় রাখা হয়েছে — হাল ছেড়ো না।")
    if days_left <= 14:
        tips.append("পরীক্ষা কাছে — নতুন টপিকের বদলে রিভিশন ও মডেল টেস্টে জোর দাও।")
    elif days_left >= 60:
        tips.append("সময় যথেষ্ট আছে — প্রতি সপ্তাহে একদিন পুরনো পড়া রিভিশনের জন্য রাখো।")
    if hours >= 6:
        tips.append("দীর্ঘ সময় পড়ছ — ঘুম ও খাবারের দিকে খেয়াল রাখো, মস্তিষ্কের বিশ্রাম দরকার।")
    if class_level >= 9:
        tips.append("বোর্ড পরীক্ষার জন্য বিগত বছরের প্রশ্ন অনুশীলন করো।")
    return tips
