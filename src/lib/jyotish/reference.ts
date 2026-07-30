import { Dignity, Planet, VargaType, ZodiacSign } from "./types";

/**
 * Canonical Jyotish reference data (names, rulerships, dignities, dasha years,
 * combustion orbs). Array indexes follow the enum ordinals.
 */

export const PLANET_VI = ["Mặt Trời", "Mặt Trăng", "Sao Hỏa", "Sao Thủy", "Sao Mộc", "Sao Kim", "Sao Thổ", "La Hầu", "Kế Đô"];
export const PLANET_EN = ["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn", "Rahu", "Ketu"];
export const PLANET_SANSKRIT = ["Surya", "Chandra", "Mangala", "Budha", "Guru", "Shukra", "Shani", "Rahu", "Ketu"];
export const PLANET_ABBREV = ["Su", "Mo", "Ma", "Me", "Ju", "Ve", "Sa", "Ra", "Ke"];

export const SIGN_VI = ["Bạch Dương", "Kim Ngưu", "Song Tử", "Cự Giải", "Sư Tử", "Xử Nữ", "Thiên Bình", "Thiên Yết", "Nhân Mã", "Ma Kết", "Bảo Bình", "Song Ngư"];
export const SIGN_EN = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];
export const SIGN_SANSKRIT = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrischika", "Dhanu", "Makara", "Kumbha", "Meena"];
export const SIGN_ABBREV = ["Ar", "Ta", "Ge", "Cn", "Le", "Vi", "Li", "Sc", "Sg", "Cp", "Aq", "Pi"];

/** Sign lords (index = ZodiacSign). */
export const SIGN_LORDS: Planet[] = [
  Planet.Mars, Planet.Venus, Planet.Mercury, Planet.Moon, Planet.Sun, Planet.Mercury,
  Planet.Venus, Planet.Mars, Planet.Jupiter, Planet.Saturn, Planet.Saturn, Planet.Jupiter,
];

export const NAKSHATRAS = [
  "Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha",
  "Magha", "Purva Phalguni", "Uttara Phalguni", "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha",
  "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha",
  "Purva Bhadrapada", "Uttara Bhadrapada", "Revati",
];

/** Vimshottari lord cycle (applies to nakshatra index % 9). */
export const NAKSHATRA_LORD_CYCLE: Planet[] = [
  Planet.Ketu, Planet.Venus, Planet.Sun, Planet.Moon, Planet.Mars,
  Planet.Rahu, Planet.Jupiter, Planet.Saturn, Planet.Mercury,
];

export const lordOfNakshatra = (nakshatraIndex: number): Planet =>
  NAKSHATRA_LORD_CYCLE[nakshatraIndex % 9];

/** 15 tithi names within a paksha (index 14 is Purnima or Amavasya, handled in localize). */
export const TITHI_NAMES = [
  "Pratipada", "Dvitiya", "Tritiya", "Chaturthi", "Panchami", "Shashthi", "Saptami",
  "Ashtami", "Navami", "Dashami", "Ekadashi", "Dvadashi", "Trayodashi", "Chaturdashi", "",
];

export const YOGA_NAMES = [
  "Vishkambha", "Priti", "Ayushman", "Saubhagya", "Shobhana", "Atiganda", "Sukarman", "Dhriti", "Shula",
  "Ganda", "Vriddhi", "Dhruva", "Vyaghata", "Harshana", "Vajra", "Siddhi", "Vyatipata", "Variyana",
  "Parigha", "Shiva", "Siddha", "Sadhya", "Shubha", "Shukla", "Brahma", "Indra", "Vaidhriti",
];

const MOVABLE_KARANAS = ["Bava", "Balava", "Kaulava", "Taitila", "Garaja", "Vanija", "Vishti"];

/** Karana name for half-tithi index 0..59. */
export function karanaName(karanaIndex: number): string {
  switch (karanaIndex) {
    case 0: return "Kimstughna";
    case 57: return "Shakuni";
    case 58: return "Chatushpada";
    case 59: return "Naga";
    default: return MOVABLE_KARANAS[(karanaIndex - 1) % 7];
  }
}

/** Vimshottari sequence with years per lord. */
export const VIMSHOTTARI_SEQUENCE: Array<{ lord: Planet; years: number }> = [
  { lord: Planet.Ketu, years: 7 },
  { lord: Planet.Venus, years: 20 },
  { lord: Planet.Sun, years: 6 },
  { lord: Planet.Moon, years: 10 },
  { lord: Planet.Mars, years: 7 },
  { lord: Planet.Rahu, years: 18 },
  { lord: Planet.Jupiter, years: 16 },
  { lord: Planet.Saturn, years: 19 },
  { lord: Planet.Mercury, years: 17 },
];

export const VIMSHOTTARI_TOTAL_YEARS = 120;

/** Exaltation sign with deep-exaltation degree; nodes have none. */
export const EXALTATION: Partial<Record<Planet, { sign: ZodiacSign; degree: number }>> = {
  [Planet.Sun]: { sign: ZodiacSign.Aries, degree: 10 },
  [Planet.Moon]: { sign: ZodiacSign.Taurus, degree: 3 },
  [Planet.Mars]: { sign: ZodiacSign.Capricorn, degree: 28 },
  [Planet.Mercury]: { sign: ZodiacSign.Virgo, degree: 15 },
  [Planet.Jupiter]: { sign: ZodiacSign.Cancer, degree: 5 },
  [Planet.Venus]: { sign: ZodiacSign.Pisces, degree: 27 },
  [Planet.Saturn]: { sign: ZodiacSign.Libra, degree: 20 },
};

/** Moolatrikona range [from, to) within a sign. */
export const MOOLATRIKONA: Partial<Record<Planet, { sign: ZodiacSign; from: number; to: number }>> = {
  [Planet.Sun]: { sign: ZodiacSign.Leo, from: 0, to: 20 },
  [Planet.Moon]: { sign: ZodiacSign.Taurus, from: 4, to: 30 },
  [Planet.Mars]: { sign: ZodiacSign.Aries, from: 0, to: 12 },
  [Planet.Mercury]: { sign: ZodiacSign.Virgo, from: 16, to: 20 },
  [Planet.Jupiter]: { sign: ZodiacSign.Sagittarius, from: 0, to: 10 },
  [Planet.Venus]: { sign: ZodiacSign.Libra, from: 0, to: 15 },
  [Planet.Saturn]: { sign: ZodiacSign.Aquarius, from: 0, to: 20 },
};

export const OWN_SIGNS: Partial<Record<Planet, ZodiacSign[]>> = {
  [Planet.Sun]: [ZodiacSign.Leo],
  [Planet.Moon]: [ZodiacSign.Cancer],
  [Planet.Mars]: [ZodiacSign.Aries, ZodiacSign.Scorpio],
  [Planet.Mercury]: [ZodiacSign.Gemini, ZodiacSign.Virgo],
  [Planet.Jupiter]: [ZodiacSign.Sagittarius, ZodiacSign.Pisces],
  [Planet.Venus]: [ZodiacSign.Taurus, ZodiacSign.Libra],
  [Planet.Saturn]: [ZodiacSign.Capricorn, ZodiacSign.Aquarius],
};

export const NATURAL_FRIENDS: Partial<Record<Planet, Planet[]>> = {
  [Planet.Sun]: [Planet.Moon, Planet.Mars, Planet.Jupiter],
  [Planet.Moon]: [Planet.Sun, Planet.Mercury],
  [Planet.Mars]: [Planet.Sun, Planet.Moon, Planet.Jupiter],
  [Planet.Mercury]: [Planet.Sun, Planet.Venus],
  [Planet.Jupiter]: [Planet.Sun, Planet.Moon, Planet.Mars],
  [Planet.Venus]: [Planet.Mercury, Planet.Saturn],
  [Planet.Saturn]: [Planet.Mercury, Planet.Venus],
};

export const NATURAL_ENEMIES: Partial<Record<Planet, Planet[]>> = {
  [Planet.Sun]: [Planet.Venus, Planet.Saturn],
  [Planet.Moon]: [],
  [Planet.Mars]: [Planet.Mercury],
  [Planet.Mercury]: [Planet.Moon],
  [Planet.Jupiter]: [Planet.Mercury, Planet.Venus],
  [Planet.Venus]: [Planet.Sun, Planet.Moon],
  [Planet.Saturn]: [Planet.Sun, Planet.Moon, Planet.Mars],
};

/** Combustion orbs in degrees (direct, retrograde). */
export const COMBUSTION_ORBS: Partial<Record<Planet, { direct: number; retro: number }>> = {
  [Planet.Moon]: { direct: 12, retro: 12 },
  [Planet.Mars]: { direct: 17, retro: 17 },
  [Planet.Mercury]: { direct: 14, retro: 12 },
  [Planet.Jupiter]: { direct: 11, retro: 11 },
  [Planet.Venus]: { direct: 10, retro: 8 },
  [Planet.Saturn]: { direct: 15, retro: 15 },
};

export const VARGA_VI: Record<VargaType, string> = {
  1: "Rasi (thân thể, tổng quan cuộc đời)",
  2: "Hora (tài sản)",
  3: "Drekkana (anh chị em, can đảm)",
  4: "Chaturthamsa (nhà cửa, may mắn)",
  7: "Saptamsa (con cái)",
  9: "Navamsa (hôn nhân, dharma, sức mạnh nội tại)",
  10: "Dasamsa (sự nghiệp)",
  12: "Dvadasamsa (cha mẹ)",
  16: "Shodasamsa (xe cộ, tiện nghi)",
  20: "Vimsamsa (tâm linh)",
  24: "Chaturvimsamsa (học vấn)",
  27: "Bhamsa (sức mạnh, điểm yếu)",
  30: "Trimsamsa (tai ương, thử thách)",
  40: "Khavedamsa (phúc họa từ mẹ)",
  45: "Akshavedamsa (phúc họa từ cha)",
  60: "Shashtiamsa (nghiệp quá khứ)",
};

export const VARGA_EN: Record<VargaType, string> = {
  1: "Rasi (body, life overview)",
  2: "Hora (wealth)",
  3: "Drekkana (siblings, courage)",
  4: "Chaturthamsa (home, fortune)",
  7: "Saptamsa (children)",
  9: "Navamsa (marriage, dharma, inner strength)",
  10: "Dasamsa (career)",
  12: "Dvadasamsa (parents)",
  16: "Shodasamsa (vehicles, comforts)",
  20: "Vimsamsa (spirituality)",
  24: "Chaturvimsamsa (education)",
  27: "Bhamsa (strengths and weaknesses)",
  30: "Trimsamsa (misfortunes, trials)",
  40: "Khavedamsa (maternal legacy)",
  45: "Akshavedamsa (paternal legacy)",
  60: "Shashtiamsa (past-life karma)",
};

export const AYANAMSA_NAMES: Record<string, string> = {
  lahiri: "Lahiri (Chitrapaksha)",
  raman: "B.V. Raman",
  krishnamurti: "Krishnamurti (KP)",
  trueChitrapaksha: "True Chitrapaksha",
};

export const DIGNITY_VI = ["—", "Vượng địa (Exalted)", "Moolatrikona", "Tại bản cung (Own)", "Cung bạn (Friend)", "Cung trung tính (Neutral)", "Cung địch (Enemy)", "Hãm địa (Debilitated)"];
export const DIGNITY_EN = ["—", "Exalted", "Moolatrikona", "Own Sign", "Friendly Sign", "Neutral Sign", "Enemy Sign", "Debilitated"];

export const VARA_VI = ["Chủ Nhật (Ravivara)", "Thứ Hai (Somavara)", "Thứ Ba (Mangalavara)", "Thứ Tư (Budhavara)", "Thứ Năm (Guruvara)", "Thứ Sáu (Shukravara)", "Thứ Bảy (Shanivara)"];
export const VARA_EN = ["Sunday (Ravivara)", "Monday (Somavara)", "Tuesday (Mangalavara)", "Wednesday (Budhavara)", "Thursday (Guruvara)", "Friday (Shukravara)", "Saturday (Shanivara)"];

export const dignityOf = (d: Dignity, lang: "vi" | "en") => (lang === "vi" ? DIGNITY_VI[d] : DIGNITY_EN[d]);
