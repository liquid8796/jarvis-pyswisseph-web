import { NAKSHATRA_SPAN, nakshatraIndexOf, normalize360, padaOf } from "./angles";
import { Ephemeris } from "./ephemeris";
import { lordOfNakshatra } from "./reference";
import { localMsOf, toLocalIso } from "./time";
import { BirthInput, Panchanga } from "./types";

/**
 * Panchanga from natal sidereal luminaries. Tithi/karana derive from the
 * Moon–Sun elongation; yoga and nakshatra use nirayana values per tradition.
 * The vara (weekday) follows the Vedic day starting at sunrise.
 */
export function computePanchanga(
  eph: Ephemeris,
  birth: BirthInput,
  sunLongitude: number,
  moonLongitude: number,
): Panchanga {
  const elongation = normalize360(moonLongitude - sunLongitude);

  const tithiIndex = Math.min(29, Math.floor(elongation / 12));
  const yogaIndex = Math.min(26, Math.floor(normalize360(sunLongitude + moonLongitude) / NAKSHATRA_SPAN));
  const karanaIndex = Math.min(59, Math.floor(elongation / 6));
  const nakIndex = nakshatraIndexOf(moonLongitude);

  // Sunrise/sunset for the local calendar day of birth.
  const localMidnightMs = Date.UTC(birth.year, birth.month - 1, birth.day);
  const jdMidnightUt = eph.toJulianDay(localMidnightMs - birth.utcOffsetHours * 3_600_000);
  const { rise, set } = eph.sunRiseSet(jdMidnightUt, birth.location);

  const toLocal = (jd: number | null): { ms: number; iso: string } | null => {
    if (jd === null) return null;
    const ms = eph.fromJulianDay(jd) + birth.utcOffsetHours * 3_600_000;
    return { ms, iso: toLocalIso(ms) };
  };
  const sunrise = toLocal(rise);
  const sunset = toLocal(set);

  // Vedic weekday: births before sunrise belong to the previous civil day's vara.
  const birthMs = localMsOf(birth);
  let varaDayMs = birthMs;
  if (sunrise !== null && birthMs < sunrise.ms) varaDayMs -= 86_400_000;
  const varaIndex = new Date(varaDayMs).getUTCDay();

  return {
    tithiNumber: tithiIndex + 1,
    isShuklaPaksha: tithiIndex < 15,
    varaIndex,
    nakshatraIndex: nakIndex,
    nakshatraPada: padaOf(moonLongitude),
    nakshatraLord: lordOfNakshatra(nakIndex),
    yogaIndex,
    karanaIndex,
    sunriseLocalIso: sunrise?.iso ?? null,
    sunsetLocalIso: sunset?.iso ?? null,
  };
}
