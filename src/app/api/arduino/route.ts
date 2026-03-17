// ============================
// Arduino API Route
// Provides demo/mock sensor data
// Real Arduino: connect via Web Serial API (browser-side)
// ============================

import { NextResponse } from "next/server";
import type { SensorData } from "@/types";

function randomInRange(min: number, max: number, decimals = 1): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

// Generate realistic-looking sensor data with slight variations
let baseTemp = 28;
let baseHumid = 65;
let baseMoisture = 512;
let basePH = 6.5;
let baseN = 35;
let baseP = 25;
let baseK = 180;

export async function GET(): Promise<NextResponse> {
  // Simulate gradual sensor drift
  baseTemp += randomInRange(-0.5, 0.5);
  baseHumid += randomInRange(-1, 1);
  baseMoisture += randomInRange(-20, 20);
  basePH += randomInRange(-0.05, 0.05);
  baseN += randomInRange(-1, 1);
  baseP += randomInRange(-0.5, 0.5);
  baseK += randomInRange(-2, 2);
  
  // Clamp to realistic ranges
  baseTemp = Math.max(10, Math.min(45, baseTemp));
  baseHumid = Math.max(20, Math.min(100, baseHumid));
  baseMoisture = Math.max(0, Math.min(1023, baseMoisture));
  basePH = Math.max(3.5, Math.min(9.0, basePH));
  baseN = Math.max(0, Math.min(100, baseN));
  baseP = Math.max(0, Math.min(80, baseP));
  baseK = Math.max(50, Math.min(400, baseK));

  const moisturePercent = 100 - (baseMoisture / 1023) * 100;

  const sensorData: SensorData = {
    temperature: parseFloat(baseTemp.toFixed(1)),
    humidity: parseFloat(baseHumid.toFixed(1)),
    soilMoisture: parseFloat(baseMoisture.toFixed(0)),
    soilMoisturePercent: parseFloat(moisturePercent.toFixed(1)),
    ph: parseFloat(basePH.toFixed(2)),
    nitrogen: parseFloat(baseN.toFixed(1)),
    phosphorus: parseFloat(baseP.toFixed(1)),
    potassium: parseFloat(baseK.toFixed(0)),
    light: randomInRange(2000, 80000, 0),
    timestamp: new Date(),
  };

  return NextResponse.json({ success: true, data: sensorData });
}

export async function POST(request: Request): Promise<NextResponse> {
  try {
    const body = await request.json();
    // Accept data pushed from a serial bridge
    const data = body as Partial<SensorData>;
    return NextResponse.json({ success: true, received: data });
  } catch {
    return NextResponse.json({ success: false, error: "Invalid data" }, { status: 400 });
  }
}
