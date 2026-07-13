from __future__ import annotations

from fastapi import APIRouter

from ..core.parse import parse_coords_text, parse_datetime_text
from ..core.tz import tz_at
from ..schemas import (
    ParseCoordsRequest, ParseCoordsResponse,
    ParseDatetimeRequest, ParseDatetimeResponse,
)

router = APIRouter(tags=["parse"])


@router.post("/parse/datetime", response_model=ParseDatetimeResponse)
def parse_dt(req: ParseDatetimeRequest):
    try:
        dt = parse_datetime_text(req.text)
        return ParseDatetimeResponse(
            ok=True, year=dt.year, month=dt.month, day=dt.day,
            hour=dt.hour, minute=dt.minute, second=dt.second,
        )
    except ValueError as e:
        return ParseDatetimeResponse(ok=False, error=str(e))


@router.post("/parse/coords", response_model=ParseCoordsResponse)
def parse_coords(req: ParseCoordsRequest):
    try:
        lat, lng = parse_coords_text(req.text)
        return ParseCoordsResponse(ok=True, lat=lat, lng=lng, tz_str=tz_at(lat, lng))
    except ValueError as e:
        return ParseCoordsResponse(ok=False, error=str(e))
