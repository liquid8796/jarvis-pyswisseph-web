/**
 * Domain model of the Jyotish engine. Mirrors the C# core of the desktop app
 * (jarvis-pyswisseph) so results stay byte-for-byte comparable.
 * Everything is plain JSON-serializable data.
 */

export enum Planet {
  Sun,
  Moon,
  Mars,
  Mercury,
  Jupiter,
  Venus,
  Saturn,
  Rahu,
  Ketu,
}

export enum ZodiacSign {
  Aries,
  Taurus,
  Gemini,
  Cancer,
  Leo,
  Virgo,
  Libra,
  Scorpio,
  Sagittarius,
  Capricorn,
  Aquarius,
  Pisces,
}

export enum Dignity {
  None,
  Exalted,
  Moolatrikona,
  OwnSign,
  Friend,
  Neutral,
  Enemy,
  Debilitated,
}

export type AyanamsaType = "lahiri" | "raman" | "krishnamurti" | "trueChitrapaksha";
export type NodeTypeOption = "mean" | "true";
export type AppLanguage = "vi" | "en";

export const VARGA_TYPES = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60] as const;
export type VargaType = (typeof VARGA_TYPES)[number];

export interface GeoLocation {
  name: string;
  latitude: number;
  longitude: number;
}

/** Birth input; local civil time plus fixed UTC offset in hours. */
export interface BirthInput {
  name: string;
  gender: string;
  year: number;
  month: number; // 1..12
  day: number;
  hour: number;
  minute: number;
  second: number;
  utcOffsetHours: number;
  location: GeoLocation;
}

export interface ChartSettings {
  ayanamsa: AyanamsaType;
  nodeType: NodeTypeOption;
  /** Days per dasha year; 365.25 is the mainstream Vimshottari convention. */
  dashaYearDays: number;
}

export const DEFAULT_SETTINGS: ChartSettings = {
  ayanamsa: "lahiri",
  nodeType: "mean",
  dashaYearDays: 365.25,
};

export interface PlanetPosition {
  planet: Planet;
  longitude: number;
  eclipticLatitude: number;
  speedLongitude: number;
  isRetrograde: boolean;
  isCombust: boolean;
  dignity: Dignity;
  /** Whole-sign house 1..12 from the lagna sign. */
  house: number;
  sign: ZodiacSign;
  degreeInSign: number;
  nakshatraIndex: number;
  pada: number;
}

export interface AscendantInfo {
  longitude: number;
  sign: ZodiacSign;
  degreeInSign: number;
  nakshatraIndex: number;
  pada: number;
}

export interface VargaChart {
  varga: VargaType;
  ascendant: ZodiacSign;
  placements: Record<Planet, ZodiacSign>;
}

export interface Panchanga {
  tithiNumber: number; // 1..30
  isShuklaPaksha: boolean;
  varaIndex: number; // 0 = Sunday
  nakshatraIndex: number;
  nakshatraPada: number;
  nakshatraLord: Planet;
  yogaIndex: number;
  karanaIndex: number;
  sunriseLocalIso: string | null;
  sunsetLocalIso: string | null;
}

export interface DashaPeriod {
  lord: Planet;
  level: 1 | 2 | 3;
  /** Local (birth-place) time encoded as ISO without offset. */
  startIso: string;
  endIso: string;
  subPeriods: DashaPeriod[];
}

export interface YogaResult {
  name: string;
  descriptionVi: string;
  descriptionEn: string;
}

export interface ChartDocument {
  birth: BirthInput;
  settings: ChartSettings;
  julianDayUt: number;
  ayanamsaDegrees: number;
  ascendant: AscendantInfo;
  planets: PlanetPosition[];
  vargas: VargaChart[];
  panchanga: Panchanga;
  dashas: DashaPeriod[];
  dashaBalanceLord: Planet;
  dashaBalanceYears: number;
  yogas: YogaResult[];
  ephemerisSource: string;
  generatedAtUtc: string;
  toolVersion: string;
}

export const ALL_PLANETS: Planet[] = [
  Planet.Sun, Planet.Moon, Planet.Mars, Planet.Mercury, Planet.Jupiter,
  Planet.Venus, Planet.Saturn, Planet.Rahu, Planet.Ketu,
];
