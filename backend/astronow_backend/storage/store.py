"""用户数据持久化：config.json / saved_locations.json / charts/*.json。

便携式设计：默认写到项目根 userdata/，可用环境变量 ASTRONOW_DATA_DIR 覆盖（测试用）。
"""
from __future__ import annotations

import json
import os
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

from ..schemas import ArchiveSummary, ChartArchive, SavedLocation, Settings, SCHEMA_VERSION


def data_dir() -> Path:
    env = os.environ.get("ASTRONOW_DATA_DIR")
    if env:
        base = Path(env)
    elif getattr(sys, "frozen", False):
        base = Path(sys.executable).resolve().parent / "userdata"   # exe 旁（便携式）
    else:
        base = Path(__file__).resolve().parents[3] / "userdata"
    (base / "charts").mkdir(parents=True, exist_ok=True)
    return base


def _read_json(path: Path, default):
    if not path.exists():
        return default
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return default


def _write_json(path: Path, data) -> None:
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(json.dumps(data, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp.replace(path)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


# ---------- 设置 ----------

def load_settings() -> Settings:
    return Settings(**_read_json(data_dir() / "config.json", {}))


def save_settings(s: Settings) -> None:
    _write_json(data_dir() / "config.json", s.model_dump())


# ---------- 收藏地点 ----------

def list_locations() -> list[SavedLocation]:
    raw = _read_json(data_dir() / "saved_locations.json", [])
    return [SavedLocation(**x) for x in raw]


def add_location(loc: SavedLocation) -> SavedLocation:
    locs = list_locations()
    loc.id = loc.id or uuid.uuid4().hex
    locs.append(loc)
    _write_json(data_dir() / "saved_locations.json", [x.model_dump() for x in locs])
    return loc


def delete_location(loc_id: str) -> bool:
    locs = list_locations()
    remain = [x for x in locs if x.id != loc_id]
    if len(remain) == len(locs):
        return False
    _write_json(data_dir() / "saved_locations.json", [x.model_dump() for x in remain])
    return True


# ---------- 星盘存档 ----------

def _archive_path(archive_id: str) -> Path:
    if not archive_id or any(c in archive_id for c in "/\\."):
        raise ValueError(f"invalid archive id: {archive_id!r}")
    return data_dir() / "charts" / f"{archive_id}.json"


def list_archives() -> list[ArchiveSummary]:
    out = []
    for f in sorted((data_dir() / "charts").glob("*.json")):
        raw = _read_json(f, None)
        if not raw:
            continue
        form = raw.get("form", {}) or {}
        out.append(ArchiveSummary(
            id=raw.get("id", f.stem), title=raw.get("title", ""),
            created_at=raw.get("created_at", ""), updated_at=raw.get("updated_at", ""),
            querent_name=form.get("querent_name", ""), category=form.get("category", ""),
        ))
    out.sort(key=lambda x: x.updated_at, reverse=True)
    return out


def save_archive(a: ChartArchive) -> ChartArchive:
    now = _now_iso()
    if not a.id:
        a.id = uuid.uuid4().hex
        a.created_at = a.created_at or now
    a.updated_at = now
    a.schema_version = SCHEMA_VERSION
    if not a.title:
        a.title = a.form.querent_name or a.input.name or a.id[:8]
    _write_json(_archive_path(a.id), a.model_dump())
    return a


def load_archive(archive_id: str) -> ChartArchive | None:
    raw = _read_json(_archive_path(archive_id), None)
    if raw is None:
        return None
    # schema 迁移入口：低版本存档在此升级
    return ChartArchive(**raw)


def delete_archive(archive_id: str) -> bool:
    p = _archive_path(archive_id)
    if p.exists():
        p.unlink()
        return True
    return False
