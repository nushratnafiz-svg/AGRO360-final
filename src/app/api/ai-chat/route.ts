// ============================
// AI Chat API Route
// ============================

import { NextResponse } from "next/server";
import { generateAIResponse } from "@/lib/aiEngine";
import type { Language, SensorData, SoilType } from "@/types";

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json() as {
      message: string;
      language?: Language;
      soilType?: SoilType;
      sensorData?: SensorData;
      systemMode?: string;
    };

    const { message, language = "en", soilType, sensorData, systemMode } = body;

    if (!message?.trim()) {
      return NextResponse.json({ success: false, error: "Message is required" }, { status: 400 });
    }

    const response = generateAIResponse(message, { soilType, sensorData, language, systemMode });

    return NextResponse.json({ success: true, response, timestamp: new Date() });
  } catch {
    return NextResponse.json({ success: false, error: "AI processing failed" }, { status: 500 });
  }
}
