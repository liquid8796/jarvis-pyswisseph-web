import { degreeInSign, separation, signOf } from "./angles";
import { COMBUSTION_ORBS, EXALTATION, MOOLATRIKONA, NATURAL_ENEMIES, NATURAL_FRIENDS, OWN_SIGNS, SIGN_LORDS } from "./reference";
import { Dignity, Planet } from "./types";

/** Classical sign-based dignity plus combustion checks. */

export function evaluateDignity(planet: Planet, siderealLongitude: number): Dignity {
  if (planet === Planet.Rahu || planet === Planet.Ketu) return Dignity.None;

  const sign = signOf(siderealLongitude);
  const deg = degreeInSign(siderealLongitude);

  const ex = EXALTATION[planet]!;
  if (sign === ex.sign) return Dignity.Exalted;

  const debSign = (ex.sign + 6) % 12;
  if (sign === debSign) return Dignity.Debilitated;

  const mt = MOOLATRIKONA[planet]!;
  if (sign === mt.sign && deg >= mt.from && deg < mt.to) return Dignity.Moolatrikona;

  if (OWN_SIGNS[planet]!.includes(sign)) return Dignity.OwnSign;

  const signLord = SIGN_LORDS[sign];
  if (NATURAL_FRIENDS[planet]!.includes(signLord)) return Dignity.Friend;
  if (NATURAL_ENEMIES[planet]!.includes(signLord)) return Dignity.Enemy;
  return Dignity.Neutral;
}

/** Combustion: within the classical orb of the Sun (tighter when retrograde). */
export function isCombust(
  planet: Planet,
  longitude: number,
  sunLongitude: number,
  isRetrograde: boolean,
): boolean {
  const orbs = COMBUSTION_ORBS[planet];
  if (!orbs) return false;
  const orb = isRetrograde ? orbs.retro : orbs.direct;
  return separation(longitude, sunLongitude) <= orb;
}
