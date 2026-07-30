import {
  AYANAMSA_NAMES, DIGNITY_EN, DIGNITY_VI, PLANET_EN, PLANET_SANSKRIT, PLANET_VI,
  SIGN_EN, SIGN_SANSKRIT, SIGN_VI, TITHI_NAMES, VARA_EN, VARA_VI, VARGA_EN, VARGA_VI,
} from "./reference";
import { AppLanguage, Dignity, NodeTypeOption, Planet, VargaType, ZodiacSign } from "./types";

/** Language-aware display names; the domain stores only indices/enums. */

export const TOOL_NAME = "Jarvis Pyswisseph";

export function planetName(p: Planet, lang: AppLanguage): string {
  if (lang === "vi") return `${PLANET_VI[p]} (${PLANET_SANSKRIT[p]})`;
  return PLANET_EN[p] === PLANET_SANSKRIT[p]
    ? PLANET_EN[p]
    : `${PLANET_EN[p]} (${PLANET_SANSKRIT[p]})`;
}

export function signName(s: ZodiacSign, lang: AppLanguage): string {
  const base = lang === "vi" ? SIGN_VI[s] : SIGN_EN[s];
  return `${base} (${SIGN_SANSKRIT[s]})`;
}

export function signShort(s: ZodiacSign, lang: AppLanguage): string {
  return lang === "vi" ? SIGN_VI[s] : SIGN_EN[s];
}

export function dignityName(d: Dignity, lang: AppLanguage): string {
  return lang === "vi" ? DIGNITY_VI[d] : DIGNITY_EN[d];
}

export function varaName(varaIndex: number, lang: AppLanguage): string {
  return lang === "vi" ? VARA_VI[varaIndex] : VARA_EN[varaIndex];
}

export function vargaName(v: VargaType, lang: AppLanguage): string {
  return lang === "vi" ? VARGA_VI[v] : VARGA_EN[v];
}

export function tithiName(tithiNumber: number, lang: AppLanguage): string {
  const index = tithiNumber - 1;
  if (index === 14) return lang === "vi" ? "Purnima (rằm)" : "Purnima (full moon)";
  if (index === 29) return lang === "vi" ? "Amavasya (không trăng)" : "Amavasya (new moon)";
  return TITHI_NAMES[index % 15];
}

export function pakshaName(isShukla: boolean, lang: AppLanguage): string {
  if (lang === "vi") return isShukla ? "Shukla (trăng tròn dần)" : "Krishna (trăng khuyết dần)";
  return isShukla ? "Shukla (waxing)" : "Krishna (waning)";
}

export function nodeTypeName(n: NodeTypeOption, lang: AppLanguage): string {
  if (lang === "vi") return n === "mean" ? "Mean (trung bình)" : "True (thực)";
  return n === "mean" ? "Mean node" : "True node";
}

export function ayanamsaName(key: string): string {
  return AYANAMSA_NAMES[key] ?? key;
}

export function dashaLevelName(level: number): string {
  return level === 1 ? "Mahadasha" : level === 2 ? "Antardasha" : "Pratyantardasha";
}

/** "Ketu: 4 năm 5 tháng 10 ngày" / "Ketu: 4y 5m 10d". */
export function balanceText(lord: Planet, years: number, lang: AppLanguage): string {
  const y = Math.floor(years);
  const monthsTotal = (years - y) * 12;
  const m = Math.floor(monthsTotal);
  const d = Math.round((monthsTotal - m) * 30);
  return lang === "vi"
    ? `${planetName(lord, lang)}: ${y} năm ${m} tháng ${d} ngày`
    : `${planetName(lord, lang)}: ${y}y ${m}m ${d}d`;
}
