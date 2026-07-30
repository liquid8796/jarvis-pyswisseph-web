import { toSignDms } from "@/lib/jyotish/angles";
import { getPlanet, getVarga } from "@/lib/jyotish/doc-utils";
import { signShort } from "@/lib/jyotish/localize";
import { PLANET_ABBREV, SIGN_ABBREV } from "@/lib/jyotish/reference";
import { ALL_PLANETS, AppLanguage, ChartDocument, Planet, VargaType, ZodiacSign } from "@/lib/jyotish/types";

/** Fixed South-Indian layout: [row, col] per sign, Pisces at top-left. */
const LAYOUT: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3],
  [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0],
];

interface Props {
  doc: ChartDocument;
  varga: VargaType;
  title: string;
  lang: AppLanguage;
}

/** One divisional chart rendered as the classic South-Indian 4×4 grid. */
export default function ChartGrid({ doc, varga, title, lang }: Props) {
  const chart = getVarga(doc, varga);
  const showDegrees = varga === 1;

  const chips = new Map<ZodiacSign, Array<{ text: string; retro: boolean; node: boolean }>>();
  for (const planet of ALL_PLANETS) {
    const pos = getPlanet(doc, planet);
    const sign = chart.placements[planet];
    let text = PLANET_ABBREV[planet];
    if (showDegrees) {
      const d = Math.floor(pos.degreeInSign);
      const m = Math.floor((pos.degreeInSign % 1) * 60);
      text += ` ${d}°${m.toString().padStart(2, "0")}′`;
    }
    const isNode = planet === Planet.Rahu || planet === Planet.Ketu;
    if (pos.isRetrograde && !isNode) text += " ℞";
    const list = chips.get(sign) ?? [];
    list.push({ text, retro: pos.isRetrograde, node: isNode });
    chips.set(sign, list);
  }

  const subtitle =
    varga === 1
      ? `Lagna: ${signShort(chart.ascendant, lang)} ${toSignDms(doc.ascendant.longitude)}`
      : `Lagna: ${signShort(chart.ascendant, lang)}`;

  return (
    <div className="card-inner p-2 relative">
      <div className="grid grid-cols-4 grid-rows-4 gap-1 aspect-square">
        {Array.from({ length: 12 }, (_, i) => {
          const sign = i as ZodiacSign;
          const [row, col] = LAYOUT[i];
          const isLagna = chart.ascendant === sign;
          return (
            <div
              key={i}
              style={{ gridRowStart: row + 1, gridColumnStart: col + 1 }}
              className={`rounded-lg border p-1.5 min-h-16 flex flex-col ${
                isLagna ? "bg-cell-lagna border-accent" : "bg-cell border-card-border"
              }`}
            >
              <div className="flex justify-between text-[10px] leading-none">
                <span className="text-faint">{SIGN_ABBREV[i]}</span>
                {isLagna && <span className="text-accent font-semibold">La ▲</span>}
              </div>
              <div className="flex flex-wrap gap-1 mt-1.5 content-start">
                {(chips.get(sign) ?? []).map((chip, idx) => (
                  <span
                    key={idx}
                    className={`bg-chip rounded px-1 py-0.5 text-[10.5px] font-medium leading-none ${
                      chip.node ? "text-node" : chip.retro ? "text-retro" : "text-primary"
                    }`}
                  >
                    {chip.text}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
        {/* Center title overlay */}
        <div className="row-start-2 row-span-2 col-start-2 col-span-2 flex flex-col items-center justify-center text-center pointer-events-none">
          <div className="text-accent font-semibold text-lg">{title}</div>
          <div className="text-secondary text-[11px] mt-1 max-w-40">{subtitle}</div>
        </div>
      </div>
    </div>
  );
}
