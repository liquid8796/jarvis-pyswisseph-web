import { degreeInSign, nakshatraIndexOf, padaOf, signOf } from "./angles";
import { computeVimshottari } from "./dasha";
import { evaluateDignity, isCombust } from "./dignity";
import { Ephemeris } from "./ephemeris";
import { computePanchanga } from "./panchanga";
import { localMsOf, utcMsOf } from "./time";
import {
  ALL_PLANETS, AscendantInfo, BirthInput, ChartDocument, ChartSettings,
  Planet, PlanetPosition, VARGA_TYPES, VargaChart,
} from "./types";
import { buildVargaChart } from "./varga";
import { evaluateYogas } from "./yogas";

export { getPlanet, getVarga, houseSign } from "./doc-utils";

export const TOOL_VERSION = "1.0.0";

/**
 * Facade orchestrating ephemeris, varga, panchanga, dasha and yoga services
 * into a complete ChartDocument. Pure except for the WASM ephemeris.
 */
export async function calculateChart(
  birth: BirthInput,
  settings: ChartSettings,
): Promise<ChartDocument> {
  const eph = await Ephemeris.get();

  const jd = eph.toJulianDay(utcMsOf(birth));
  const ayanamsa = eph.getAyanamsa(jd, settings.ayanamsa);

  const ascLongitude = eph.calcAscendant(jd, birth.location, settings.ayanamsa);
  const ascendant: AscendantInfo = {
    longitude: ascLongitude,
    sign: signOf(ascLongitude),
    degreeInSign: degreeInSign(ascLongitude),
    nakshatraIndex: nakshatraIndexOf(ascLongitude),
    pada: padaOf(ascLongitude),
  };

  const raw = new Map(
    ALL_PLANETS.map((p) => [p, eph.calcPlanet(jd, p, settings.ayanamsa, settings.nodeType)] as const),
  );
  const sunLongitude = raw.get(Planet.Sun)!.longitude;

  const planets: PlanetPosition[] = ALL_PLANETS.map((planet) => {
    const pos = raw.get(planet)!;
    const retro = pos.speedLongitude < 0;
    const sign = signOf(pos.longitude);
    return {
      planet,
      longitude: pos.longitude,
      eclipticLatitude: pos.latitude,
      speedLongitude: pos.speedLongitude,
      isRetrograde: retro,
      isCombust: isCombust(planet, pos.longitude, sunLongitude, retro),
      dignity: evaluateDignity(planet, pos.longitude),
      house: ((sign - ascendant.sign + 12) % 12) + 1,
      sign,
      degreeInSign: degreeInSign(pos.longitude),
      nakshatraIndex: nakshatraIndexOf(pos.longitude),
      pada: padaOf(pos.longitude),
    };
  });

  const longitudes = Object.fromEntries(
    ALL_PLANETS.map((p) => [p, raw.get(p)!.longitude]),
  ) as Record<Planet, number>;

  const vargas: VargaChart[] = VARGA_TYPES.map((v) => buildVargaChart(v, ascLongitude, longitudes));

  const panchanga = computePanchanga(eph, birth, sunLongitude, longitudes[Planet.Moon]);

  const { periods, balanceLord, balanceYears } = computeVimshottari(
    longitudes[Planet.Moon], localMsOf(birth), settings);

  const planetMap = Object.fromEntries(planets.map((p) => [p.planet, p])) as Record<Planet, PlanetPosition>;
  const yogas = evaluateYogas({ ascendant, planets: planetMap });

  return {
    birth,
    settings,
    julianDayUt: jd,
    ayanamsaDegrees: ayanamsa,
    ascendant,
    planets,
    vargas,
    panchanga,
    dashas: periods,
    dashaBalanceLord: balanceLord,
    dashaBalanceYears: balanceYears,
    yogas,
    ephemerisSource: Ephemeris.sourceDescription,
    generatedAtUtc: new Date().toISOString(),
    toolVersion: TOOL_VERSION,
  };
}

