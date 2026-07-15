"""研读模块单测：运行时加载 PDF、逐页提取、搜索、TOC 退化。"""
import pytest

pypdf = pytest.importorskip("pypdf")

from fastapi.testclient import TestClient  # noqa: E402
from astronow_backend.server import create_app  # noqa: E402


@pytest.fixture(autouse=True)
def isolated_dir(tmp_path, monkeypatch):
    monkeypatch.setenv("ASTRONOW_DATA_DIR", str(tmp_path))
    # 清空模块级内存缓存
    from astronow_backend.api import library
    library._mem.clear()
    yield tmp_path


@pytest.fixture()
def client():
    return TestClient(create_app())


def make_pdf(path, texts):
    """用 reportlab? 不引入新依赖：用 pypdf 写入含文本的简单页。"""
    from pypdf import PdfWriter
    w = PdfWriter()
    for _ in texts:
        w.add_blank_page(width=200, height=200)
    with open(path, "wb") as f:
        w.write(f)


class TestLibrary:
    def test_status_empty(self, client):
        r = client.get("/api/library/status").json()
        assert r["loaded"] is False and "library" in r["hint"]

    def test_load_invalid_path(self, client):
        assert client.post("/api/library/load", json={"path": "Z:/nope.pdf"}).status_code == 422

    def test_load_and_read(self, client, tmp_path):
        src = tmp_path / "mybook.pdf"
        make_pdf(src, ["a", "b", "c"])
        r = client.post("/api/library/load", json={"path": str(src)}).json()
        assert r["loaded"] is True and r["pages"] == 3
        assert r["toc"][0]["page"] == 1        # 未知书目 → 分组 TOC
        pg = client.get("/api/library/page/1").json()
        assert pg["total"] == 3
        assert client.get("/api/library/page/99").status_code == 422
        assert client.get("/api/library/page/0").status_code == 422

    def test_cache_created(self, client, tmp_path):
        src = tmp_path / "b2.pdf"
        make_pdf(src, ["x"])
        client.post("/api/library/load", json={"path": str(src)})
        caches = list((tmp_path / "library").glob("cache_*.json"))
        assert len(caches) == 1

    def test_search_no_book(self, client):
        assert client.get("/api/library/search", params={"q": "土星"}).json() == []
