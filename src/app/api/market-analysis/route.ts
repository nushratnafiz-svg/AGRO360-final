// ============================
// Market Analysis API Route
// Bangladesh crop market prices & season data
// ============================

import { NextResponse } from "next/server";
import {
  CROP_MARKET_DATA, analyzeMarket, getTopCropsForSeason,
  getCurrentBDMonth, getCurrentBDSeason, BD_MONTH_NAMES,
} from "@/lib/marketData";

export async function GET(request: Request): Promise<NextResponse> {
  const { searchParams } = new URL(request.url);
  const fieldBigha = parseFloat(searchParams.get("bigha") ?? "1");
  const cropName = searchParams.get("crop");
  const soilType = searchParams.get("soilType") ?? undefined;

  const currentMonth = getCurrentBDMonth();
  const currentSeason = getCurrentBDSeason();

  if (cropName) {
    const crop = CROP_MARKET_DATA.find(c =>
      c.name.toLowerCase() === cropName.toLowerCase() ||
      c.nameBn === cropName
    );
    if (!crop) {
      return NextResponse.json({ success: false, error: "Crop not found" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: analyzeMarket(crop, fieldBigha),
      currentMonth,
      currentSeason,
    });
  }

  const topCrops = getTopCropsForSeason(fieldBigha, soilType);
  const allCrops = CROP_MARKET_DATA.map(c => analyzeMarket(c, fieldBigha));

  return NextResponse.json({
    success: true,
    currentMonth,
    currentMonthName: BD_MONTH_NAMES[currentMonth],
    currentSeason,
    topCropsNow: topCrops,
    allCrops,
    fieldBigha,
  });
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json() as {
      cropName: string;
      fieldBigha: number;
      customPrice?: number;
    };
    const crop = CROP_MARKET_DATA.find(c =>
      c.name.toLowerCase() === body.cropName.toLowerCase()
    );
    if (!crop) {
      return NextResponse.json({ success: false, error: "Crop not found" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      data: analyzeMarket(crop, body.fieldBigha, body.customPrice),
    });
  } catch {
    return NextResponse.json({ success: false, error: "Invalid request" }, { status: 400 });
  }
}
