import { BirthInput } from "./types";

/**
 * Local civil datetimes are encoded as "fake-UTC" epoch milliseconds
 * (Date.UTC on the local wall-clock fields). All arithmetic is exact
 * day-length math, immune to host-timezone and DST effects — matching the
 * naive DateTime arithmetic of the desktop engine.
 */

export const DAY_MS = 86_400_000;

export function localMsOf(b: BirthInput): number {
  return Date.UTC(b.year, b.month - 1, b.day, b.hour, b.minute, b.second);
}

export function utcMsOf(b: BirthInput): number {
  return localMsOf(b) - b.utcOffsetHours * 3_600_000;
}

/** Formats fake-UTC ms as a local ISO string without offset, e.g. "1995-03-15T08:30:00". */
export function toLocalIso(ms: number): string {
  return new Date(ms).toISOString().slice(0, 19);
}

export function isoDate(iso: string): string {
  return iso.slice(0, 10);
}

/** "Now" expressed in the birth place's local wall clock as fake-UTC ms. */
export function nowLocalMs(utcOffsetHours: number): number {
  return Date.now() + utcOffsetHours * 3_600_000;
}
