"""存档/配置/收藏地点持久化单测（临时目录隔离）。"""
import pytest

from astronow_backend.schemas import ChartArchive, ChartInput, Note, QuerentForm, SavedLocation, Settings
from astronow_backend.storage import store


@pytest.fixture(autouse=True)
def isolated_dir(tmp_path, monkeypatch):
    monkeypatch.setenv("ASTRONOW_DATA_DIR", str(tmp_path))
    yield tmp_path


def _input():
    return ChartInput(year=2026, month=7, day=13, hour=10, minute=30,
                      lng=116.4, lat=39.9, tz_str="Asia/Shanghai")


class TestSettings:
    def test_default_when_missing(self):
        s = store.load_settings()
        assert s.language == "zh-CN" and s.house_system == "R"

    def test_roundtrip(self):
        s = Settings(language="en", theme="light", display={"dignities": True})
        store.save_settings(s)
        loaded = store.load_settings()
        assert loaded.language == "en" and loaded.display["dignities"] is True

    def test_corrupt_config_falls_back(self, isolated_dir):
        (isolated_dir / "config.json").write_text("{bad json", encoding="utf-8")
        assert store.load_settings().language == "zh-CN"


class TestLocations:
    def test_add_list_delete(self):
        loc = store.add_location(SavedLocation(name="家", lng=116.4, lat=39.9, tz_str="Asia/Shanghai"))
        assert loc.id
        assert len(store.list_locations()) == 1
        assert store.delete_location(loc.id) is True
        assert store.list_locations() == []

    def test_delete_missing(self):
        assert store.delete_location("nope") is False


class TestArchives:
    def test_save_assigns_id_and_title(self):
        a = store.save_archive(ChartArchive(
            input=_input(), form=QuerentForm(querent_name="张三", category="wealth")))
        assert a.id and a.created_at and a.updated_at
        assert a.title == "张三"

    def test_roundtrip_with_notes(self):
        a = ChartArchive(input=_input(),
                         notes=[Note(target_type="house", target_key="7", text="对方/失物")])
        saved = store.save_archive(a)
        loaded = store.load_archive(saved.id)
        assert loaded is not None
        assert loaded.notes[0].target_key == "7"
        assert loaded.schema_version == 1

    def test_list_summaries(self):
        store.save_archive(ChartArchive(input=_input(), form=QuerentForm(querent_name="A")))
        store.save_archive(ChartArchive(input=_input(), form=QuerentForm(querent_name="B")))
        summaries = store.list_archives()
        assert len(summaries) == 2
        assert {s.querent_name for s in summaries} == {"A", "B"}

    def test_load_missing(self):
        assert store.load_archive("deadbeef") is None

    def test_delete(self):
        a = store.save_archive(ChartArchive(input=_input()))
        assert store.delete_archive(a.id) is True
        assert store.delete_archive(a.id) is False

    def test_path_traversal_rejected(self):
        with pytest.raises(ValueError):
            store.load_archive("../evil")
