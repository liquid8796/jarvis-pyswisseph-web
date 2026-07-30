import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import type SwissEPH from "sweph-wasm";
import { normalize360 } from "./angles";
import { AyanamsaType, GeoLocation, NodeTypeOption, Planet } from "./types";

/**
 * Adapter over sweph-wasm (Swiss Ephemeris 2.10 compiled to WebAssembly).
 * Runs server-side (API route / tests): the .wasm binary is read from disk and
 * injected as `wasmBinary`, so no network fetch is needed at runtime.
 *
 * Uses the built-in Moshier theory (SEFLG_MOSEPH): no data files required and
 * verified against the desktop Swiss-file build to agree within ≈1 arcsecond.
 */

export interface EclipticPosition {
  longitude: number;
  latitude: number;
  distance: number;
  speedLongitude: number;
}

export class Ephemeris {
  private constructor(private readonly swe: SwissEPH) {}

  static readonly sourceDescription =
    "Swiss Ephemeris 2.10 (WebAssembly, Moshier — verified ≤1″ vs .se1 files)";

  private static instance: Promise<Ephemeris> | null = null;

  /** Singleton — WASM init is done once per server process. */
  static get(): Promise<Ephemeris> {
    Ephemeris.instance ??= Ephemeris.create();
    return Ephemeris.instance;
  }

  private static async create(): Promise<Ephemeris> {
    const wasmBinary = readFileSync(Ephemeris.resolveWasmPath());

    const { default: SwissEPHCtor } = (await import("sweph-wasm")) as unknown as {
      default: typeof SwissEPH;
    };
    const { default: initWasm } = (await import("sweph-wasm/wasm/swisseph")) as unknown as {
      default: (opts: { wasmBinary: Uint8Array }) => Promise<ConstructorParameters<typeof SwissEPH>[0]>;
    };

    const wasmModule = await initWasm({ wasmBinary });
    return new Ephemeris(new SwissEPHCtor(wasmModule));
  }

  /**
   * Locates dist/wasm/swisseph.wasm on disk. Bundlers rewrite import.meta.url
   * into virtual paths, so resolve through Node's own algorithm anchored at
   * process.cwd(), with a plain node_modules fallback (matches the layout the
   * Vercel file tracer produces).
   */
  private static resolveWasmPath(): string {
    const candidates: string[] = [];
    try {
      const require = createRequire(path.join(process.cwd(), "package.json"));
      candidates.push(path.join(path.dirname(require.resolve("sweph-wasm")), "wasm", "swisseph.wasm"));
    } catch {
      // resolution can fail in exotic layouts; the fallback below covers it
    }
    candidates.push(path.join(process.cwd(), "node_modules", "sweph-wasm", "dist", "wasm", "swisseph.wasm"));

    const found = candidates.find((c) => existsSync(c));
    if (!found) throw new Error(`swisseph.wasm not found; tried: ${candidates.join(" | ")}`);
    return found;
  }

  private get flags(): number {
    return this.swe.SEFLG_MOSEPH | this.swe.SEFLG_SIDEREAL | this.swe.SEFLG_SPEED;
  }

  private setSiderealMode(ayanamsa: AyanamsaType): void {
    const mode = {
      lahiri: this.swe.SE_SIDM_LAHIRI,
      raman: this.swe.SE_SIDM_RAMAN,
      krishnamurti: this.swe.SE_SIDM_KRISHNAMURTI,
      trueChitrapaksha: this.swe.SE_SIDM_TRUE_CITRA,
    }[ayanamsa];
    this.swe.swe_set_sid_mode(mode, 0, 0);
  }

  toJulianDay(utcMs: number): number {
    const d = new Date(utcMs);
    const hour =
      d.getUTCHours() + d.getUTCMinutes() / 60 + d.getUTCSeconds() / 3600 + d.getUTCMilliseconds() / 3_600_000;
    return this.swe.swe_julday(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate(), hour, this.swe.SE_GREG_CAL);
  }

  /** Julian day (UT) → UTC epoch milliseconds. */
  fromJulianDay(jdUt: number): number {
    const { year, month, day, hour } = this.swe.swe_revjul(jdUt, this.swe.SE_GREG_CAL);
    return Date.UTC(year, month - 1, day) + hour * 3_600_000;
  }

  getAyanamsa(jdUt: number, ayanamsa: AyanamsaType): number {
    this.setSiderealMode(ayanamsa);
    return this.swe.swe_get_ayanamsa_ex_ut(jdUt, this.swe.SEFLG_MOSEPH);
  }

  calcPlanet(jdUt: number, planet: Planet, ayanamsa: AyanamsaType, nodeType: NodeTypeOption): EclipticPosition {
    if (planet === Planet.Ketu) {
      const rahu = this.calcPlanet(jdUt, Planet.Rahu, ayanamsa, nodeType);
      return { ...rahu, longitude: normalize360(rahu.longitude + 180), latitude: -rahu.latitude };
    }

    const ipl = {
      [Planet.Sun]: this.swe.SE_SUN,
      [Planet.Moon]: this.swe.SE_MOON,
      [Planet.Mars]: this.swe.SE_MARS,
      [Planet.Mercury]: this.swe.SE_MERCURY,
      [Planet.Jupiter]: this.swe.SE_JUPITER,
      [Planet.Venus]: this.swe.SE_VENUS,
      [Planet.Saturn]: this.swe.SE_SATURN,
      [Planet.Rahu]: nodeType === "mean" ? this.swe.SE_MEAN_NODE : this.swe.SE_TRUE_NODE,
    }[planet as Exclude<Planet, Planet.Ketu>];

    this.setSiderealMode(ayanamsa);
    const xx = this.swe.swe_calc_ut(jdUt, ipl, this.flags);
    return {
      longitude: normalize360(xx[0]),
      latitude: xx[1],
      distance: xx[2],
      speedLongitude: xx[3],
    };
  }

  calcAscendant(jdUt: number, location: GeoLocation, ayanamsa: AyanamsaType): number {
    this.setSiderealMode(ayanamsa);
    const houses = this.swe.swe_houses_ex(
      jdUt, this.swe.SEFLG_SIDEREAL, location.latitude, location.longitude, "W");
    return normalize360(houses.ascmc[0]);
  }

  /** Sunrise/sunset (JD UT) on the local day starting at `jdLocalMidnightUt`; null near the poles. */
  sunRiseSet(jdLocalMidnightUt: number, location: GeoLocation): { rise: number | null; set: number | null } {
    const geopos: [number, number, number] = [location.longitude, location.latitude, 0];
    const find = (rsmi: number): number | null => {
      try {
        return this.swe.swe_rise_trans(
          jdLocalMidnightUt, this.swe.SE_SUN, null, this.swe.SEFLG_MOSEPH, rsmi, geopos, 1013.25, 15);
      } catch {
        return null;
      }
    };
    return { rise: find(this.swe.SE_CALC_RISE), set: find(this.swe.SE_CALC_SET) };
  }
}
