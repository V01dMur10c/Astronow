from __future__ import annotations

from fastapi import APIRouter

from ..schemas import Settings
from ..storage import store

router = APIRouter(tags=["settings"])


@router.get("/settings", response_model=Settings)
def get_settings():
    return store.load_settings()


@router.put("/settings", response_model=Settings)
def put_settings(s: Settings):
    store.save_settings(s)
    return s
