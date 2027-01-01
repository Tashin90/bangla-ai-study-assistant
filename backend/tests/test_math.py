import pytest
from fastapi.testclient import TestClient

from app.config import Settings
from app.main import create_app
from app.math_solver import MathSolveError, solve


@pytest.fixture()
def client() -> TestClient:
    return TestClient(create_app(Settings()))


@pytest.mark.parametrize(
    ("problem", "expected_type", "answer_part"),
    [
        ("2x+5=15", "linear", "x = 5"),
        ("3x - 7 = 11", "linear", "x = 6"),
        ("x^2-5x+6=0", "quadratic", "x = 3"),
        ("x²-4x+4=0", "quadratic", "x = 2"),
        ("500 er 20% koto", "percentage", "100"),
        ("৫০০ এর ২০% কত", "percentage", "100"),
        ("20% of 500", "percentage", "100"),
        ("3:5 onupate 80 taka vag koro", "ratio", "30"),
        ("12:18 simplify", "ratio", "2 : 3"),
        ("10, 20, 30 er gor koto", "average", "20"),
        ("1000 taka 10% hare 2 bochor simple interest", "interest", "200"),
        ("1000 taka 10% hare 2 bochor compound interest", "interest", "210"),
        ("radius 7 circle er area koto", "geometry", "153.9"),
        ("triangle base 10 height 6 area", "geometry", "30"),
        ("sin 30", "trigonometry", "1/2"),
        ("cos(60)", "trigonometry", "1/2"),
        ("tan 45 degree", "trigonometry", "1"),
    ],
)
def test_solve_autodetect(problem: str, expected_type: str, answer_part: str) -> None:
    result = solve(problem)
    assert result["type"] == expected_type
    assert result["problem"] == problem
    assert answer_part in result["answer"]
    assert len(result["steps"]) >= 2
    assert result["explanation_bn"]


def test_solve_explicit_type() -> None:
    result = solve("10 20 30 40", "average")
    assert result["type"] == "average"
    assert result["answer"] == "25"


def test_solve_quadratic_no_real_roots() -> None:
    result = solve("x^2+1=0")
    assert "বাস্তব মূল নেই" in result["answer"]


def test_solve_tan_90_undefined() -> None:
    result = solve("tan 90")
    assert "অসংজ্ঞায়িত" in result["answer"]


def test_solve_unparseable() -> None:
    with pytest.raises(MathSolveError):
        solve("আজ আবহাওয়া কেমন")


def test_math_endpoint(client: TestClient) -> None:
    response = client.post("/api/math/solve", json={"problem": "2x+5=15"})
    assert response.status_code == 200
    body = response.json()
    assert body["type"] == "linear"
    assert body["answer"] == "x = 5"
    assert body["steps"] and body["explanation_bn"]


def test_math_endpoint_errors(client: TestClient) -> None:
    assert client.post(
        "/api/math/solve", json={"problem": "hello world"}
    ).status_code == 422
    assert client.post(
        "/api/math/solve", json={"problem": "2x=4", "type": "calculus"}
    ).status_code == 422
