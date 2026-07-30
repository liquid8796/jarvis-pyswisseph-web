"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import BirthForm, { CITY_PRESETS, FormState } from "./BirthForm";
import ChartGrid from "./ChartGrid";
import DashaTree from "./DashaTree";
import PanchangaCards from "./PanchangaCards";
import PlanetTable from "./PlanetTable";
import YogaList from "./YogaList";
import { t, TextKey } from "@/lib/i18n";
import { toDms, toSignDms } from "@/lib/jyotish/angles";
import { getPlanet } from "@/lib/jyotish/doc-utils";
import { exportJson } from "@/lib/jyotish/export/json";
import { exportMarkdown } from "@/lib/jyotish/export/markdown";
import { ayanamsaName, planetName, signName } from "@/lib/jyotish/localize";
import { NAKSHATRAS, SIGN_LORDS } from "@/lib/jyotish/reference";
import {
  AppLanguage, AyanamsaType, BirthInput, ChartDocument, DEFAULT_SETTINGS,
  NodeTypeOption, Planet,
} from "@/lib/jyotish/types";

const TABS: TextKey[] = ["tabCharts", "tabPlanets", "tabPanchanga", "tabDasha", "tabYogas"];

const DEFAULT_FORM: FormState = {
  name: "",
  gender: "male",
  date: "1995-03-15",
  time: "08:30",
  city: CITY_PRESETS[0].name,
  latitude: String(CITY_PRESETS[0].lat),
  longitude: String(CITY_PRESETS[0].lon),
  utcOffset: "7",
  ayanamsa: "lahiri",
  nodeType: "mean",
};

function parseNumber(text: string): number {
  return Number.parseFloat(text.trim().replace(",", "."));
}

function buildBirth(form: FormState): BirthInput | null {
  const [y, m, d] = form.date.split("-").map(Number);
  const timeParts = form.time.split(":").map(Number);
  const lat = parseNumber(form.latitude);
  const lon = parseNumber(form.longitude);
  const offset = parseNumber(form.utcOffset);
  if (!y || !m || !d || timeParts.length < 2 || [lat, lon, offset].some(Number.isNaN)) return null;

  const cityName = form.city === "__custom" ? "Custom" : form.city;
  return {
    name: form.name.trim() || "—",
    gender: form.gender,
    year: y,
    month: m,
    day: d,
    hour: timeParts[0] ?? 0,
    minute: timeParts[1] ?? 0,
    second: timeParts[2] ?? 0,
    utcOffsetHours: offset,
    location: { name: cityName, latitude: lat, longitude: lon },
  };
}

export default function AstroApp() {
  const [lang, setLang] = useState<AppLanguage>("vi");
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [doc, setDoc] = useState<ChartDocument | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [tab, setTab] = useState(0);

  useEffect(() => {
    const saved = window.localStorage.getItem("jp-lang");
    if (saved === "en" || saved === "vi") setLang(saved);
  }, []);

  const switchLang = (next: AppLanguage) => {
    setLang(next);
    window.localStorage.setItem("jp-lang", next);
  };

  const compute = useCallback(async () => {
    const birth = buildBirth(form);
    if (!birth) {
      setError(t("errCompute", lang));
      return;
    }
    setBusy(true);
    setError(null);
    setStatus(null);
    try {
      const response = await fetch("/api/chart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          birth,
          settings: {
            ...DEFAULT_SETTINGS,
            ayanamsa: form.ayanamsa as AyanamsaType,
            nodeType: form.nodeType as NodeTypeOption,
          },
        }),
      });
      if (!response.ok) throw new Error(await response.text());
      setDoc((await response.json()) as ChartDocument);
      setTab(0);
    } catch {
      setError(t("errCompute", lang));
    } finally {
      setBusy(false);
    }
  }, [form, lang]);

  const download = (content: string, extension: string) => {
    if (!doc) return;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `JarvisPyswisseph_${doc.birth.name.replace(/[^\p{L}\p{N}]+/gu, "_")}_${doc.birth.year}${String(doc.birth.month).padStart(2, "0")}${String(doc.birth.day).padStart(2, "0")}${extension}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyForAi = async () => {
    if (!doc) return;
    await navigator.clipboard.writeText(exportMarkdown(doc, { language: lang }));
    setStatus(t("copied", lang));
  };

  const summary = doc
    ? [
        { label: t("lagna", lang), value: `${signName(doc.ascendant.sign, lang)} ${toSignDms(doc.ascendant.longitude)}` },
        { label: t("lagnaLord", lang), value: planetName(SIGN_LORDS[doc.ascendant.sign], lang) },
        { label: t("moonSign", lang), value: signName(getPlanet(doc, Planet.Moon).sign, lang) },
        {
          label: t("janmaNakshatra", lang),
          value: `${NAKSHATRAS[getPlanet(doc, Planet.Moon).nakshatraIndex]} · ${t("pada", lang)} ${getPlanet(doc, Planet.Moon).pada}`,
        },
        { label: "Ayanamsa", value: `${ayanamsaName(doc.settings.ayanamsa)} = ${toDms(doc.ayanamsaDegrees)}` },
      ]
    : [];

  return (
    <div className="flex flex-col flex-1 max-w-7xl w-full mx-auto px-4 py-5">
      {/* Header */}
      <header className="flex items-center justify-between gap-4 mb-5 animate-fade">
        <div className="flex items-center gap-3">
          <Image src="/logo.svg" alt="Jarvis Pyswisseph" width={42} height={42} className="animate-twinkle" priority />
          <div>
            <h1 className="text-xl font-semibold leading-tight">{t("appName", lang)}</h1>
            <p className="text-faint text-xs">{t("appSubtitle", lang)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="card-inner flex p-0.5">
            {(["vi", "en"] as const).map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => switchLang(l)}
                className={`px-3 py-1 rounded-[0.6rem] text-xs font-semibold transition-colors ${
                  lang === l ? "bg-accent text-accent-fg" : "text-secondary hover:text-primary"
                }`}
              >
                {l === "vi" ? "VI" : "EN"}
              </button>
            ))}
          </div>
          <div className="card-inner hidden md:flex items-center gap-2 px-3 py-1.5">
            <span className="w-2 h-2 rounded-full bg-success" />
            <span className="text-secondary text-[11px]">Swiss Ephemeris 2.10 (WASM)</span>
          </div>
        </div>
      </header>

      {/* Body */}
      <div className="grid lg:grid-cols-[350px_1fr] gap-4 flex-1 items-start">
        <BirthForm form={form} lang={lang} busy={busy} error={error} status={status}
                   onChange={setForm} onSubmit={compute} />

        <main className="relative min-h-[560px]">
          {!doc && !busy && (
            <div className="card h-full min-h-[560px] flex flex-col items-center justify-center text-center p-8 animate-fade">
              <Image src="/logo.svg" alt="" width={88} height={88} className="opacity-90 animate-twinkle" />
              <p className="text-secondary mt-5">{t("emptyTitle", lang)}</p>
              <p className="text-faint text-xs mt-2 max-w-md">{t("emptyHint", lang)}</p>
            </div>
          )}

          {busy && (
            <div className="absolute inset-0 z-10 card/50 flex flex-col items-center justify-center rounded-2xl bg-black/40">
              <div className="spinner" />
              <p className="text-secondary text-sm mt-4">{t("computing", lang)}</p>
            </div>
          )}

          {doc && (
            <div className="animate-rise">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="text-sm font-semibold">
                  {doc.birth.name} — {String(doc.birth.day).padStart(2, "0")}/{String(doc.birth.month).padStart(2, "0")}/{doc.birth.year}{" "}
                  {String(doc.birth.hour).padStart(2, "0")}:{String(doc.birth.minute).padStart(2, "0")} — {doc.birth.location.name}
                </div>
                <div className="flex gap-2">
                  <button type="button" className="btn-ghost" onClick={() => download(exportMarkdown(doc, { language: lang }), ".md")}>
                    {t("exportMd", lang)}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => download(exportJson(doc, { language: lang }), ".json")}>
                    {t("exportJson", lang)}
                  </button>
                  <button type="button" className="btn-primary text-sm py-2!" onClick={copyForAi}>
                    {t("copyAi", lang)}
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex gap-1 mb-3 overflow-x-auto">
                {TABS.map((key, i) => (
                  <button key={key} type="button" className="tab" data-active={tab === i} onClick={() => setTab(i)}>
                    {t(key, lang)}
                  </button>
                ))}
              </div>

              <div className="card p-4">
                {tab === 0 && (
                  <div className="grid xl:grid-cols-[1fr_1fr_230px] md:grid-cols-2 gap-4">
                    <ChartGrid doc={doc} varga={1} title="D1 · Rasi" lang={lang} />
                    <ChartGrid doc={doc} varga={9} title="D9 · Navamsa" lang={lang} />
                    <div className="card-inner p-4 md:col-span-2 xl:col-span-1">
                      <h3 className="section-title mb-3">{t("summary", lang)}</h3>
                      {summary.map((row) => (
                        <div key={row.label} className="mb-3">
                          <div className="text-faint text-[11px]">{row.label}</div>
                          <div className="text-[13px] mt-0.5">{row.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {tab === 1 && <PlanetTable doc={doc} lang={lang} />}
                {tab === 2 && <PanchangaCards doc={doc} lang={lang} />}
                {tab === 3 && <DashaTree doc={doc} lang={lang} />}
                {tab === 4 && <YogaList doc={doc} lang={lang} />}
              </div>
            </div>
          )}
        </main>
      </div>

      <footer className="text-faint text-[11px] mt-5">{t("footer", lang)}</footer>
    </div>
  );
}
