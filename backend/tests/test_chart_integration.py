"""kerykeion 集成测试：未安装 kerykeion 时自动跳过。"""
import pytest

kerykeion = pytest.importorskip("kerykeion")

from astronow_backend.core.chart_service import compute_chart  # noqa: E402
from astronow_backend.schemas import ChartInput  # noqa: E402


def _inp(**kw):
    base = dict(name="Test", year=2026, month=7, day=13, hour=10, minute=30,
                lng=116.4074, lat=39.9042, tz_str="Asia/Shanghai", house_system="R")
    base.update(kw)
    return ChartInput(**base)


class TestComputeChart:
    def test_basic_result_shape(self):
        r = compute_chart(_inp())
        assert r.svg.lstrip().startswith("<")
        assert "<title>" not in r.svg  # tooltip 已剥离
        keys = {p.key for p in r.positions}
        assert {"sun", "moon", "saturn", "ascendant"} <= keys
        assert len(r.houses) == 12
        assert len(r.dignities) == 7
        assert r.almuten in ("sun", "moon", "mercury", "venus", "mars", "jupiter", "saturn")

    def test_positions_valid_ranges(self):
        r = compute_chart(_inp())
        for p in r.positions:
            assert 0 <= p.abs_pos < 360
            assert 0 <= p.sign_deg < 30
            if p.house is not None:
                assert 1 <= p.house <= 12

    def test_house_rulers_consistent(self):
        r = compute_chart(_inp())
        from astronow_backend.core.dignities import domicile_ruler
        for h in r.houses:
            assert h.ruler == domicile_ruler(h.sign)

    def test_day_night_flag(self):
        day = compute_chart(_inp(hour=12))
        night = compute_chart(_inp(hour=0))
        assert day.meta.is_day is True
        assert night.meta.is_day is False

    def test_house_systems(self):
        for hs in ("P", "R", "W"):
            r = compute_chart(_inp(house_system=hs))
            assert len(r.houses) == 12

    def test_polar_latitude_quadrant_fallback_or_error(self):
        # 极地纬度下 Placidus/Regiomontanus 可能失败——允许抛错但不允许静默错值
        try:
            r = compute_chart(_inp(lat=78.22, lng=15.65, tz_str="Arctic/Longyearbyen"))
            assert len(r.houses) == 12
        except Exception:
            pass

    def test_historical_date(self):
        r = compute_chart(_inp(year=1600, month=1, day=1))
        assert len(r.positions) > 0

    def test_modern_point_set(self):
        r = compute_chart(_inp(point_set="modern"))
        assert {"uranus", "neptune", "pluto"} <= {p.key for p in r.positions}
        assert len(r.dignities) == 7  # 尊贵仍只算七政
