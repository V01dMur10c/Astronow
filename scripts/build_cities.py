"""重新生成离线城市库 backend/astronow_backend/data/cities.json。

数据源：pip 包 geonamescache（GeoNames cities15000，全球人口>1.5万的城市，CC-BY）。
中文名：从 alternatenames 里的 CJK 候选中，用拼音回配英文名挑选正名。
用法：pip install geonamescache pypinyin && python scripts/build_cities.py
"""
import json
import os
import re

import geonamescache
from pypinyin import lazy_pinyin

CJK = re.compile(r"[一-鿿]")
norm = lambda s: re.sub(r"[^a-z]", "", s.lower())


def pick_zh(eng: str, cands: list[str]) -> str:
    if not cands:
        return ""
    e = norm(eng)
    matches = [c for c in cands if norm("".join(lazy_pinyin(c))) == e]
    if matches:
        return min(matches, key=len)
    good = [c for c in cands if 2 <= len(c) <= 6 and c[-1] not in "市镇县区乡"]
    if good:
        return min(good, key=len)
    return min(cands, key=len)


def main() -> None:
    gc = geonamescache.GeonamesCache()
    out = []
    for c in gc.get_cities().values():
        zh = pick_zh(c["name"], [a for a in c["alternatenames"] if CJK.search(a)])
        out.append({
            "name": c["name"], "name_zh": zh, "country": c["countrycode"],
            "lng": round(c["longitude"], 5), "lat": round(c["latitude"], 5),
            "tz_str": c["timezone"] or "UTC", "pop": c["population"],
        })
    out.sort(key=lambda x: -x["pop"])   # 预排序：搜索结果按人口降序
    path = os.path.join(os.path.dirname(__file__), "..", "backend",
                        "astronow_backend", "data", "cities.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
    print(f"wrote {len(out)} cities -> {path}")


if __name__ == "__main__":
    main()
