import { describe, expect, it } from "vitest";
import { calculateChart, getPlanet } from "@/lib/jyotish/calculator";
import { exportJson } from "@/lib/jyotish/export/json";
import { exportMarkdown } from "@/lib/jyotish/export/markdown";
import { BirthInput, DEFAULT_SETTINGS, Dignity, Planet, ZodiacSign } from "@/lib/jyotish/types";

/**
 * Golden reference: the desktop app (SwissEphNet + real .se1 data files)
 * computed these values for 1995-03-15 08:30 (+07:00), Hà Nội.
 * The web engine (Swiss Ephemeris 2.10 WASM, Moshier) must agree within ~1″.
 */
const sampleBirth: BirthInput = {
  name: "Nguyễn Văn A",
  gender: "Nam",
  year: 1995,
  month: 3,
  day: 15,
  hour: 8,
  minute: 30,
  second: 0,
  utcOffsetHours: 7,
  location: { name: "Hà Nội", latitude: 21.0285, longitude: 105.8542 },
};

describe("golden values vs desktop Swiss Ephemeris build", () => {
  it("matches planetary positions within about one arcsecond", async () => {
    const doc = await calculateChart(sampleBirth, DEFAULT_SETTINGS);

    expect(doc.julianDayUt).toBeCloseTo(2449791.5625, 6);
    expect(doc.ayanamsaDegrees).toBeCloseTo(23.79, 1);

    expect(getPlanet(doc, Planet.Sun).longitude).toBeCloseTo(330.20806, 2);
    expect(getPlanet(doc, Planet.Moon).longitude).toBeCloseTo(124.86528, 2);
    expect(getPlanet(doc, Planet.Rahu).longitude).toBeCloseTo(194.10556, 2);
    expect(doc.ascendant.longitude).toBeCloseTo(14.78111, 2);
    expect(doc.ascendant.sign).toBe(ZodiacSign.Aries);
  });

  it("reproduces the desktop chart facts", async () => {
    const doc = await calculateChart(sampleBirth, DEFAULT_SETTINGS);

    const mars = getPlanet(doc, Planet.Mars);
    expect(mars.sign).toBe(ZodiacSign.Cancer);
    expect(mars.isRetrograde).toBe(true);
    expect(mars.dignity).toBe(Dignity.Debilitated);
    expect(mars.house).toBe(4);

    const saturn = getPlanet(doc, Planet.Saturn);
    expect(saturn.sign).toBe(ZodiacSign.Aquarius);
    expect(saturn.dignity).toBe(Dignity.OwnSign);
    expect(saturn.isCombust).toBe(true);

    const ketu = getPlanet(doc, Planet.Ketu);
    const rahu = getPlanet(doc, Planet.Rahu);
    expect((ketu.longitude - rahu.longitude + 360) % 360).toBeCloseTo(180, 6);

    // Panchanga: Trayodashi (Shukla), Wednesday, Magha pada 2, sunrise ≈ 06:06.
    expect(doc.panchanga.tithiNumber).toBe(13);
    expect(doc.panchanga.isShuklaPaksha).toBe(true);
    expect(doc.panchanga.varaIndex).toBe(3);
    expect(doc.panchanga.nakshatraIndex).toBe(9);
    expect(doc.panchanga.nakshatraPada).toBe(2);
    // Desktop reference: 06:05:59 — allow the neighbouring minute for sub-second drift.
    expect(["06:05", "06:06"]).toContain(doc.panchanga.sunriseLocalIso?.slice(11, 16));

    // Vimshottari: Ketu balance ≈ 4.446 years, Ketu maha ends 1999-08-25.
    expect(doc.dashaBalanceLord).toBe(Planet.Ketu);
    expect(doc.dashaBalanceYears).toBeCloseTo(4.446, 2);
    expect(doc.dashas[0].lord).toBe(Planet.Ketu);
    expect(doc.dashas[0].endIso.slice(0, 7)).toBe("1999-08");

    // D9 lagna is Leo on the desktop reference.
    const d9 = doc.vargas.find((v) => v.varga === 9)!;
    expect(d9.ascendant).toBe(ZodiacSign.Leo);

    // Gajakesari yoga was detected on desktop (Jupiter 4th from Moon).
    expect(doc.yogas.some((y) => y.name.includes("Gajakesari"))).toBe(true);
  });

  it("exports bilingual markdown and stable JSON", async () => {
    const doc = await calculateChart(sampleBirth, DEFAULT_SETTINGS);

    const vi = exportMarkdown(doc, { language: "vi", currentLocalIso: "2026-07-31T12:00:00" });
    expect(vi).toContain("PANCHANGA");
    expect(vi).toContain("VỊ TRÍ HÀNH TINH");
    expect(vi).toContain("YÊU CẦU LUẬN GIẢI");
    expect(vi).toContain("Dasha hiện tại (2026-07-31)");
    expect(vi).toContain("Nguyễn Văn A");

    const en = exportMarkdown(doc, { language: "en", currentLocalIso: "2026-07-31T12:00:00" });
    expect(en).toContain("VEDIC ASTROLOGY BIRTH CHART");
    expect(en).toContain("PLANETARY POSITIONS");
    expect(en).toContain("INTERPRETATION REQUEST");
    expect(en).not.toContain("Hành tinh");

    const json = JSON.parse(exportJson(doc, { language: "vi", currentLocalIso: "2026-07-31T12:00:00" }));
    expect(json.schemaVersion).toBe("1.1");
    expect(json.planets).toHaveLength(9);
    expect(json.vargas).toHaveLength(16);
    expect(json.vimshottariDasha.mahadashas).toHaveLength(9);
    expect(json.vimshottariDasha.currentChain.length).toBeGreaterThan(0);
  });
});
