import { describe, expect, it } from "vitest";
import { getVargaSign } from "@/lib/jyotish/varga";
import { VARGA_TYPES, VargaType, ZodiacSign } from "@/lib/jyotish/types";

const lon = (sign: ZodiacSign, deg: number) => sign * 30 + deg;

describe("varga (Parashara rules, same vectors as the desktop test suite)", () => {
  const cases: Array<[ZodiacSign, number, VargaType, ZodiacSign]> = [
    // D9 – classic navamsa checks
    [ZodiacSign.Aries, 10.0, 9, ZodiacSign.Cancer],
    [ZodiacSign.Aries, 1.0, 9, ZodiacSign.Aries],
    [ZodiacSign.Taurus, 5.0, 9, ZodiacSign.Aquarius],
    [ZodiacSign.Gemini, 0.5, 9, ZodiacSign.Libra],
    [ZodiacSign.Pisces, 29.0, 9, ZodiacSign.Pisces],
    // D2 – hora only yields Cancer/Leo
    [ZodiacSign.Aries, 10.0, 2, ZodiacSign.Leo],
    [ZodiacSign.Aries, 20.0, 2, ZodiacSign.Cancer],
    [ZodiacSign.Taurus, 10.0, 2, ZodiacSign.Cancer],
    [ZodiacSign.Taurus, 20.0, 2, ZodiacSign.Leo],
    // D3 – drekkana: same, 5th, 9th
    [ZodiacSign.Leo, 5.0, 3, ZodiacSign.Leo],
    [ZodiacSign.Leo, 15.0, 3, ZodiacSign.Sagittarius],
    [ZodiacSign.Leo, 25.0, 3, ZodiacSign.Aries],
    // D10 – even sign starts from its 9th
    [ZodiacSign.Capricorn, 15.0, 10, ZodiacSign.Aquarius],
    [ZodiacSign.Aries, 0.5, 10, ZodiacSign.Aries],
    // D12 – counted from the sign itself
    [ZodiacSign.Cancer, 6.0, 12, ZodiacSign.Virgo],
    // D30 – unequal segments
    [ZodiacSign.Aries, 26.0, 30, ZodiacSign.Libra],
    [ZodiacSign.Aries, 3.0, 30, ZodiacSign.Aries],
    [ZodiacSign.Taurus, 3.0, 30, ZodiacSign.Taurus],
    [ZodiacSign.Taurus, 27.0, 30, ZodiacSign.Scorpio],
    // D60 – 0.5° parts from the sign itself
    [ZodiacSign.Aries, 0.4, 60, ZodiacSign.Aries],
    [ZodiacSign.Aries, 29.9, 60, ZodiacSign.Pisces],
  ];

  it.each(cases)("sign %i deg %f in D%i → %i", (sign, deg, varga, expected) => {
    expect(getVargaSign(lon(sign, deg), varga)).toBe(expected);
  });

  it("D2 only ever produces Cancer or Leo", () => {
    for (let l = 0.25; l < 360; l += 0.5) {
      const hora = getVargaSign(l, 2);
      expect(hora === ZodiacSign.Cancer || hora === ZodiacSign.Leo).toBe(true);
    }
  });

  it("every varga handles the full circle", () => {
    for (const varga of VARGA_TYPES)
      for (let l = 0; l < 360; l += 0.1) {
        const sign = getVargaSign(l, varga);
        expect(sign).toBeGreaterThanOrEqual(0);
        expect(sign).toBeLessThan(12);
      }
  });
});
