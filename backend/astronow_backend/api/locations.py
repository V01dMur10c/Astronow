from __future__ import annotations

from fastapi import APIRouter, HTTPException

from ..core import cities
from ..core.tz import tz_at
from ..schemas import City, SavedLocation
from ..storage import store

router = APIRouter(tags=["locations"])


@router.get("/locations/search", response_model=list[City])
def search(q: str, limit: int = 20):
    return cities.search(q, limit=min(limit, 50))


@router.get("/locations/tz")
def timezone_of(lat: float, lng: float):
    return {"tz_str": tz_at(lat, lng)}


@router.get("/locations/saved", response_model=list[SavedLocation])
def saved():
    return store.list_locations()


@router.post("/locations/saved", response_model=SavedLocation)
def add(loc: SavedLocation):
    return store.add_location(loc)


@router.delete("/locations/saved/{loc_id}")
def remove(loc_id: str):
    if not store.delete_location(loc_id):
        raise HTTPException(status_code=404, detail="location not found")
    return {"ok": True}
