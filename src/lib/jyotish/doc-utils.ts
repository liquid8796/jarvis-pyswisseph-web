import { ChartDocument, Planet, PlanetPosition, VargaChart, ZodiacSign } from "./types";

/** Pure helpers over a ChartDocument — safe to import from client components. */

export function getPlanet(doc: ChartDocument, p: Planet): PlanetPosition {
  return doc.planets.find((x) => x.planet === p)!;
}

export function getVarga(doc: ChartDocument, varga: number): VargaChart {
  return doc.vargas.find((v) => v.varga === varga)!;
}

export function houseSign(doc: ChartDocument, house: number): ZodiacSign {
  return ((doc.ascendant.sign + house - 1) % 12) as ZodiacSign;
}
