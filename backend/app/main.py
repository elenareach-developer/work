from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import select

from .db import Base, SessionLocal, engine
from .models import Task
from .routers import ai, content, gifts, planning

DEFAULT_TASKS = [
    ("Выбрать тему и дресс-код бала", "outfit", "week4"),
    ("Разослать приглашения гостям", "other", "week4"),
    ("Составить список подарков", "other", "week4"),
    ("Купить ёлку и золотые игрушки", "decor", "week3"),
    ("Заказать подарки с доставкой", "other", "week3"),
    ("Выбрать вечерний наряд и маску", "outfit", "week2"),
    ("Генеральная уборка", "cleaning", "week2"),
    ("Купить продукты по меню", "food", "week1"),
    ("Упаковать подарки", "decor", "week1"),
    ("Приготовить праздничный ужин", "food", "dec31"),
    ("Охладить шампанское", "food", "dec31"),
    ("Зажечь свечи и включить вальс", "decor", "dec31"),
]


def seed_tasks() -> None:
    with SessionLocal() as db:
        if db.scalar(select(Task.id).limit(1)) is None:
            db.add_all(Task(title=t, category=c, week=w) for t, c, w in DEFAULT_TASKS)
            db.commit()


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(engine)
    seed_tasks()
    yield


app = FastAPI(title="Bonne Année! API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

for r in (content.router, planning.router, gifts.router, ai.router):
    app.include_router(r)


@app.get("/api/health")
def health():
    return {"status": "ok"}
