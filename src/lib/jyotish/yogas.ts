import { planetName } from "./localize";
import { AscendantInfo, Dignity, Planet, PlanetPosition, YogaResult } from "./types";

/**
 * Pluggable yoga detection. Each rule is a pure function over the chart
 * context; add new rules to YOGA_RULES to extend.
 */

export interface YogaContext {
  ascendant: AscendantInfo;
  planets: Record<Planet, PlanetPosition>;
}

export type YogaRule = (ctx: YogaContext) => YogaResult[];

const KENDRAS = [1, 4, 7, 10];

function houseFrom(ctx: YogaContext, from: Planet, p: Planet): number {
  return ((ctx.planets[p].sign - ctx.planets[from].sign + 12) % 12) + 1;
}

/** Gajakesari: Jupiter in a kendra from the Moon. */
const gajakesari: YogaRule = (ctx) =>
  KENDRAS.includes(houseFrom(ctx, Planet.Moon, Planet.Jupiter))
    ? [{
        name: "Gajakesari Yoga",
        descriptionVi: "Sao Mộc ở kendra (nhà 1/4/7/10) tính từ Mặt Trăng — trí tuệ, danh tiếng, phẩm giá.",
        descriptionEn: "Jupiter in a kendra (house 1/4/7/10) from the Moon — wisdom, fame, dignity.",
      }]
    : [];

/** Budhaditya: Sun and Mercury conjunct in one sign. */
const budhaditya: YogaRule = (ctx) =>
  ctx.planets[Planet.Sun].sign === ctx.planets[Planet.Mercury].sign
    ? [{
        name: "Budhaditya Yoga",
        descriptionVi: "Mặt Trời và Sao Thủy đồng cung — thông minh, khéo léo trong giao tiếp và học thuật.",
        descriptionEn: "Sun and Mercury conjunct — intelligence, skill in communication and scholarship.",
      }]
    : [];

/** Chandra-Mangala: Moon and Mars conjunct in one sign. */
const chandraMangala: YogaRule = (ctx) =>
  ctx.planets[Planet.Moon].sign === ctx.planets[Planet.Mars].sign
    ? [{
        name: "Chandra-Mangala Yoga",
        descriptionVi: "Mặt Trăng và Sao Hỏa đồng cung — năng lực kiếm tiền, tinh thần dám nghĩ dám làm.",
        descriptionEn: "Moon and Mars conjunct — earning power and an enterprising spirit.",
      }]
    : [];

/** Pancha Mahapurusha: the five tara grahas strong in sign and in a kendra from lagna. */
const panchaMahapurusha: YogaRule = (ctx) => {
  const defs: Array<{ planet: Planet; name: string; vi: string; en: string }> = [
    { planet: Planet.Mars, name: "Ruchaka", vi: "năng lượng, dũng khí, thủ lĩnh", en: "energy, courage, leadership" },
    { planet: Planet.Mercury, name: "Bhadra", vi: "trí tuệ, hùng biện, kinh doanh", en: "intellect, eloquence, business acumen" },
    { planet: Planet.Jupiter, name: "Hamsa", vi: "đạo đức, học vấn, được kính trọng", en: "virtue, learning, widely respected" },
    { planet: Planet.Venus, name: "Malavya", vi: "nghệ thuật, sung túc, hôn nhân tốt", en: "artistry, comfort, a good marriage" },
    { planet: Planet.Saturn, name: "Sasa", vi: "kỷ luật, quyền lực, bền bỉ", en: "discipline, authority, endurance" },
  ];

  const results: YogaResult[] = [];
  for (const { planet, name, vi, en } of defs) {
    const pos = ctx.planets[planet];
    const strongSign =
      pos.dignity === Dignity.Exalted ||
      pos.dignity === Dignity.Moolatrikona ||
      pos.dignity === Dignity.OwnSign;
    if (strongSign && KENDRAS.includes(pos.house)) {
      results.push({
        name: `${name} Yoga (Pancha Mahapurusha)`,
        descriptionVi: `${planetName(planet, "vi")} tại cung mạnh trong kendra — ${vi}.`,
        descriptionEn: `${planetName(planet, "en")} strong in sign and placed in a kendra — ${en}.`,
      });
    }
  }
  return results;
};

/** Kemadruma (simplified): no graha besides Sun/nodes in houses 12, 1, 2 from the Moon. */
const kemadruma: YogaRule = (ctx) => {
  const neighbours = Object.values(ctx.planets)
    .filter((p) => ![Planet.Moon, Planet.Sun, Planet.Rahu, Planet.Ketu].includes(p.planet))
    .map((p) => houseFrom(ctx, Planet.Moon, p.planet))
    .some((h) => h === 12 || h === 1 || h === 2);

  return neighbours
    ? []
    : [{
        name: "Kemadruma Yoga",
        descriptionVi: "Không có hành tinh (trừ Mặt Trời/nút) kề Mặt Trăng — cảm giác đơn độc; lưu ý các điều kiện hủy yoga.",
        descriptionEn: "No planet (besides the Sun/nodes) adjacent to the Moon — loneliness tendency; check cancellation conditions.",
      }];
};

export const YOGA_RULES: YogaRule[] = [gajakesari, budhaditya, chandraMangala, panchaMahapurusha, kemadruma];

export function evaluateYogas(ctx: YogaContext): YogaResult[] {
  return YOGA_RULES.flatMap((rule) => rule(ctx));
}
