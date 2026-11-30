"""Подбор идей подарков: через Claude, а без ключа — из встроенного каталога."""

import logging
import os
import re

import anthropic
from fastapi import APIRouter
from pydantic import BaseModel

from ..schemas import GiftIdea, GiftIdeasIn, GiftIdeasOut

log = logging.getLogger(__name__)
router = APIRouter(prefix="/api/ai", tags=["ai"])

MODEL = os.getenv("CLAUDE_MODEL", "claude-opus-5-5")

SYSTEM = (
    "Ты — стильный новогодний консультант по подаркам в духе дворцового бала. "
    "Предлагай конкретные, реально существующие типы подарков, которые можно купить в России. "
    "Укладывайся в бюджет. Пиши по-русски, коротко и с теплом."
)


class _Ideas(BaseModel):
    ideas: list[GiftIdea]


# Каталог на случай, когда Claude недоступен
CATALOG: dict[str, list[tuple[str, str, float]]] = {
    "книг|чтен|литерат": [("Подарочное издание классики", "Красивый переплёт для книжной полки", 2500),
                          ("Подписка на электронную библиотеку", "Сотни книг на весь год", 2000)],
    "кофе|чай": [("Набор зернового кофе из разных стран", "Кофейное путешествие по миру", 2500),
                 ("Фарфоровая чайная пара", "Дворцовое чаепитие каждый день", 3000)],
    "спорт|бег|йог|фитнес": [("Коврик для йоги премиум", "Мотивация на новый год", 3500),
                             ("Умный фитнес-браслет", "Шаги, сон и пульс под контролем", 5000)],
    "кух|готов|еда": [("Курс мастер-класса от шефа", "Впечатление вместо вещи", 4500),
                      ("Набор специй в деревянной шкатулке", "Аромат для каждого блюда", 2000)],
    "музык": [("Виниловая пластинка любимого исполнителя", "Тёплый звук и ретро-шарм", 3000),
              ("Билеты на концерт", "Вечер, который запомнится", 5000)],
    "игр|гейм": [("Настольная игра для компании", "Повод собраться снова", 3000),
                 ("Подарочная карта игрового магазина", "Пусть выберет сам", 2000)],
    "путешеств": [("Кожаная обложка для паспорта", "Стиль в каждой поездке", 2500),
                  ("Скретч-карта мира", "Отмечать новые страны", 1500)],
    "красот|косметик|уход": [("Набор ароматных свечей", "Дворцовый уют дома", 2500),
                             ("Сертификат в SPA", "Время только для себя", 5000)],
}
DEFAULT = [("Сертификат на впечатление", "Подарите эмоции, а не вещь", 3000),
           ("Именной ёлочный шар ручной работы", "Будет напоминать о вас каждый Новый год", 1500),
           ("Плед и набор какао", "Уют на все зимние вечера", 2500)]


def catalog_ideas(interests: str, budget: float) -> list[GiftIdea]:
    text = interests.lower()
    pool = [item for pat, items in CATALOG.items() if re.search(pat, text) for item in items] + DEFAULT
    fits = [i for i in pool if budget <= 0 or i[2] <= budget] or sorted(pool, key=lambda i: i[2])[:3]
    return [GiftIdea(title=t, why=w, approx_price=p) for t, w, p in fits[:5]]


def claude_ideas(data: GiftIdeasIn) -> list[GiftIdea] | None:
    try:
        client = anthropic.Anthropic()
        response = client.beta.messages.parse(
            model=MODEL,
            max_tokens=4000,
            system=SYSTEM,
            output_config={"effort": "low"},
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
            output_format=_Ideas,
            messages=[{
                "role": "user",
                "content": (
                    f"Предложи 5 идей новогоднего подарка.\n"
                    f"Для кого: {data.recipient or 'близкий человек'}\n"
                    f"Интересы: {data.interests}\n"
                    f"Бюджет: до {data.budget:.0f} ₽\n"
                    "approx_price — примерная цена в рублях."
                ),
            }],
        )
    except (anthropic.APIError, anthropic.AnthropicError, TypeError) as exc:
        log.info("Claude недоступен, используем каталог: %s", exc)
        return None
    if response.stop_reason == "refusal" or response.parsed_output is None:
        return None
    return response.parsed_output.ideas[:5]


@router.post("/gift-ideas", response_model=GiftIdeasOut)
def gift_ideas(data: GiftIdeasIn):
    ideas = claude_ideas(data)
    if ideas:
        return GiftIdeasOut(source="claude", ideas=ideas)
    return GiftIdeasOut(source="catalog", ideas=catalog_ideas(data.interests, data.budget))
