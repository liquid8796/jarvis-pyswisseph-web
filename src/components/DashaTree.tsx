"use client";

import { useMemo, useState } from "react";
import { findCurrentChain } from "@/lib/jyotish/dasha";
import { nowLocalMs, toLocalIso } from "@/lib/jyotish/time";
import { dashaLevelName, planetName } from "@/lib/jyotish/localize";
import { t } from "@/lib/i18n";
import { AppLanguage, ChartDocument, DashaPeriod } from "@/lib/jyotish/types";

function fmt(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

function Node({
  period,
  currentSet,
  lang,
}: {
  period: DashaPeriod;
  currentSet: Set<DashaPeriod>;
  lang: AppLanguage;
}) {
  const isCurrent = currentSet.has(period);
  const [open, setOpen] = useState(isCurrent && period.level < 3);
  const hasChildren = period.subPeriods.length > 0;

  return (
    <div>
      <button
        type="button"
        onClick={() => hasChildren && setOpen(!open)}
        className="flex items-center gap-2 w-full text-left rounded-lg px-2 py-1.5 hover:bg-row-hover transition-colors"
      >
        <span
          className={`text-faint text-[10px] w-3 transition-transform ${open ? "rotate-90" : ""} ${hasChildren ? "" : "opacity-0"}`}
        >
          ▶
        </span>
        <span className={`text-[13px] ${isCurrent ? "text-accent font-semibold" : ""}`}>
          {planetName(period.lord, lang)} · {dashaLevelName(period.level)}
        </span>
        <span className="text-faint text-xs tabular-nums">
          {fmt(period.startIso)} → {fmt(period.endIso)}
        </span>
        {isCurrent && (
          <span className="bg-accent text-accent-fg rounded px-1.5 py-0.5 text-[10px] font-semibold">
            {t("now", lang)}
          </span>
        )}
      </button>
      {open && hasChildren && (
        <div className="ml-5 border-l border-card-border pl-2">
          {period.subPeriods.map((sub, i) => (
            <Node key={i} period={sub} currentSet={currentSet} lang={lang} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function DashaTree({ doc, lang }: { doc: ChartDocument; lang: AppLanguage }) {
  const { chain, chainSet, nowIso } = useMemo(() => {
    const iso = toLocalIso(nowLocalMs(doc.birth.utcOffsetHours));
    const c = findCurrentChain(doc.dashas, iso);
    return { chain: c, chainSet: new Set(c), nowIso: iso };
  }, [doc]);

  return (
    <div>
      {chain.length > 0 && (
        <div className="card-inner border-accent! px-4 py-2.5 mb-4 text-accent text-sm font-semibold">
          {t("currentDasha", lang)} ({fmt(nowIso)}): {chain.map((p) => planetName(p.lord, lang)).join("  →  ")}
        </div>
      )}
      <div className="max-h-[520px] overflow-y-auto pr-1">
        {doc.dashas.map((maha, i) => (
          <Node key={i} period={maha} currentSet={chainSet} lang={lang} />
        ))}
      </div>
    </div>
  );
}
