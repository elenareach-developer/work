from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import Guest, Task
from ..schemas import GuestIn, GuestOut, GuestPatch, TaskIn, TaskOut, TaskPatch

router = APIRouter(prefix="/api", tags=["planning"])


def _get_or_404(db: Session, model, obj_id: int):
    obj = db.get(model, obj_id)
    if obj is None:
        raise HTTPException(404, "Не найдено")
    return obj


# --- Tasks ---
@router.get("/tasks", response_model=list[TaskOut])
def list_tasks(db: Session = Depends(get_db)):
    return db.scalars(select(Task).order_by(Task.id)).all()


@router.post("/tasks", response_model=TaskOut, status_code=201)
def create_task(data: TaskIn, db: Session = Depends(get_db)):
    task = Task(**data.model_dump())
    db.add(task)
    db.commit()
    return task


@router.patch("/tasks/{task_id}", response_model=TaskOut)
def update_task(task_id: int, data: TaskPatch, db: Session = Depends(get_db)):
    task = _get_or_404(db, Task, task_id)
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(task, k, v)
    db.commit()
    return task


@router.delete("/tasks/{task_id}", status_code=204)
def delete_task(task_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Task, task_id))
    db.commit()


# --- Guests ---
@router.get("/guests", response_model=list[GuestOut])
def list_guests(db: Session = Depends(get_db)):
    return db.scalars(select(Guest).order_by(Guest.id)).all()


@router.post("/guests", response_model=GuestOut, status_code=201)
def create_guest(data: GuestIn, db: Session = Depends(get_db)):
    guest = Guest(**data.model_dump())
    db.add(guest)
    db.commit()
    return guest


@router.patch("/guests/{guest_id}", response_model=GuestOut)
def update_guest(guest_id: int, data: GuestPatch, db: Session = Depends(get_db)):
    guest = _get_or_404(db, Guest, guest_id)
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(guest, k, v)
    db.commit()
    return guest


@router.delete("/guests/{guest_id}", status_code=204)
def delete_guest(guest_id: int, db: Session = Depends(get_db)):
    db.delete(_get_or_404(db, Guest, guest_id))
    db.commit()
