from datetime import date, timedelta

import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app

SUBJECT_IDS = ["math", "physics", "chemistry", "biology", "bangla", "english", "ict"]


@pytest.fixture()
def client() -> TestClient:
    return TestClient(create_app(Settings()))


def test_healthz_contract(client: TestClient) -> None:
    response = client.get("/healthz")
    assert response.status_code == 200
    body = response.json()
    assert body["status"] == "ok"
    assert body["version"]
    assert body["environment"]
    assert body["uptime_seconds"] >= 0
    assert body["subjects"] == 7
    assert body["topics"] >= 28
    assert body["questions"] >= 70
    assert response.headers["x-request-id"]
    assert response.headers["cache-control"] == "no-store"
    assert response.headers["x-content-type-options"] == "nosniff"


def test_api_health_has_engine_info(client: TestClient) -> None:
    body = client.get("/api/health").json()
    assert body["status"] == "ok"
    assert body["engine"] == "knowledge-base"
    assert body["model"]


def test_subjects_contract_and_counts(client: TestClient) -> None:
    body = client.get("/api/subjects").json()
    assert [s["id"] for s in body["subjects"]] == SUBJECT_IDS
    for subject in body["subjects"]:
        assert subject["name_en"] and subject["name_bn"]
        assert subject["icon"] and subject["color"].startswith("#")
        assert 4 <= subject["topic_count"] <= 6
        assert subject["question_count"] >= 10
        assert subject["description"]


@pytest.mark.parametrize("subject_id", SUBJECT_IDS)
def test_topics_contract(client: TestClient, subject_id: str) -> None:
    response = client.get(f"/api/subjects/{subject_id}/topics")
    assert response.status_code == 200
    body = response.json()
    assert body["subject"]["id"] == subject_id
    assert len(body["topics"]) == body["subject"]["topic_count"]
    for topic in body["topics"]:
        assert topic["title_en"] and topic["title_bn"] and topic["chapter"]
        assert topic["summary_bn"]
        assert topic["explanation_simple_bn"]
        assert topic["explanation_detailed_bn"]
        assert topic["key_formulas"]
        assert topic["examples"]
        assert topic["common_mistakes"]
        assert "keywords" not in topic  # internal field must not leak


def test_unknown_subject_404(client: TestClient) -> None:
    assert client.get("/api/subjects/history/topics").status_code == 404
    assert client.get("/api/formulas", params={"subject_id": "x"}).status_code == 404
    assert client.get("/api/flashcards", params={"subject_id": "x"}).status_code == 404


def test_formulas_derived_and_filtered(client: TestClient) -> None:
    all_formulas = client.get("/api/formulas").json()["formulas"]
    assert len(all_formulas) >= 60
    math_formulas = client.get(
        "/api/formulas", params={"subject_id": "math"}
    ).json()["formulas"]
    assert math_formulas
    assert all(f["subject_id"] == "math" for f in math_formulas)
    for formula in math_formulas:
        assert formula["topic_id"] and formula["name"] and formula["formula"]


@pytest.mark.parametrize("subject_id", SUBJECT_IDS)
def test_flashcards_per_subject(client: TestClient, subject_id: str) -> None:
    cards = client.get(
        "/api/flashcards", params={"subject_id": subject_id}
    ).json()["flashcards"]
    assert len(cards) >= 6
    for card in cards:
        assert card["subject_id"] == subject_id
        assert card["front"] and card["back"] and card["hint"]


def test_quiz_generate_contract(client: TestClient) -> None:
    response = client.post(
        "/api/quiz/generate",
        json={"subject_id": "physics", "difficulty": "mixed", "count": 10},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["subject_id"] == "physics"
    assert len(body["questions"]) == 10
    for question in body["questions"]:
        assert question["subject_id"] == "physics"
        assert len(question["options"]) == 4
        assert 0 <= question["answer_index"] < 4
        assert question["explanation"]
        assert question["difficulty"] in {"easy", "medium", "hard"}


def test_quiz_topic_and_difficulty(client: TestClient) -> None:
    body = client.post(
        "/api/quiz/generate",
        json={"subject_id": "math", "topic_id": "quadratic-equations", "count": 5},
    ).json()
    assert body["questions"]
    assert all(q["topic_id"] == "quadratic-equations" for q in body["questions"])

    hard = client.post(
        "/api/quiz/generate",
        json={"subject_id": "ict", "difficulty": "hard", "count": 2},
    ).json()
    assert all(q["difficulty"] == "hard" for q in hard["questions"])


def test_quiz_validation(client: TestClient) -> None:
    assert client.post(
        "/api/quiz/generate", json={"subject_id": "math", "count": 21}
    ).status_code == 422
    assert client.post(
        "/api/quiz/generate", json={"subject_id": "nope", "count": 5}
    ).status_code == 404
    assert client.post(
        "/api/quiz/generate",
        json={"subject_id": "math", "topic_id": "cell", "count": 5},
    ).status_code == 404
    assert client.post(
        "/api/quiz/generate",
        json={"subject_id": "math", "difficulty": "extreme"},
    ).status_code == 422


def test_routine_contract(client: TestClient) -> None:
    exam = (date.today() + timedelta(days=30)).isoformat()
    response = client.post(
        "/api/routine",
        json={
            "class_level": 10,
            "exam_date": exam,
            "weak_subjects": ["math", "english"],
            "hours_per_day": 4,
        },
    )
    assert response.status_code == 200
    body = response.json()
    assert body["days_left"] == 30
    assert body["total_hours"] == 120
    assert len(body["plan"]) == 30
    assert body["tips"]
    first = body["plan"][0]
    assert first["day"] == 1
    assert first["date"] == date.today().isoformat()
    assert first["focus_subjects"]
    assert sum(s["minutes"] for s in first["sessions"]) == 240
    for session in first["sessions"]:
        assert session["subject_id"] in SUBJECT_IDS
        assert session["topic"] and session["activity"]


def test_routine_validation(client: TestClient) -> None:
    past = (date.today() - timedelta(days=1)).isoformat()
    future = (date.today() + timedelta(days=10)).isoformat()
    assert client.post(
        "/api/routine",
        json={"class_level": 5, "exam_date": future, "hours_per_day": 3},
    ).status_code == 422
    assert client.post(
        "/api/routine",
        json={"class_level": 10, "exam_date": past, "hours_per_day": 3},
    ).status_code == 422
    assert client.post(
        "/api/routine",
        json={
            "class_level": 10,
            "exam_date": future,
            "weak_subjects": ["history"],
            "hours_per_day": 3,
        },
    ).status_code == 422
    assert client.post(
        "/api/routine",
        json={"class_level": 10, "exam_date": future, "hours_per_day": 0},
    ).status_code == 422


def test_strict_validation_rejects_unknown_fields(client: TestClient) -> None:
    assert client.post(
        "/api/tutor/chat", json={"message": "hi", "admin": True}
    ).status_code == 422
    assert client.post("/api/tutor/chat", json={"message": ""}).status_code == 422


def test_api_key_enforced_when_configured() -> None:
    client = TestClient(create_app(Settings(api_key="test-secret")))
    assert client.get("/api/subjects").status_code == 200  # GET stays open
    denied = client.post("/api/tutor/chat", json={"message": "সন্ধি কী?"})
    assert denied.status_code == 401
    allowed = client.post(
        "/api/tutor/chat",
        json={"message": "সন্ধি কী?"},
        headers={"X-API-Key": "test-secret"},
    )
    assert allowed.status_code == 200


def test_rate_limit() -> None:
    client = TestClient(create_app(Settings(rate_limit_per_minute=3)))
    for _ in range(3):
        assert client.get("/api/subjects").status_code == 200
    limited = client.get("/api/subjects")
    assert limited.status_code == 429
    assert limited.headers.get("retry-after")
    # Health checks are not rate limited.
    assert client.get("/healthz").status_code == 200


def test_production_disables_docs() -> None:
    prod = TestClient(create_app(Settings(environment="production")))
    assert prod.get("/docs").status_code == 404
    assert prod.get("/openapi.json").status_code == 404
    assert prod.get("/healthz").status_code == 200
    dev = TestClient(create_app(Settings(environment="development")))
    assert dev.get("/docs").status_code == 200
