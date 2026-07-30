import { describe, expect, it } from "vitest";
import { nakshatraIndexOf, normalize360, padaOf, separation, toDms } from "@/lib/jyotish/angles";
import { lordOfNakshatra } from "@/lib/jyotish/reference";
import { Planet } from "@/lib/jyotish/types";

describe("angles & nakshatras", () => {
  it.each([
    [0.0, 0, 1],
    [13.3, 0, 4],
    [13.34, 1, 1],
    [359.9, 26, 4],
    [93.4, 7, 1],
  ])("longitude %f → nakshatra %i pada %i", (lon, idx, pada) => {
    expect(nakshatraIndexOf(lon)).toBe(idx);
    expect(padaOf(lon)).toBe(pada);
  });

  it.each([
    [0, Planet.Ketu],
    [1, Planet.Venus],
    [8, Planet.Mercury],
    [9, Planet.Ketu],
    [26, Planet.Mercury],
  ])("nakshatra %i lord follows the Vimshottari cycle", (idx, lord) => {
    expect(lordOfNakshatra(idx)).toBe(lord);
  });

  it("normalizes into [0, 360)", () => {
    expect(normalize360(-30)).toBeCloseTo(330, 9);
    expect(normalize360(370)).toBeCloseTo(10, 9);
    expect(normalize360(720)).toBeCloseTo(0, 9);
  });

  it("separation is circular", () => {
    expect(separation(350, 10)).toBeCloseTo(20, 9);
    expect(separation(0, 180)).toBeCloseTo(180, 9);
  });

  it("DMS formatting carries rounding", () => {
    expect(toDms(15.99999)).toBe("16°00′00″");
    expect(toDms(15.5)).toBe("15°30′00″");
  });
});
