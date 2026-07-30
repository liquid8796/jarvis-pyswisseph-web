"use client";

import { t } from "@/lib/i18n";
import { AYANAMSA_NAMES } from "@/lib/jyotish/reference";
import { AppLanguage } from "@/lib/jyotish/types";

export interface FormState {
  name: string;
  gender: string;
  date: string; // yyyy-MM-dd
  time: string; // HH:mm[:ss]
  city: string;
  latitude: string;
  longitude: string;
  utcOffset: string;
  ayanamsa: string;
  nodeType: string;
}

export const CITY_PRESETS: Array<{ name: string; lat: number; lon: number }> = [
  { name: "Hà Nội", lat: 21.0285, lon: 105.8542 },
  { name: "TP. Hồ Chí Minh", lat: 10.7769, lon: 106.7009 },
  { name: "Đà Nẵng", lat: 16.0544, lon: 108.2022 },
  { name: "Hải Phòng", lat: 20.8449, lon: 106.6881 },
  { name: "Cần Thơ", lat: 10.0452, lon: 105.7469 },
  { name: "Huế", lat: 16.4637, lon: 107.5909 },
  { name: "Nha Trang", lat: 12.2388, lon: 109.1967 },
  { name: "Đà Lạt", lat: 11.9404, lon: 108.4583 },
  { name: "Vinh", lat: 18.6796, lon: 105.6813 },
  { name: "Quy Nhơn", lat: 13.7757, lon: 109.2237 },
  { name: "Buôn Ma Thuột", lat: 12.6667, lon: 108.05 },
  { name: "Vũng Tàu", lat: 10.346, lon: 107.0843 },
  { name: "Thanh Hóa", lat: 19.8067, lon: 105.7852 },
  { name: "Nam Định", lat: 20.4388, lon: 106.1621 },
];

interface Props {
  form: FormState;
  lang: AppLanguage;
  busy: boolean;
  error: string | null;
  status: string | null;
  onChange: (next: FormState) => void;
  onSubmit: () => void;
}

export default function BirthForm({ form, lang, busy, error, status, onChange, onSubmit }: Props) {
  const set = (patch: Partial<FormState>) => onChange({ ...form, ...patch });

  const pickCity = (name: string) => {
    const city = CITY_PRESETS.find((c) => c.name === name);
    if (city) {
      set({ city: name, latitude: String(city.lat), longitude: String(city.lon), utcOffset: "7" });
    } else {
      set({ city: name });
    }
  };

  return (
    <form
      className="card p-5"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h2 className="section-title">{t("birthInfo", lang)}</h2>

      <label className="field-label" htmlFor="name">{t("fullName", lang)}</label>
      <input id="name" className="input" value={form.name} onChange={(e) => set({ name: e.target.value })} />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="field-label" htmlFor="gender">{t("gender", lang)}</label>
          <select id="gender" className="input" value={form.gender} onChange={(e) => set({ gender: e.target.value })}>
            <option value="male">{t("male", lang)}</option>
            <option value="female">{t("female", lang)}</option>
            <option value="other">{t("other", lang)}</option>
          </select>
        </div>
        <div>
          <label className="field-label" htmlFor="date">{t("birthDate", lang)}</label>
          <input id="date" type="date" className="input" required value={form.date}
                 onChange={(e) => set({ date: e.target.value })} />
        </div>
      </div>

      <label className="field-label" htmlFor="time">{t("birthTime", lang)}</label>
      <input id="time" type="time" step={1} className="input" required value={form.time}
             onChange={(e) => set({ time: e.target.value })} />
      <p className="text-faint text-[11px] mt-1.5">{t("birthTimeHint", lang)}</p>

      <h2 className="section-title mt-5">{t("birthPlace", lang)}</h2>
      <select className="input mt-2" value={form.city} onChange={(e) => pickCity(e.target.value)}>
        {CITY_PRESETS.map((c) => (
          <option key={c.name} value={c.name}>{c.name}</option>
        ))}
        <option value="__custom">{t("customCity", lang)}</option>
      </select>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="field-label" htmlFor="lat">{t("latitude", lang)}</label>
          <input id="lat" className="input" inputMode="decimal" value={form.latitude}
                 onChange={(e) => set({ latitude: e.target.value, city: "__custom" })} />
        </div>
        <div>
          <label className="field-label" htmlFor="lon">{t("longitude", lang)}</label>
          <input id="lon" className="input" inputMode="decimal" value={form.longitude}
                 onChange={(e) => set({ longitude: e.target.value, city: "__custom" })} />
        </div>
        <div>
          <label className="field-label" htmlFor="offset">{t("utcOffset", lang)}</label>
          <input id="offset" className="input" inputMode="decimal" value={form.utcOffset}
                 onChange={(e) => set({ utcOffset: e.target.value })} />
        </div>
      </div>

      <details className="mt-4 group">
        <summary className="text-secondary text-sm cursor-pointer select-none hover:text-primary transition-colors">
          {t("advanced", lang)}
        </summary>
        <div className="mt-1">
          <label className="field-label" htmlFor="ayanamsa">{t("ayanamsa", lang)}</label>
          <select id="ayanamsa" className="input" value={form.ayanamsa}
                  onChange={(e) => set({ ayanamsa: e.target.value })}>
            {Object.entries(AYANAMSA_NAMES).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
          <label className="field-label" htmlFor="node">{t("nodeType", lang)}</label>
          <select id="node" className="input" value={form.nodeType}
                  onChange={(e) => set({ nodeType: e.target.value })}>
            <option value="mean">{t("nodeMean", lang)}</option>
            <option value="true">{t("nodeTrue", lang)}</option>
          </select>
        </div>
      </details>

      <button type="submit" className="btn-primary w-full mt-5" disabled={busy}>
        {busy ? t("computing", lang) : t("compute", lang)}
      </button>

      {error && <p className="text-retro text-sm mt-3">{error}</p>}
      {status && !error && <p className="text-success text-sm mt-3">{status}</p>}
    </form>
  );
}
