import { ZodiacSign } from "./types";

/** Angle helpers; all longitudes in degrees within [0, 360). */

export const NAKSHATRA_SPAN = 360 / 27; // 13°20'
export const PADA_SPAN = 360 / 108; // 3°20'

export function normalize360(degrees: number): number {
  const d = degrees % 360;
  return d < 0 ? d + 360 : d;
}

/** Circular separation of two longitudes, in [0, 180]. */
export function separation(a: number, b: number): number {
  const d = Math.abs(normalize360(a) - normalize360(b));
  return d > 180 ? 360 - d : d;
}

export function signOf(longitude: number): ZodiacSign {
  return Math.floor(normalize360(longitude) / 30) as ZodiacSign;
}

export function degreeInSign(longitude: number): number {
  return normalize360(longitude) % 30;
}

/** 0-based nakshatra index (0 = Ashwini … 26 = Revati). */
export function nakshatraIndexOf(longitude: number): number {
  return Math.min(26, Math.floor(normalize360(longitude) / NAKSHATRA_SPAN));
}

/** Pada (quarter) of the nakshatra, 1..4. */
export function padaOf(longitude: number): number {
  return (Math.floor(normalize360(longitude) / PADA_SPAN) % 4) + 1;
}

/** Fraction [0,1) already traversed inside the current nakshatra. */
export function nakshatraFraction(longitude: number): number {
  const pos = normalize360(longitude) / NAKSHATRA_SPAN;
  return pos - Math.floor(pos);
}

/** Formats degrees as 23°45′12″. */
export function toDms(degrees: number): string {
  const abs = Math.abs(degrees);
  let d = Math.floor(abs);
  const mTotal = (abs - d) * 60;
  let m = Math.floor(mTotal);
  let s = Math.round((mTotal - m) * 60);
  if (s === 60) {
    s = 0;
    m += 1;
  }
  if (m === 60) {
    m = 0;
    d += 1;
  }
  const pad = (n: number) => n.toString().padStart(2, "0");
  return `${d}°${pad(m)}′${pad(s)}″`;
}

/** Formats a longitude as degree-within-sign, e.g. "15°30′10″". */
export function toSignDms(longitude: number): string {
  return toDms(degreeInSign(longitude));
}
