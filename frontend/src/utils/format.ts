/** 度数与符号格式化（纯函数，vitest 覆盖）。 */

export const SIGN_GLYPHS: Record<string, string> = {
  aries: "♈", taurus: "♉", gemini: "♊", cancer: "♋", leo: "♌", virgo: "♍",
  libra: "♎", scorpio: "♏", sagittarius: "♐", capricorn: "♑", aquarius: "♒", pisces: "♓",
};

export const PLANET_GLYPHS: Record<string, string> = {
  sun: "☉", moon: "☽", mercury: "☿", venus: "♀", mars: "♂", jupiter: "♃", saturn: "♄",
  uranus: "♅", neptune: "♆", pluto: "♇",
  ascendant: "ASC", medium_coeli: "MC", descendant: "DSC", imum_coeli: "IC",
  mean_node: "☊", mean_south_node: "☋", pars_fortunae: "⊗",
};

export const ASPECT_GLYPHS: Record<string, string> = {
  conjunction: "☌", opposition: "☍", trine: "△", square: "□", sextile: "⚹",
  semi_sextile: "⚺", semi_square: "∠", sesquiquadrate: "⚼", quincunx: "⚻",
  quintile: "Q", biquintile: "bQ",
};

/** 30 以内宫内度 → `5°30'`（分四舍五入，59.5' 进位到下一度）。 */
export function formatSignDeg(signDeg: number): string {
  let deg = Math.floor(signDeg);
  let min = Math.round((signDeg - deg) * 60);
  if (min === 60) {
    deg += 1;
    min = 0;
  }
  return `${deg}°${String(min).padStart(2, "0")}'`;
}

/** 绝对黄道度 → 星座 key。 */
export function signOf(absPos: number): string {
  const keys = Object.keys(SIGN_GLYPHS);
  return keys[Math.floor((((absPos % 360) + 360) % 360) / 30)];
}

/** ISO 字符串 → 本地友好显示（YYYY-MM-DD HH:mm）。 */
export function formatIsoShort(iso: string): string {
  if (!iso) return "";
  const m = iso.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2})/);
  return m ? `${m[1]} ${m[2]}` : iso;
}
