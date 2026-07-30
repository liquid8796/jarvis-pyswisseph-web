<p align="center">
  <img src="public/logo.svg" width="96" alt="Jarvis Pyswisseph logo" />
</p>

# Jarvis Pyswisseph — Web

Phiên bản web của [Jarvis Pyswisseph](https://github.com/liquid8796/jarvis-pyswisseph): lập lá số **chiêm tinh Vệ Đà (Jyotish)** với độ chính xác Swiss Ephemeris, giao diện **song ngữ Việt/Anh**, xuất Markdown/JSON kèm sẵn prompt để đưa cho **AI (Fable 5)** luận giải. Thiết kế để deploy lên **Vercel**.

*Web version of Jarvis Pyswisseph: a Vedic astrology (Jyotish) chart calculator with Swiss Ephemeris precision, a bilingual Vietnamese/English UI, and AI-ready Markdown/JSON exports. Built for Vercel.*

![Next.js 16](https://img.shields.io/badge/Next.js-16-black) ![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6) ![Tests](https://img.shields.io/badge/vitest-44%20passed-brightgreen)

## Tính năng / Features

- Lá số **D1 (Rasi) + D9 (Navamsa)** kiểu Nam Ấn, đủ **16 varga** (Shodasavarga) theo Parashara.
- **Panchanga** (tithi, vara theo mặt trời mọc thực, nakshatra, yoga, karana) và **Vimshottari Dasha 3 cấp** đánh dấu giai đoạn hiện tại.
- Phẩm vị, nghịch hành, thiêu đốt, nhà whole-sign, phát hiện yoga cơ bản (mở rộng được).
- **Xuất cho AI**: nút *Copy for Fable 5* / tải Markdown, JSON — kèm sẵn yêu cầu luận giải song ngữ.
- Đổi ngôn ngữ VI/EN tức thì, không tải lại trang.

## Độ chính xác / Accuracy

- Tính toán bằng **Swiss Ephemeris 2.10 biên dịch WebAssembly** ([sweph-wasm](https://www.npmjs.com/package/sweph-wasm)) chạy trong API route Node.
- Bộ **44 test vitest** đối chiếu với giá trị vàng do bản desktop (SwissEphNet + tệp `.se1` gốc) tính ra: mọi kinh độ sidereal khớp trong ~1 giây cung; đồng thời kiểm tra toàn bộ quy tắc varga/dasha/panchanga bằng cùng vector với bộ test C#.

## Kiến trúc / Architecture

```
src/
├─ lib/jyotish/          # Engine thuần TypeScript — port 1:1 từ Core C# của bản desktop
│  ├─ types.ts           # Domain model (enum + interface, JSON-serializable)
│  ├─ angles.ts          # Chuẩn hóa góc, nakshatra/pada, định dạng DMS
│  ├─ reference.ts       # Bảng tra Jyotish: chủ tinh, phẩm vị, dasha, orbs…
│  ├─ localize.ts        # Tên hiển thị VI/EN (domain chỉ lưu chỉ số)
│  ├─ ephemeris.ts       # Adapter sweph-wasm (server-only, nạp wasmBinary từ fs)
│  ├─ varga.ts dasha.ts panchanga.ts dignity.ts yogas.ts
│  ├─ calculator.ts      # Facade tổng hợp ChartDocument
│  └─ export/            # Markdown (kèm prompt AI) + JSON schema v1.1 — chạy được client-side
├─ app/api/chart/route.ts  # POST /api/chart → ChartDocument (Node runtime)
├─ components/           # AstroApp, BirthForm, ChartGrid (Nam Ấn), DashaTree, …
└─ lib/i18n.ts           # Bảng chuỗi UI song ngữ
```

Pattern chính: **Adapter** (`Ephemeris` bọc sweph-wasm), **Facade** (`calculateChart`), **Strategy** (yoga rules, exporters), domain model bất biến ngôn ngữ — cùng thiết kế với bản desktop nên hai codebase đối chiếu được với nhau.

## Chạy local / Development

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # vitest — engine + golden values
npm run build   # production build
```

## Deploy lên Vercel

Import repo này vào Vercel — không cần cấu hình thêm. `next.config.ts` đã:

- `serverExternalPackages: ["sweph-wasm"]` — nạp WASM native bằng Node runtime;
- `outputFileTracingIncludes` — đảm bảo `swisseph.wasm` được đóng gói cùng function `/api/chart`.

## Mở rộng / Extending

- **Yoga mới**: thêm một `YogaRule` vào `src/lib/jyotish/yogas.ts`.
- **Định dạng xuất mới**: thêm module trong `src/lib/jyotish/export/`.
- **Hệ dasha khác**: viết module song song `dasha.ts` và nối vào `calculator.ts`.
- Ý tưởng tiếp theo: lá số Bắc Ấn, transit/gochara, Ashtakavarga, chia sẻ lá số qua URL.

## Ghi chú chuyên môn

Hoàng đạo nirayana (mặc định Lahiri; hỗ trợ Raman/KP/True Chitrapaksha), hệ nhà **Whole Sign**, năm dasha **365.25 ngày**, vara đổi ngày tại **mặt trời mọc**. Với ngày sinh trước 1975 ở Việt Nam, kiểm tra lại múi giờ lịch sử (+7/+8/+9 theo thời kỳ) trong ô **UTC +**.
