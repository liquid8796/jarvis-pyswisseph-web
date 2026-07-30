import { describe, expect, it } from "vitest";
import { computeVimshottari } from "@/lib/jyotish/dasha";
import { DAY_MS } from "@/lib/jyotish/time";
import { DEFAULT_SETTINGS, Planet } from "@/lib/jyotish/types";

const birthMs = Date.UTC(1995, 2, 15, 8, 30, 0); // fake-UTC local time
const msOf = (iso: string) => Date.parse(`${iso}Z`);

describe("Vimshottari dasha", () => {
  it("Moon at 10° Ashwini leaves three quarters of Ketu dasha", () => {
    const { periods, balanceLord, balanceYears } = computeVimshottari(10.0, birthMs, DEFAULT_SETTINGS);

    expect(periods[0].lord).toBe(Planet.Ketu);
    expect(balanceLord).toBe(Planet.Ketu);
    expect(balanceYears).toBeCloseTo(1.75, 6);

    const remainingDays = (msOf(periods[0].endIso) - birthMs) / DAY_MS;
    expect(remainingDays).toBeCloseTo(7 * 0.25 * 365.25, 0);
    expect(periods[1].lord).toBe(Planet.Venus);
  });

  it("nine mahadashas cover 120 years minus the elapsed balance", () => {
    // Moon at 205° = 37.5 % into nakshatra #15 (Jupiter, 16y) → 6y elapsed.
    const { periods } = computeVimshottari(205.0, birthMs, DEFAULT_SETTINGS);

    expect(periods).toHaveLength(9);
    expect(periods[0].lord).toBe(Planet.Jupiter);

    const totalYears = periods.reduce(
      (sum, p) => sum + (msOf(p.endIso) - msOf(p.startIso)) / DAY_MS, 0) / DEFAULT_SETTINGS.dashaYearDays;
    expect(totalYears).toBeCloseTo(114, 1);
  });

  it("first mahadasha starts at birth after clamping", () => {
    const { periods } = computeVimshottari(200.0, birthMs, DEFAULT_SETTINGS);
    expect(msOf(periods[0].startIso)).toBe(birthMs);
    for (const sub of periods[0].subPeriods) expect(msOf(sub.endIso)).toBeGreaterThan(birthMs);
  });

  it("antardasha sequence starts with the maha lord and is contiguous", () => {
    const { periods } = computeVimshottari(0.0, birthMs, DEFAULT_SETTINGS); // full Ketu dasha
    const maha = periods[0];

    expect(maha.subPeriods[0].lord).toBe(Planet.Ketu);
    expect(maha.subPeriods).toHaveLength(9);
    expect(maha.subPeriods[0].startIso).toBe(maha.startIso);
    expect(maha.subPeriods[8].endIso).toBe(maha.endIso);

    for (let i = 1; i < 9; i++)
      expect(maha.subPeriods[i].startIso).toBe(maha.subPeriods[i - 1].endIso);

    const firstLen = (msOf(maha.subPeriods[0].endIso) - msOf(maha.subPeriods[0].startIso)) / DAY_MS;
    expect(firstLen).toBeCloseTo((7 * 7 * 365.25) / 120, 0);
  });

  it("pratyantar level is generated and nested", () => {
    const { periods } = computeVimshottari(0.0, birthMs, DEFAULT_SETTINGS);
    const antar = periods[0].subPeriods[1]; // Ketu maha → Venus antar
    expect(antar.subPeriods).toHaveLength(9);
    expect(antar.subPeriods[0].lord).toBe(Planet.Venus);
    for (const p of antar.subPeriods) expect(p.level).toBe(3);
  });
});
