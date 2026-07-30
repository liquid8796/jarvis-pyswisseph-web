import { normalize360 } from "./angles";
import { Planet, VargaChart, VargaType, ZodiacSign } from "./types";

/**
 * Standard Parashara divisional-chart (varga) mapping.
 * Sign indexes are 0-based (Aries = 0); "odd sign" = even 0-based index.
 * Ported 1:1 from the desktop C# engine (verified by its test suite).
 */

/** 0-based part index of `deg` within a sign split into `divisions`. */
function part(deg: number, divisions: number): number {
  return Math.min(Math.floor(deg / (30 / divisions)), divisions - 1);
}

/** D2: odd signs — first half is the Sun's hora (Leo); even signs — the Moon's (Cancer). */
function horaSign(isOddSign: boolean, deg: number): number {
  const firstHalf = deg < 15;
  const isSunHora = isOddSign ? firstHalf : !firstHalf;
  return isSunHora ? ZodiacSign.Leo : ZodiacSign.Cancer;
}

/** D20 start: movable → Aries, fixed → Sagittarius, dual → Leo. */
function vimsamsaStart(sign: number): number {
  switch (sign % 3) {
    case 0: return ZodiacSign.Aries;
    case 1: return ZodiacSign.Sagittarius;
    default: return ZodiacSign.Leo;
  }
}

/** D30: unequal segments ruled by the five tara grahas. */
function trimsamsaSign(isOddSign: boolean, deg: number): number {
  if (isOddSign) {
    if (deg < 5) return ZodiacSign.Aries;
    if (deg < 10) return ZodiacSign.Aquarius;
    if (deg < 18) return ZodiacSign.Sagittarius;
    if (deg < 25) return ZodiacSign.Gemini;
    return ZodiacSign.Libra;
  }
  if (deg < 5) return ZodiacSign.Taurus;
  if (deg < 12) return ZodiacSign.Virgo;
  if (deg < 20) return ZodiacSign.Pisces;
  if (deg < 25) return ZodiacSign.Capricorn;
  return ZodiacSign.Scorpio;
}

export function getVargaSign(siderealLongitude: number, varga: VargaType): ZodiacSign {
  const lon = normalize360(siderealLongitude);
  const sign = Math.floor(lon / 30);
  const deg = lon % 30;
  const isOddSign = sign % 2 === 0;

  let result: number;
  switch (varga) {
    case 1: result = sign; break;
    case 2: result = horaSign(isOddSign, deg); break;
    case 3: result = sign + 4 * part(deg, 3); break;
    case 4: result = sign + 3 * part(deg, 4); break;
    case 7: result = sign + (isOddSign ? 0 : 6) + part(deg, 7); break;
    case 9: result = sign * 9 + part(deg, 9); break;
    case 10: result = sign + (isOddSign ? 0 : 8) + part(deg, 10); break;
    case 12: result = sign + part(deg, 12); break;
    case 16: result = (sign % 3) * 4 + part(deg, 16); break;
    case 20: result = vimsamsaStart(sign) + part(deg, 20); break;
    case 24: result = (isOddSign ? 4 : 3) + part(deg, 24); break;
    case 27: result = (sign % 4) * 3 + part(deg, 27); break;
    case 30: result = trimsamsaSign(isOddSign, deg); break;
    case 40: result = (isOddSign ? 0 : 6) + part(deg, 40); break;
    case 45: result = (sign % 3) * 4 + part(deg, 45); break;
    case 60: result = sign + part(deg, 60); break;
  }
  return (result % 12) as ZodiacSign;
}

export function buildVargaChart(
  varga: VargaType,
  ascendantLongitude: number,
  planetLongitudes: Record<Planet, number>,
): VargaChart {
  const placements = {} as Record<Planet, ZodiacSign>;
  for (const key of Object.keys(planetLongitudes)) {
    const planet = Number(key) as Planet;
    placements[planet] = getVargaSign(planetLongitudes[planet], varga);
  }
  return {
    varga,
    ascendant: getVargaSign(ascendantLongitude, varga),
    placements,
  };
}
