import { findCurrentChain } from "../dasha";
import {
  ayanamsaName, balanceText, pakshaName, tithiName, TOOL_NAME, varaName,
} from "../localize";
import { karanaName, NAKSHATRAS, PLANET_EN, SIGN_EN, YOGA_NAMES } from "../reference";
import { nowLocalMs, toLocalIso } from "../time";
import { AppLanguage, ChartDocument, DashaPeriod, Dignity, Planet, ZodiacSign } from "../types";
import { ExportOptions } from "./markdown";

/**
 * Machine-readable export: stable self-describing JSON matching the desktop
 * app's schema (v1.1) so downstream consumers can use either source.
 */
export function exportJson(doc: ChartDocument, options: ExportOptions): string {
  const lang: AppLanguage = options.language;
  const nowIso = options.currentLocalIso ?? toLocalIso(nowLocalMs(doc.birth.utcOffsetHours));
  const currentChain = findCurrentChain(doc.dashas, nowIso);

  const planetKey = (p: Planet) => PLANET_EN[p];
  const signKey = (s: ZodiacSign) => SIGN_EN[s];
  const pad = (n: number) => n.toString().padStart(2, "0");
  const b = doc.birth;

  const dto = {
    schemaVersion: "1.1",
    generator: { tool: TOOL_NAME, variant: "web", version: doc.toolVersion, generatedAtUtc: doc.generatedAtUtc },
    language: lang,
    birth: {
      name: b.name,
      gender: b.gender,
      localDateTime: `${b.year}-${pad(b.month)}-${pad(b.day)} ${pad(b.hour)}:${pad(b.minute)}:${pad(b.second)}`,
      utcOffsetHours: b.utcOffsetHours,
      location: b.location,
    },
    settings: {
      zodiac: "sidereal",
      ayanamsa: ayanamsaName(doc.settings.ayanamsa),
      ayanamsaDegrees: doc.ayanamsaDegrees,
      nodeType: doc.settings.nodeType,
      houseSystem: "WholeSign",
      ephemerisSource: doc.ephemerisSource,
      julianDayUt: doc.julianDayUt,
    },
    ascendant: {
      longitude: doc.ascendant.longitude,
      sign: signKey(doc.ascendant.sign),
      degreeInSign: doc.ascendant.degreeInSign,
      nakshatra: NAKSHATRAS[doc.ascendant.nakshatraIndex],
      pada: doc.ascendant.pada,
    },
    planets: doc.planets.map((p) => ({
      planet: planetKey(p.planet),
      longitude: p.longitude,
      sign: signKey(p.sign),
      degreeInSign: p.degreeInSign,
      nakshatra: NAKSHATRAS[p.nakshatraIndex],
      pada: p.pada,
      house: p.house,
      speedLongitude: p.speedLongitude,
      isRetrograde: p.isRetrograde,
      isCombust: p.isCombust,
      dignity: Dignity[p.dignity],
    })),
    panchanga: {
      tithi: {
        number: doc.panchanga.tithiNumber,
        name: tithiName(doc.panchanga.tithiNumber, lang),
        paksha: pakshaName(doc.panchanga.isShuklaPaksha, lang),
      },
      vara: varaName(doc.panchanga.varaIndex, lang),
      nakshatra: {
        name: NAKSHATRAS[doc.panchanga.nakshatraIndex],
        pada: doc.panchanga.nakshatraPada,
        lord: planetKey(doc.panchanga.nakshatraLord),
      },
      yoga: YOGA_NAMES[doc.panchanga.yogaIndex],
      karana: karanaName(doc.panchanga.karanaIndex),
      sunriseLocal: doc.panchanga.sunriseLocalIso,
      sunsetLocal: doc.panchanga.sunsetLocalIso,
    },
    vargas: doc.vargas.map((v) => ({
      type: `D${v.varga}`,
      ascendant: signKey(v.ascendant),
      placements: Object.fromEntries(
        Object.entries(v.placements).map(([p, s]) => [planetKey(Number(p) as Planet), signKey(s)]),
      ),
    })),
    vimshottariDasha: {
      balanceAtBirth: balanceText(doc.dashaBalanceLord, doc.dashaBalanceYears, lang),
      currentAt: nowIso,
      currentChain: currentChain.map((p) => ({
        level: p.level,
        lord: planetKey(p.lord),
        start: p.startIso.slice(0, 10),
        end: p.endIso.slice(0, 10),
      })),
      mahadashas: doc.dashas.map(serializePeriod),
    },
    yogas: doc.yogas.map((y) => ({
      name: y.name,
      description: lang === "vi" ? y.descriptionVi : y.descriptionEn,
    })),
  };

  return JSON.stringify(dto, null, 2);

  function serializePeriod(p: DashaPeriod): object {
    return {
      lord: planetKey(p.lord),
      start: p.startIso.slice(0, 16).replace("T", " "),
      end: p.endIso.slice(0, 16).replace("T", " "),
      subPeriods: p.subPeriods.map(serializePeriod),
    };
  }
}
