"""必然尊贵表与容纳逻辑单测（纯离线，不需要 kerykeion）。"""
import pytest

from astronow_backend.core import dignities as dg


class TestSignHelpers:
    def test_sign_of(self):
        assert dg.sign_of(0) == "aries"
        assert dg.sign_of(29.999) == "aries"
        assert dg.sign_of(30) == "taurus"
        assert dg.sign_of(359.9) == "pisces"
        assert dg.sign_of(360) == "aries"      # 回绕
        assert dg.sign_of(725) == "aries"      # 725 % 360 = 5

    def test_sign_deg(self):
        assert dg.sign_deg_of(35.5) == pytest.approx(5.5)


class TestTables:
    def test_domicile(self):
        assert dg.domicile_ruler("leo") == "sun"
        assert dg.domicile_ruler("cancer") == "moon"
        assert dg.domicile_ruler("capricorn") == "saturn"

    def test_detriment_is_opposite_domicile(self):
        assert dg.detriment_planet("aries") == "venus"       # 天秤主金星
        assert dg.detriment_planet("cancer") == "saturn"     # 摩羯主土星

    def test_exaltation_and_fall(self):
        assert dg.exaltation_ruler("aries") == "sun"
        assert dg.exaltation_ruler("libra") == "saturn"
        assert dg.exaltation_ruler("gemini") is None
        assert dg.fall_planet("libra") == "sun"              # 太阳旺白羊 → 落天秤
        assert dg.fall_planet("aries") == "saturn"

    def test_triplicity_by_sect(self):
        assert dg.triplicity_ruler("leo", is_day=True) == "sun"
        assert dg.triplicity_ruler("leo", is_day=False) == "jupiter"
        assert dg.triplicity_ruler("scorpio", is_day=True) == "venus"
        assert dg.triplicity_ruler("scorpio", is_day=False) == "mars"

    def test_terms_boundaries(self):
        # 白羊：木6 金12 水20 火25 土30
        assert dg.term_ruler("aries", 0) == "jupiter"
        assert dg.term_ruler("aries", 5.99) == "jupiter"
        assert dg.term_ruler("aries", 6) == "venus"          # 边界属上界
        assert dg.term_ruler("aries", 24.999) == "mars"
        assert dg.term_ruler("aries", 29.999) == "saturn"
        assert dg.term_ruler("aries", 30) == "saturn"        # 30.0 容错

    def test_faces(self):
        assert dg.face_ruler("aries", 0) == "mars"
        assert dg.face_ruler("aries", 10) == "sun"
        assert dg.face_ruler("aries", 29.9) == "venus"

    def test_terms_table_complete(self):
        for sign, rows in dg.TERMS_EGYPTIAN.items():
            assert rows[-1][1] == 30, sign
            uppers = [u for _, u in rows]
            assert uppers == sorted(uppers), sign
            assert len(rows) == 5, sign


class TestEssentialDignities:
    def test_sun_in_leo_domicile(self):
        row = dg.essential_dignities("sun", 125.0, is_day=True)  # 狮子 5°
        assert row["domicile"] and not row["peregrine"]
        # 狮子5°：太阳得庙+5、日间三分+3、埃及界0-6木星、面0-10土星
        assert row["score"] == 5 + 3

    def test_saturn_in_aries_fall(self):
        row = dg.essential_dignities("saturn", 15.0, is_day=True)  # 白羊 15°
        assert row["fall"] and row["score"] == -4
        assert row["peregrine"]  # 无任何尊贵

    def test_venus_in_pisces_exaltation(self):
        row = dg.essential_dignities("venus", 330 + 27, is_day=False)  # 双鱼 27°
        assert row["exaltation"]
        assert not row["fall"]

    def test_mars_in_libra_detriment(self):
        row = dg.essential_dignities("mars", 180 + 10, is_day=True)
        assert row["detriment"]

    def test_peregrine_zero_score(self):
        row = dg.essential_dignities("moon", 195.0, is_day=True)  # 天秤 15°
        assert row["peregrine"] and row["score"] == 0


class TestAlmuten:
    def test_aries_day_degree(self):
        # 白羊 5°（昼）：庙火星5，旺太阳4，三分太阳3，界木星2，面火星1
        # 火星6 vs 太阳7 → almuten 是太阳
        assert dg.almuten_of_degree(5.0, is_day=True) == "sun"

    def test_taurus_night_degree(self):
        # 金牛 5°（夜）：庙金星5，旺月亮4，三分月亮3，界金星(0-8)2，面水星1
        # 金星7 vs 月亮7 → 平分时庙主宰优先 → 金星
        assert dg.almuten_of_degree(35.0, is_day=False) == "venus"


class TestReceptions:
    def test_mutual_reception_domicile(self):
        # 太阳在巨蟹（月亮庙），月亮在狮子（太阳庙）→ 庙互容
        recs = dg.receptions({"sun": 95.0, "moon": 125.0}, is_day=True)
        pairs = {(r["receiver"], r["received"], r["dignity"], r["mutual"]) for r in recs}
        assert ("moon", "sun", "domicile", True) in pairs
        assert ("sun", "moon", "domicile", True) in pairs

    def test_one_way_reception(self):
        # 火星在巨蟹 5°（昼）：庙主月亮。月亮在白羊 → 月亮不被火星以庙接纳？
        # 月亮在白羊 5°：庙主火星 → 火星接纳月亮（庙）→ 实为互容
        recs = dg.receptions({"mars": 95.0, "moon": 5.0}, is_day=True)
        d = [r for r in recs if r["dignity"] == "domicile"]
        assert all(r["mutual"] for r in d) and len(d) == 2

    def test_no_self_reception(self):
        recs = dg.receptions({"sun": 125.0}, is_day=True)  # 太阳在自己庙
        assert all(r["received"] != r["receiver"] for r in recs)
        assert not any(r["received"] == "sun" and r["receiver"] == "sun" for r in recs)
