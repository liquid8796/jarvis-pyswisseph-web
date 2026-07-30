import { balanceText, pakshaName, planetName, tithiName, varaName } from "@/lib/jyotish/localize";
import { karanaName, NAKSHATRAS, YOGA_NAMES } from "@/lib/jyotish/reference";
import { t } from "@/lib/i18n";
import { AppLanguage, ChartDocument } from "@/lib/jyotish/types";

export default function PanchangaCards({ doc, lang }: { doc: ChartDocument; lang: AppLanguage }) {
  const p = doc.panchanga;
  const rows: Array<{ label: string; value: string }> = [
    {
      label: t("tithi", lang),
      value: `${tithiName(p.tithiNumber, lang)} (${p.tithiNumber}/30) — ${pakshaName(p.isShuklaPaksha, lang)}`,
    },
    { label: t("vara", lang), value: varaName(p.varaIndex, lang) },
    {
      label: t("nakshatra", lang),
      value: `${NAKSHATRAS[p.nakshatraIndex]} · ${t("pada", lang)} ${p.nakshatraPada} · ${t("lord", lang)} ${planetName(p.nakshatraLord, lang)}`,
    },
    { label: t("yoga", lang), value: YOGA_NAMES[p.yogaIndex] },
    { label: t("karana", lang), value: karanaName(p.karanaIndex) },
  ];
  if (p.sunriseLocalIso)
    rows.push({
      label: t("sunrise", lang),
      value: `${p.sunriseLocalIso.slice(11)} / ${p.sunsetLocalIso?.slice(11) ?? "—"}`,
    });
  rows.push({
    label: t("balance", lang),
    value: balanceText(doc.dashaBalanceLord, doc.dashaBalanceYears, lang),
  });

  return (
    <div className="flex flex-wrap gap-3">
      {rows.map((row) => (
        <div key={row.label} className="card-inner px-4 py-3 min-w-56 flex-1 sm:flex-none">
          <div className="text-accent text-[11px] font-semibold">{row.label}</div>
          <div className="text-sm mt-1.5 max-w-80">{row.value}</div>
        </div>
      ))}
    </div>
  );
}
