import json
import random
from functools import lru_cache
from pathlib import Path

from fastapi import APIRouter, HTTPException, Query

SEED_DIR = Path(__file__).resolve().parent.parent / "seed"

router = APIRouter(prefix="/api", tags=["content"])


@lru_cache
def load_ideas() -> list[dict]:
    return json.loads((SEED_DIR / "ideas.json").read_text(encoding="utf-8"))


@lru_cache
def load_traditions() -> list[dict]:
    return json.loads((SEED_DIR / "traditions.json").read_text(encoding="utf-8"))


@router.get("/ideas")
def list_ideas(
    format: str | None = Query(default=None, description="home | outdoor"),
    budget: str | None = Query(default=None, description="low | medium | high"),
):
    ideas = load_ideas()
    if format:
        ideas = [i for i in ideas if i["format"] == format]
    if budget:
        ideas = [i for i in ideas if i["budget"] == budget]
    # «Дворцовый бал» всегда первый
    return sorted(ideas, key=lambda i: not i["featured"])


@router.get("/ideas/{idea_id}")
def get_idea(idea_id: str):
    for idea in load_ideas():
        if idea["id"] == idea_id:
            return idea
    raise HTTPException(404, "Идея не найдена")


@router.get("/traditions")
def list_traditions(country: str | None = None):
    items = load_traditions()
    if country:
        items = [t for t in items if country.lower() in t["country"].lower()]
    return items


@router.get("/traditions/random")
def random_tradition():
    return random.choice(load_traditions())


@router.get("/event")
def event_info():
    return {
        "title": "Дворцовый бал · Bonne Année 2027",
        "starts_at": "2026-12-31T20:00:00",
        "midnight": "2027-01-01T00:00:00",
        "theme": "palace-ball",
    }
