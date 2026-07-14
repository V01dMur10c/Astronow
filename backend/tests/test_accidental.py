"""偶然尊贵 / 月亮空虚 / 考虑事项 / 入离相 单测（纯离线）。"""
import pytest

from astronow_backend.core import accidental as acc


def P(abs_pos, speed=1.0, house=None):
    return {"abs_pos": abs_pos, "speed": speed, "house": house}


class TestSunRelation:
    def test_cazimi(self):
        assert acc.sun_relation("venus", 100.2, 100.0) == "cazimi"

    def test_cazimi_boundary(self):
        assert acc.sun_relation("venus", 100 + 17 / 60, 100.0) == "cazimi"

    def test_combust(self):
        assert acc.sun_relation("venus", 105.0, 100.0) == "combust"
        assert acc.sun_relation("venus", 108.5, 100.0) == "combust"

    def test_under_beams(self):
        assert acc.sun_relation("venus", 112.0, 100.0) == "under_beams"

    def test_free(self):
        assert acc.sun_relation("venus", 120.0, 100.0) == "free"

    def test_sun_itself(self):
        assert acc.sun_relation("sun", 100.0, 100.0) == "free"

    def test_wraparound(self):
        assert acc.sun_relation("venus", 359.0, 2.0) == "combust"


class TestOrientality:
    def test_oriental(self):
        # 行星黄经在太阳之前（升起更早）
        assert acc.is_oriental(80.0, 100.0) is True

    def test_occidental(self):
        assert acc.is_oriental(120.0, 100.0) is False

    def test_wraparound(self):
        assert acc.is_oriental(350.0, 10.0) is True


class TestSpeed:
    def test_swift_slow_average(self):
        assert acc.speed_state("moon", 14.5) == "swift"
        assert acc.speed_state("moon", 11.8) == "slow"
        assert acc.speed_state("moon", 13.2) == "average"
        assert acc.speed_state("mercury", None) == "unknown"

    def test_retrograde_speed_uses_abs(self):
        assert acc.speed_state("mercury", -1.6) == "swift"


class TestMoonLight:
    def test_increasing(self):
        assert acc.moon_increasing(150.0, 100.0) is True   # 朔后

    def test_decreasing(self):
        assert acc.moon_increasing(50.0, 100.0) is False   # 望后


class TestBesieged:
    def test_besieged(self):
        pos = {"mars": P(100), "venus": P(110), "saturn": P(120),
               "sun": P(200), "moon": P(250), "mercury": P(210), "jupiter": P(300)}
        assert acc.is_besieged("venus", pos) is True

    def test_not_besieged_with_intervener(self):
        pos = {"mars": P(100), "venus": P(110), "jupiter": P(115), "saturn": P(120),
               "sun": P(200), "moon": P(250), "mercury": P(210)}
        assert acc.is_besieged("venus", pos) is False

    def test_malefic_never_besieged(self):
        pos = {"mars": P(100), "saturn": P(120), "sun": P(110)}
        assert acc.is_besieged("mars", pos) is False


class TestAccidentalRow:
    def test_angular_direct_scores(self):
        pos = {"sun": P(10, 1.0, 9), "jupiter": P(200, 0.09, 1)}
        row = acc.accidental_row("jupiter", pos, is_day=True)
        keys = {i["key"] for i in row["items"]}
        assert "house_1" in keys and "direct" in keys
        assert row["score"] == sum(i["score"] for i in row["items"])

    def test_joy(self):
        pos = {"sun": P(10, 1.0, 9), "mercury": P(200, 1.4, 1)}
        row = acc.accidental_row("sun", pos, is_day=True)
        assert "joy" in {i["key"] for i in row["items"]}   # 太阳喜乐九宫

    def test_combust_penalty(self):
        pos = {"sun": P(100, 1.0, 10), "mars": P(103, 0.5, 10)}
        row = acc.accidental_row("mars", pos, is_day=True)
        assert "combust" in {i["key"] for i in row["items"]}

    def test_partile_conj_benefic(self):
        pos = {"sun": P(200, 1.0, 4), "venus": P(100.5, 1.2, 10), "jupiter": P(100, 0.08, 10)}
        row = acc.accidental_row("venus", pos, is_day=True)
        assert "partile_conj_jupiter" in {i["key"] for i in row["items"]}


class TestMoonVoc:
    def test_not_void(self):
        # 月亮 10° 白羊，火星 15° 白羊 → 5° 后合相
        pos = {"moon": P(10, 13.0), "mars": P(15, 0.5), "sun": P(200, 1.0),
               "mercury": P(210, 1.3), "venus": P(220, 1.2),
               "jupiter": P(230, 0.08), "saturn": P(240, 0.03)}
        r = acc.moon_void_of_course(pos)
        assert r["void"] is False
        assert r["next_aspects"][0]["planet"] == "mars"
        assert r["next_aspects"][0]["in_degrees"] == pytest.approx(5.0)

    def test_void(self):
        # 月亮 29° 白羊，仅剩 1°，无任何相位落点
        pos = {"moon": P(29, 13.0), "sun": P(200, 1.0), "mercury": P(210, 1.3),
               "venus": P(220, 1.2), "mars": P(233, 0.5),
               "jupiter": P(245, 0.08), "saturn": P(257, 0.03)}
        r = acc.moon_void_of_course(pos)
        assert r["void"] is True
        assert r["deg_left_in_sign"] == pytest.approx(1.0)


class TestConsiderations:
    def _base(self):
        return {"moon": P(10, 13.0), "sun": P(15, 1.0), "mercury": P(210, 1.3),
                "venus": P(220, 1.2), "mars": P(233, 0.5),
                "jupiter": P(245, 0.08), "saturn": P(257, 0.03, 5)}

    def test_asc_too_early(self):
        assert "asc_too_early" in acc.considerations(self._base(), asc_pos=31.0)

    def test_asc_too_late(self):
        assert "asc_too_late" in acc.considerations(self._base(), asc_pos=58.5)

    def test_via_combusta(self):
        pos = self._base()
        pos["moon"] = P(200, 13.0)   # 天秤 20°
        assert "moon_via_combusta" in acc.considerations(pos, asc_pos=45.0)

    def test_saturn_in_7th(self):
        pos = self._base()
        pos["saturn"] = P(257, 0.03, 7)
        assert "saturn_in_7th" in acc.considerations(pos, asc_pos=45.0)

    def test_clean_chart(self):
        out = acc.considerations(self._base(), asc_pos=45.0)
        assert "asc_too_early" not in out and "saturn_in_7th" not in out


class TestApplying:
    def test_moon_applying_conjunction(self):
        # 月亮 10°，火星 15°，月快火慢 → 合相入相
        assert acc.aspect_applying(10.0, 13.0, 15.0, 0.5, 0) is True

    def test_moon_separating(self):
        assert acc.aspect_applying(16.0, 13.0, 15.0, 0.5, 0) is False

    def test_none_when_no_speed(self):
        assert acc.aspect_applying(10.0, None, 15.0, 0.5, 0) is None
