from sqlalchemy import ForeignKey, Integer, String, Boolean, Float
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


class Task(Base):
    __tablename__ = "tasks"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    title: Mapped[str] = mapped_column(String(200))
    category: Mapped[str] = mapped_column(String(30), default="other")  # decor | food | cleaning | outfit | other
    week: Mapped[str] = mapped_column(String(30), default="week4")  # week4 | week3 | week2 | week1 | dec31
    done: Mapped[bool] = mapped_column(Boolean, default=False)


class Guest(Base):
    __tablename__ = "guests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    status: Mapped[str] = mapped_column(String(20), default="invited")  # invited | yes | no


class Person(Base):
    __tablename__ = "people"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    interests: Mapped[str] = mapped_column(String(300), default="")
    budget: Mapped[float] = mapped_column(Float, default=0)

    gifts: Mapped[list["Gift"]] = relationship(
        back_populates="person", cascade="all, delete-orphan", order_by="Gift.id"
    )


class Gift(Base):
    __tablename__ = "gifts"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    person_id: Mapped[int] = mapped_column(ForeignKey("people.id"))
    title: Mapped[str] = mapped_column(String(200))
    price: Mapped[float] = mapped_column(Float, default=0)
    status: Mapped[str] = mapped_column(String(20), default="idea")  # idea | bought | wrapped | given

    person: Mapped[Person] = relationship(back_populates="gifts")
