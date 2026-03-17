// ============================
// Fertilizer Calculator API Route
// ============================

import { NextResponse } from "next/server";
import { calculateFertilizer, calculateFieldFromDimensions } from "@/lib/fertilizerEngine";
import type { SensorData, SoilType } from "@/types";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json() as {
      soilType: SoilType;
      sensorData: SensorData;
      cropName: string;
      fieldLength: number;
      fieldWidth: number;
      fieldUnit: string;
    };

    const { soilType, sensorData, cropName, fieldLength, fieldWidth, fieldUnit } = body;

    const fieldDims = calculateFieldFromDimensions(fieldLength, fieldWidth, fieldUnit);
    const field = {
      length: fieldLength,
      width: fieldWidth,
      unit: fieldUnit as "meters" | "feet" | "acres" | "bigha" | "katha",
      areaM2: fieldDims.areaM2,
      areaAcres: fieldDims.areaAcres,
      areaBigha: fieldDims.areaBigha,
    };

    const result = calculateFertilizer({ soilType, sensorData, field, cropName });

    return NextResponse.json({ success: true, data: result, field });
  } catch {
    return NextResponse.json({ success: false, error: "Calculation failed" }, { status: 500 });
  }
}
