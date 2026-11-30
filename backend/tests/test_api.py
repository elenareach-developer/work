import os

os.environ["DATABASE_URL"] = "sqlite:///./test_bonne_annee.db"
os.environ.pop("ANTHROPIC_API_KEY", None)

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app import db as app_db  # noqa: E402
from app.main import app  # noqa: E402
from app.routers import ai  # noqa: E402


@pytest.fixture()
def client(monkeypatch):
    app_db.Base.metadata.drop_all(app_db.engine)
    monkeypatch.setattr(ai, "claude_ideas", lambda data: None)
    with TestClient(app) as c:
        yield c


def test_event_and_ideas(client):
    assert client.get("/api/event").json()["midnight"] == "2027-01-01T00:00:00"
    ideas = client.get("/api/ideas").json()
    assert ideas[0]["id"] == "palace-ball"
    assert all(i["format"] == "outdoor" for i in client.get("/api/ideas?format=outdoor").json())
    assert client.get("/api/ideas/nope").status_code == 404


def test_traditions(client):
    assert len(client.get("/api/traditions").json()) >= 10
    assert client.get("/api/traditions?country=испан").json()[0]["id"] == "es"
    assert "title" in client.get("/api/traditions/random").json()


def test_tasks_seeded_and_crud(client):
    tasks = client.get("/api/tasks").json()
    assert len(tasks) == 12
    new = client.post("/api/tasks", json={"title": "Купить маски", "category": "outfit", "week": "week2"}).json()
    done = client.patch(f"/api/tasks/{new['id']}", json={"done": True}).json()
    assert done["done"] is True
    assert client.delete(f"/api/tasks/{new['id']}").status_code == 204
    assert client.post("/api/tasks", json={"title": "x", "week": "someday"}).status_code == 422


def test_guests(client):
    g = client.post("/api/guests", json={"name": "Мария"}).json()
    assert client.patch(f"/api/guests/{g['id']}", json={"status": "yes"}).json()["status"] == "yes"


def test_gifts_and_budget(client):
    p = client.post("/api/people", json={"name": "Мама", "interests": "чай", "budget": 5000}).json()
    g = client.post(f"/api/people/{p['id']}/gifts", json={"title": "Чайная пара", "price": 3000}).json()
    assert client.get("/api/gifts/budget").json()["spent"] == 0  # идея ещё не куплена
    client.patch(f"/api/gifts/{g['id']}", json={"status": "bought"})
    b = client.get("/api/gifts/budget").json()
    assert b == {"planned": 5000, "spent": 3000, "remaining": 2000, "gifts_total": 1, "gifts_given": 0}
    assert client.get("/api/people").json()[0]["gifts"][0]["status"] == "bought"
    assert client.delete(f"/api/people/{p['id']}").status_code == 204
    assert client.get("/api/gifts/budget").json()["gifts_total"] == 0


def test_ai_catalog_fallback(client):
    r = client.post("/api/ai/gift-ideas", json={"interests": "кофе и книги", "budget": 2600}).json()
    assert r["source"] == "catalog"
    assert r["ideas"] and all(i["approx_price"] <= 2600 for i in r["ideas"])
