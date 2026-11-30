from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

Category = Literal["decor", "food", "cleaning", "outfit", "other"]
Week = Literal["week4", "week3", "week2", "week1", "dec31"]
GuestStatus = Literal["invited", "yes", "no"]
GiftStatus = Literal["idea", "bought", "wrapped", "given"]


class ORM(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# --- Tasks ---
class TaskIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    category: Category = "other"
    week: Week = "week4"


class TaskPatch(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    category: Category | None = None
    week: Week | None = None
    done: bool | None = None


class TaskOut(ORM):
    id: int
    title: str
    category: Category
    week: Week
    done: bool


# --- Guests ---
class GuestIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    status: GuestStatus = "invited"


class GuestPatch(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=100)
    status: GuestStatus | None = None


class GuestOut(ORM):
    id: int
    name: str
    status: GuestStatus


# --- People & gifts ---
class GiftIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    price: float = Field(default=0, ge=0)
    status: GiftStatus = "idea"


class GiftPatch(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    price: float | None = Field(default=None, ge=0)
    status: GiftStatus | None = None


class GiftOut(ORM):
    id: int
    person_id: int
    title: str
    price: float
    status: GiftStatus


class PersonIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    interests: str = Field(default="", max_length=300)
    budget: float = Field(default=0, ge=0)


class PersonOut(ORM):
    id: int
    name: str
    interests: str
    budget: float
    gifts: list[GiftOut]


class BudgetOut(BaseModel):
    planned: float
    spent: float
    remaining: float
    gifts_total: int
    gifts_given: int


# --- AI ---
class GiftIdeasIn(BaseModel):
    interests: str = Field(min_length=1, max_length=300)
    budget: float = Field(default=3000, ge=0)
    recipient: str = Field(default="", max_length=100)


class GiftIdea(BaseModel):
    title: str
    why: str
    approx_price: float


class GiftIdeasOut(BaseModel):
    source: Literal["claude", "catalog"]
    ideas: list[GiftIdea]
