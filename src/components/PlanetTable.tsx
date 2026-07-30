import { toDms, toSignDms } from "@/lib/jyotish/angles";
import { dignityName, planetName, signShort } from "@/lib/jyotish/localize";
import { NAKSHATRAS } from "@/lib/jyotish/reference";
import { t } from "@/lib/i18n";
import { AppLanguage, ChartDocument } from "@/lib/jyotish/types";

export default function PlanetTable({ doc, lang }: { doc: ChartDocument; lang: AppLanguage }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm min-w-[760px]">
        <thead>
          <tr className="text-left text-accent text-xs border-b border-card-border">
            <th className="py-2.5 px-3 font-semibold">{t("colPlanet", lang)}</th>
            <th className="py-2.5 px-3 font-semibold">{t("colLongitude", lang)}</th>
            <th className="py-2.5 px-3 font-semibold">{t("colSign", lang)}</th>
            <th className="py-2.5 px-3 font-semibold">{t("colNakshatra", lang)}</th>
            <th className="py-2.5 px-3 font-semibold">{t("colHouse", lang)}</th>
            <th className="py-2.5 px-3 font-semibold">{t("colStatus", lang)}</th>
            <th className="py-2.5 px-3 font-semibold">{t("colDignity", lang)}</th>
          </tr>
        </thead>
        <tbody>
          {doc.planets.map((p) => {
            const status: string[] = [];
            if (p.isRetrograde) status.push(t("retro", lang));
            if (p.isCombust) status.push(t("combust", lang));
            return (
              <tr key={p.planet} className="border-b border-card-border/50 hover:bg-row-hover transition-colors">
                <td className="py-2.5 px-3">{planetName(p.planet, lang)}</td>
                <td className="py-2.5 px-3 tabular-nums">{toDms(p.longitude)}</td>
                <td className="py-2.5 px-3">
                  {signShort(p.sign, lang)} {toSignDms(p.longitude)}
                </td>
                <td className="py-2.5 px-3">
                  {NAKSHATRAS[p.nakshatraIndex]} · {p.pada}
                </td>
                <td className="py-2.5 px-3">{p.house}</td>
                <td className={`py-2.5 px-3 ${p.isRetrograde ? "text-retro" : "text-secondary"}`}>
                  {status.length > 0 ? status.join(", ") : "—"}
                </td>
                <td className="py-2.5 px-3 text-secondary">{dignityName(p.dignity, lang)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
