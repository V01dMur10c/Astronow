import { describe, expect, it } from "vitest";
import { formatIsoShort, formatSignDeg, signOf } from "./format";

describe("formatSignDeg", () => {
  it("formats whole degrees", () => {
    expect(formatSignDeg(5)).toBe("5°00'");
  });
  it("formats minutes", () => {
    expect(formatSignDeg(5.5)).toBe("5°30'");
  });
  it("carries 59.6' to next degree", () => {
    expect(formatSignDeg(5.9999)).toBe("6°00'");
  });
  it("handles zero", () => {
    expect(formatSignDeg(0)).toBe("0°00'");
  });
});

describe("signOf", () => {
  it("maps boundaries", () => {
    expect(signOf(0)).toBe("aries");
    expect(signOf(29.99)).toBe("aries");
    expect(signOf(30)).toBe("taurus");
    expect(signOf(359.9)).toBe("pisces");
  });
  it("wraps negative and >360", () => {
    expect(signOf(360)).toBe("aries");
    expect(signOf(-10)).toBe("pisces");
  });
});

describe("formatIsoShort", () => {
  it("shortens iso", () => {
    expect(formatIsoShort("2026-07-13T14:30:00+08:00")).toBe("2026-07-13 14:30");
  });
  it("empty passthrough", () => {
    expect(formatIsoShort("")).toBe("");
  });
});
