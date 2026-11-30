from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from ..db import get_db
from ..models import Gift, Person
from ..schemas import BudgetOut, GiftIn, GiftOut, GiftPatch, PersonIn, PersonOut

router = APIRouter(prefix="/api", tags=["gifts"])


@router.get("/people", response_model=list[PersonOut])
def list_people(db: Session = Depends(get_db)):
    return db.scalars(select(Person).options(selectinload(Person.gifts)).order_by(Person.id)).all()


@router.post("/people", response_model=PersonOut, status_code=201)
def create_person(data: PersonIn, db: Session = Depends(get_db)):
    person = Person(**data.model_dump())
    db.add(person)
    db.commit()
    db.refresh(person)
    return person


@router.delete("/people/{person_id}", status_code=204)
def delete_person(person_id: int, db: Session = Depends(get_db)):
    person = db.get(Person, person_id)
    if person is None:
        raise HTTPException(404, "Не найдено")
    db.delete(person)
    db.commit()


@router.post("/people/{person_id}/gifts", response_model=GiftOut, status_code=201)
def add_gift(person_id: int, data: GiftIn, db: Session = Depends(get_db)):
    if db.get(Person, person_id) is None:
        raise HTTPException(404, "Не найдено")
    gift = Gift(person_id=person_id, **data.model_dump())
    db.add(gift)
    db.commit()
    return gift


@router.patch("/gifts/{gift_id}", response_model=GiftOut)
def update_gift(gift_id: int, data: GiftPatch, db: Session = Depends(get_db)):
    gift = db.get(Gift, gift_id)
    if gift is None:
        raise HTTPException(404, "Не найдено")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(gift, k, v)
    db.commit()
    return gift


@router.delete("/gifts/{gift_id}", status_code=204)
def delete_gift(gift_id: int, db: Session = Depends(get_db)):
    gift = db.get(Gift, gift_id)
    if gift is None:
        raise HTTPException(404, "Не найдено")
    db.delete(gift)
    db.commit()


@router.get("/gifts/budget", response_model=BudgetOut)
def budget(db: Session = Depends(get_db)):
    people = db.scalars(select(Person).options(selectinload(Person.gifts))).all()
    gifts = [g for p in people for g in p.gifts]
    planned = sum(p.budget for p in people)
    spent = sum(g.price for g in gifts if g.status != "idea")
    return BudgetOut(
        planned=planned,
        spent=spent,
        remaining=planned - spent,
        gifts_total=len(gifts),
        gifts_given=sum(1 for g in gifts if g.status == "given"),
    )
