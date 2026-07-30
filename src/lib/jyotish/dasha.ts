import { nakshatraFraction, nakshatraIndexOf, normalize360 } from "./angles";
import { VIMSHOTTARI_SEQUENCE, VIMSHOTTARI_TOTAL_YEARS } from "./reference";
import { DAY_MS, toLocalIso } from "./time";
import { ChartSettings, DashaPeriod, Planet } from "./types";

/**
 * Vimshottari dasha timeline from the natal Moon's nakshatra.
 * Three levels (maha → antar → pratyantar) covering the 120-year cycle;
 * periods that ended before birth are dropped, the first start is clamped.
 */

interface RawPeriod {
  lord: Planet;
  level: 1 | 2 | 3;
  startMs: number;
  endMs: number;
  subPeriods: RawPeriod[];
}

function buildSubPeriods(parent: RawPeriod, parentSeqIndex: number, depth: number): void {
  if (parent.level >= depth) return;

  const totalMs = parent.endMs - parent.startMs;
  let cursor = parent.startMs;

  for (let i = 0; i < 9; i++) {
    const seqIndex = (parentSeqIndex + i) % 9;
    const { lord, years } = VIMSHOTTARI_SEQUENCE[seqIndex];
    const lengthMs = (totalMs * years) / VIMSHOTTARI_TOTAL_YEARS;
    const start = cursor;
    const end = i === 8 ? parent.endMs : start + lengthMs; // absorb rounding into the last slot
    cursor = end;

    const sub: RawPeriod = {
      lord,
      level: (parent.level + 1) as 2 | 3,
      startMs: start,
      endMs: end,
      subPeriods: [],
    };
    buildSubPeriods(sub, seqIndex, depth);
    parent.subPeriods.push(sub);
  }
}

/** Drops sub-periods that ended before birth; clamps the first remaining start to birth. */
function clampToBirth(periods: RawPeriod[], birthMs: number): void {
  const first = periods[0];
  first.subPeriods = first.subPeriods.filter((p) => p.endMs > birthMs);
  if (first.subPeriods.length > 0) clampToBirth(first.subPeriods, birthMs);
  if (first.startMs < birthMs) first.startMs = birthMs;
}

function toDto(p: RawPeriod): DashaPeriod {
  return {
    lord: p.lord,
    level: p.level,
    startIso: toLocalIso(p.startMs),
    endIso: toLocalIso(p.endMs),
    subPeriods: p.subPeriods.map(toDto),
  };
}

export function computeVimshottari(
  moonLongitude: number,
  birthLocalMs: number,
  settings: ChartSettings,
): { periods: DashaPeriod[]; balanceLord: Planet; balanceYears: number } {
  const yearMs = settings.dashaYearDays * DAY_MS;
  const moonLon = normalize360(moonLongitude);
  const nakIndex = nakshatraIndexOf(moonLon);
  const fractionElapsed = nakshatraFraction(moonLon);

  const startSeqIndex = nakIndex % 9;
  const firstLordYears = VIMSHOTTARI_SEQUENCE[startSeqIndex].years;

  // True start of the running mahadasha (before birth).
  let cursor = birthLocalMs - firstLordYears * fractionElapsed * yearMs;

  const mahas: RawPeriod[] = [];
  for (let i = 0; i < 9; i++) {
    const seqIndex = (startSeqIndex + i) % 9;
    const { lord, years } = VIMSHOTTARI_SEQUENCE[seqIndex];
    const maha: RawPeriod = {
      lord,
      level: 1,
      startMs: cursor,
      endMs: cursor + years * yearMs,
      subPeriods: [],
    };
    cursor = maha.endMs;
    buildSubPeriods(maha, seqIndex, 3);
    mahas.push(maha);
  }

  clampToBirth(mahas, birthLocalMs);

  return {
    periods: mahas.map(toDto),
    balanceLord: VIMSHOTTARI_SEQUENCE[startSeqIndex].lord,
    balanceYears: firstLordYears * (1 - fractionElapsed),
  };
}

/** Chain of periods (maha → antar → pratyantar) containing `instantIso`, if any. */
export function findCurrentChain(periods: DashaPeriod[], instantIso: string): DashaPeriod[] {
  const chain: DashaPeriod[] = [];
  let level = periods;
  for (;;) {
    const hit = level.find((p) => instantIso >= p.startIso && instantIso < p.endIso);
    if (!hit) break;
    chain.push(hit);
    if (hit.subPeriods.length === 0) break;
    level = hit.subPeriods;
  }
  return chain;
}
