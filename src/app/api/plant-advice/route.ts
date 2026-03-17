// ============================
// Plant Advice API Route
// ============================

import { NextResponse } from "next/server";
import { generatePlantAdvice } from "@/lib/aiEngine";
import type { SensorData, SoilType, Language } from "@/types";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json() as {
      soilType: SoilType;
      sensorData: SensorData;
      language?: Language;
    };

    const { soilType, sensorData, language = "en" } = body;
    const advice = generatePlantAdvice(soilType, sensorData, language);

    return NextResponse.json({ success: true, data: advice });
  } catch {
    return NextResponse.json({ success: false, error: "Failed to generate advice" }, { status: 500 });
  }
}
