"""时间/坐标解析单测（含边界与非法输入）。"""
import pytest

from astronow_backend.core.parse import parse_coords_text, parse_datetime_text


class TestParseDatetime:
    @pytest.mark.parametrize("text,expect", [
        ("2026-07-13 14:30", (2026, 7, 13, 14, 30, 0)),
        ("2026-07-13 14:30:45", (2026, 7, 13, 14, 30, 45)),
        ("2026/7/13 14:30", (2026, 7, 13, 14, 30, 0)),
        ("2026-07-13T14:30:00", (2026, 7, 13, 14, 30, 0)),
        ("2026年07月13日 14:30", (2026, 7, 13, 14, 30, 0)),
        ("2026-07-13", (2026, 7, 13, 0, 0, 0)),
    ])
    def test_formats(self, text, expect):
        dt = parse_datetime_text(text)
        assert (dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second) == expect

    def test_historical_date(self):
        dt = parse_datetime_text("1600-01-01 12:00")
        assert dt.year == 1600

    @pytest.mark.parametrize("bad", ["", "   ", "not a date", "2026-13-45 99:99"])
    def test_invalid(self, bad):
        with pytest.raises(ValueError):
            parse_datetime_text(bad)


class TestParseCoords:
    def test_decimal_lat_lng(self):
        lat, lng = parse_coords_text("39.9042, 116.4074")
        assert lat == pytest.approx(39.9042)
        assert lng == pytest.approx(116.4074)

    def test_negative_decimal(self):
        lat, lng = parse_coords_text("-33.8688, 151.2093")
        assert lat == pytest.approx(-33.8688)

    def test_hemisphere_suffix(self):
        lat, lng = parse_coords_text("39.9N, 116.4E")
        assert (lat, lng) == (pytest.approx(39.9), pytest.approx(116.4))

    def test_hemisphere_prefix(self):
        lat, lng = parse_coords_text("N39.9 E116.4")
        assert (lat, lng) == (pytest.approx(39.9), pytest.approx(116.4))

    def test_lng_first_with_letters(self):
        lat, lng = parse_coords_text("116.4E, 39.9N")
        assert (lat, lng) == (pytest.approx(39.9), pytest.approx(116.4))

    def test_west_south(self):
        lat, lng = parse_coords_text("34.05N 118.24W")
        assert lng == pytest.approx(-118.24)

    def test_dms(self):
        lat, lng = parse_coords_text("39°54'14\"N, 116°23'29\"E")
        assert lat == pytest.approx(39 + 54 / 60 + 14 / 3600, abs=1e-4)
        assert lng == pytest.approx(116 + 23 / 60 + 29 / 3600, abs=1e-4)

    def test_boundary_values(self):
        assert parse_coords_text("90, 180") == (90.0, 180.0)
        assert parse_coords_text("-90, -180") == (-90.0, -180.0)

    @pytest.mark.parametrize("bad", ["", "91, 0", "0, 181", "abc", "39.9"])
    def test_invalid(self, bad):
        with pytest.raises(ValueError):
            parse_coords_text(bad)
