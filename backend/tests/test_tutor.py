import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.tutor import detect_intent, detect_language


@pytest.fixture()
def client() -> TestClient:
    return TestClient(create_app(Settings()))


def chat(client: TestClient, message: str, subject_id: str | None = None) -> dict:
    payload: dict = {"message": message}
    if subject_id:
        payload["subject_id"] = subject_id
    response = client.post("/api/tutor/chat", json=payload)
    assert response.status_code == 200
    return response.json()


def test_language_detection() -> None:
    assert detect_language("দ্বিঘাত সমীকরণ বুঝিয়ে দাও") == "bn"
    assert detect_language("quadratic equation bujhiye dao") == "banglish"
    assert detect_language("Explain quadratic equations") == "en"


def test_intent_detection() -> None:
    assert detect_intent("সূত্রগুলো দাও") == "formula"
    assert detect_intent("ekta udhahoron dao") == "example"
    assert detect_intent("quiz dao") == "quiz"
    assert detect_intent("summary dao") == "summary"
    assert detect_intent("সন্ধি কী?") == "explain"


def test_chat_bangla_explain(client: TestClient) -> None:
    body = chat(client, "দ্বিঘাত সমীকরণ বুঝিয়ে দাও")
    assert body["language"] == "bn"
    assert body["subject_id"] == "math"
    assert body["topic_id"] == "quadratic-equations"
    assert body["intent"] == "explain"
    assert "দ্বিঘাত" in body["reply"]
    assert len(body["suggestions"]) == 3


def test_chat_banglish(client: TestClient) -> None:
    body = chat(client, "shondhi ki bujhiye dao")
    assert body["language"] == "banglish"
    assert body["subject_id"] == "bangla"
    assert body["topic_id"] == "shondhi"
    assert body["reply"]


def test_chat_english_formula(client: TestClient) -> None:
    body = chat(client, "Give me the formulas for Ohm's law and electricity")
    assert body["language"] == "en"
    assert body["subject_id"] == "physics"
    assert body["topic_id"] == "electricity"
    assert body["intent"] == "formula"
    assert "V = IR" in body["reply"]


def test_chat_quiz_intent(client: TestClient) -> None:
    body = chat(client, "photosynthesis theke quiz dao")
    assert body["intent"] == "quiz"
    assert body["subject_id"] == "biology"
    assert body["topic_id"] == "photosynthesis-respiration"


def test_chat_with_subject_hint(client: TestClient) -> None:
    body = chat(client, "tense bujhiye dao", subject_id="english")
    assert body["subject_id"] == "english"
    assert body["topic_id"] == "tense"


def test_chat_unknown_topic_clarifies(client: TestClient) -> None:
    body = chat(client, "hello")
    assert body["topic_id"] is None
    assert body["reply"]
    assert body["suggestions"]


def test_chat_unknown_subject_404(client: TestClient) -> None:
    response = client.post(
        "/api/tutor/chat", json={"message": "hi", "subject_id": "history"}
    )
    assert response.status_code == 404
