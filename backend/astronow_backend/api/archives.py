from __future__ import annotations

from fastapi import APIRouter, HTTPException

from ..schemas import ArchiveSummary, ChartArchive
from ..storage import store

router = APIRouter(tags=["archives"])


@router.get("/archives", response_model=list[ArchiveSummary])
def list_all():
    return store.list_archives()


@router.post("/archives", response_model=ChartArchive)
def save(archive: ChartArchive):
    try:
        return store.save_archive(archive)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))


@router.get("/archives/{archive_id}", response_model=ChartArchive)
def get(archive_id: str):
    a = store.load_archive(archive_id)
    if a is None:
        raise HTTPException(status_code=404, detail="archive not found")
    return a


@router.delete("/archives/{archive_id}")
def remove(archive_id: str):
    if not store.delete_archive(archive_id):
        raise HTTPException(status_code=404, detail="archive not found")
    return {"ok": True}
