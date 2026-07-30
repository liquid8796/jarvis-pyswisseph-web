import { NextRequest, NextResponse } from "next/server";
import { calculateChart } from "@/lib/jyotish/calculator";
import { BirthInput, ChartSettings, DEFAULT_SETTINGS } from "@/lib/jyotish/types";

export const runtime = "nodejs";

interface ChartRequest {
  birth: BirthInput;
  settings?: Partial<ChartSettings>;
}

function validate(birth: BirthInput): string | null {
  if (!birth) return "missing birth";
  if (!Number.isInteger(birth.year) || birth.year < 1800 || birth.year > 2399)
    return "year must be 1800–2399";
  if (birth.month < 1 || birth.month > 12) return "invalid month";
  if (birth.day < 1 || birth.day > 31) return "invalid day";
  if (birth.hour < 0 || birth.hour > 23) return "invalid hour";
  if (birth.minute < 0 || birth.minute > 59) return "invalid minute";
  if (birth.second < 0 || birth.second > 59) return "invalid second";
  if (Math.abs(birth.utcOffsetHours) > 14) return "invalid UTC offset";
  if (!birth.location || Math.abs(birth.location.latitude) > 90) return "invalid latitude";
  if (Math.abs(birth.location.longitude) > 180) return "invalid longitude";
  return null;
}

export async function POST(request: NextRequest) {
  let body: ChartRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const error = validate(body.birth);
  if (error) return NextResponse.json({ error }, { status: 400 });

  const settings: ChartSettings = { ...DEFAULT_SETTINGS, ...body.settings };

  try {
    const document = await calculateChart(body.birth, settings);
    return NextResponse.json(document);
  } catch (e) {
    console.error("chart calculation failed", e);
    return NextResponse.json({ error: "calculation failed" }, { status: 500 });
  }
}
