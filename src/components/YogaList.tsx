import { t } from "@/lib/i18n";
import { AppLanguage, ChartDocument } from "@/lib/jyotish/types";

export default function YogaList({ doc, lang }: { doc: ChartDocument; lang: AppLanguage }) {
  return (
    <div className="space-y-3">
      {doc.yogas.length === 0 && (
        <div className="card-inner px-4 py-3">
          <div className="text-accent font-semibold text-sm">{t("noYoga", lang)}</div>
          <div className="text-secondary text-sm mt-1">{t("noYogaHint", lang)}</div>
        </div>
      )}
      {doc.yogas.map((y) => (
        <div key={y.name} className="card-inner px-4 py-3">
          <div className="text-accent font-semibold text-sm">{y.name}</div>
          <div className="text-secondary text-sm mt-1">
            {lang === "vi" ? y.descriptionVi : y.descriptionEn}
          </div>
        </div>
      ))}
      <p className="text-faint text-xs italic">{t("yogaNote", lang)}</p>
    </div>
  );
}
