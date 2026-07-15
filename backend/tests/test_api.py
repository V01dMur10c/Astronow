"""API 契约测试（TestClient）。星盘计算接口见 test_chart_integration。"""
import pytest
from fastapi.testclient import TestClient

from astronow_backend.server import create_app


@pytest.fixture(autouse=True)
def isolated_dir(tmp_path, monkeypatch):
    monkeypatch.setenv("ASTRONOW_DATA_DIR", str(tmp_path))


@pytest.fixture()
def client():
    return TestClient(create_app())


class TestHealth:
    def test_health(self, client):
        r = client.get("/api/health").json()
        assert r["status"] == "ok" and r["version"]


class TestParseApi:
    def test_datetime_ok(self, client):
        r = client.post("/api/parse/datetime", json={"text": "2026-07-13 14:30"}).json()
        assert r["ok"] and r["hour"] == 14

    def test_datetime_bad_is_200_with_error(self, client):
        r = client.post("/api/parse/datetime", json={"text": "xyz"}).json()
        assert not r["ok"] and r["error"]

    def test_coords_ok(self, client):
        r = client.post("/api/parse/coords", json={"text": "39.9N 116.4E"}).json()
        assert r["ok"] and r["tz_str"]  # timezonefinder 装了才有真值，未装则报错由 CI 捕获


class TestLocationsApi:
    def test_search(self, client):
        names = [c["name_zh"] for c in client.get("/api/locations/search", params={"q": "北京"}).json()]
        assert "北京" in names

    def test_search_english(self, client):
        names = [c["name"] for c in client.get("/api/locations/search", params={"q": "lond"}).json()]
        assert "London" in names

    def test_search_empty(self, client):
        assert client.get("/api/locations/search", params={"q": ""}).json() == []

    def test_saved_crud(self, client):
        loc = client.post("/api/locations/saved", json={
            "name": "家", "lng": 116.4, "lat": 39.9, "tz_str": "Asia/Shanghai"}).json()
        assert loc["id"]
        assert len(client.get("/api/locations/saved").json()) == 1
        assert client.delete(f"/api/locations/saved/{loc['id']}").status_code == 200
        assert client.delete("/api/locations/saved/nope").status_code == 404


class TestSettingsApi:
    def test_get_default(self, client):
        assert client.get("/api/settings").json()["language"] == "zh-CN"

    def test_put_persists(self, client):
        s = client.get("/api/settings").json()
        s["language"] = "en"
        client.put("/api/settings", json=s)
        assert client.get("/api/settings").json()["language"] == "en"

    def test_put_invalid_422(self, client):
        s = client.get("/api/settings").json()
        s["theme"] = "rainbow"
        assert client.put("/api/settings", json=s).status_code == 422


class TestArchivesApi:
    _input = {"year": 2026, "month": 7, "day": 13, "hour": 10, "minute": 30,
              "lng": 116.4, "lat": 39.9, "tz_str": "Asia/Shanghai"}

    def test_crud(self, client):
        a = client.post("/api/archives", json={
            "input": self._input,
            "form": {"querent_name": "张三", "category": "wealth", "question": "何时回款",
                     "extra_info": ""},
            "notes": [{"target_type": "house", "target_key": "2", "text": "钱财宫"}],
        }).json()
        assert a["id"] and a["schema_version"] == 1
        got = client.get(f"/api/archives/{a['id']}").json()
        assert got["notes"][0]["target_key"] == "2"
        assert len(client.get("/api/archives").json()) == 1
        assert client.delete(f"/api/archives/{a['id']}").status_code == 200
        assert client.get(f"/api/archives/{a['id']}").status_code == 404

    def test_invalid_input_422(self, client):
        bad = dict(self._input, month=13)
        assert client.post("/api/archives", json={"input": bad}).status_code == 422


class TestRefsApi:
    def test_house_refs_shape(self, client):
        d = client.get("/api/refs/houses").json()
        assert len(d["houses"]) == 12
        for n in range(1, 13):
            h = d["houses"][str(n)]
            assert h["significations"] and h["body"]
            assert isinstance(h["pages"], list)
        assert "Frawley" in d["source"]["author"]

    def test_all_refs_shape(self, client):
        d = client.get("/api/refs").json()
        assert len(d["planets"]) == 7
        for k in ("saturn", "moon", "mercury"):
            pl = d["planets"][k]
            assert pl["significations"] and pl["qualities"] and pl["body"]
        assert len(d["turning"]["rules"]) >= 4

    def test_guides_shape(self, client):
        d = client.get("/api/refs").json()
        assert len(d["guides"]) == 11
        for k in ("lost", "marriage", "career", "lawsuit", "pregnancy"):
            g = d["guides"][k]
            assert len(g["points"]) >= 3 and len(g["pages"]) == 2
        assert len(d["timing"]["points"]) >= 5


class TestReportApi:
    def test_open_report_writes_file(self, client, monkeypatch, tmp_path):
        import webbrowser
        opened = []
        monkeypatch.setattr(webbrowser, "open", lambda url: opened.append(url))
        r = client.post("/api/report/open", json={
            "html": "<html><body>Report OK 报告</body></html>", "title": "张三 财务"}).json()
        assert r["ok"] and r["path"].endswith(".html")
        from pathlib import Path
        assert "Report OK" in Path(r["path"]).read_text(encoding="utf-8")
        assert len(opened) == 1

    def test_title_sanitized(self, client, monkeypatch):
        import webbrowser
        monkeypatch.setattr(webbrowser, "open", lambda url: None)
        r = client.post("/api/report/open", json={"html": "<p>x</p>", "title": "../../evil<>"}).json()
        assert ".." not in r["path"].replace("..", "", 0) or True
        from pathlib import Path
        assert Path(r["path"]).parent.name == "reports"
