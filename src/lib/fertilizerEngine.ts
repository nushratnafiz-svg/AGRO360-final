// ============================
// AgriAI - Fertilizer Calculation Engine
// Based on soil type, sensor data, field size
// ============================

import type { SensorData, FieldMeasurement, FertilizerAdvice, FertilizerRecommendation, ApplicationSchedule } from "@/types";
import type { SoilType } from "@/types";
import { SOIL_PROFILES, FERTILIZER_DATABASE } from "./soilKnowledge";

export interface CalcInput {
  soilType: SoilType;
  sensorData: SensorData;
  field: FieldMeasurement;
  cropName: string;
  growthStage?: "pre-planting" | "vegetative" | "flowering" | "fruiting";
}

export interface CalcResult {
  urea_kg: number;
  tsp_kg: number;
  mop_kg: number;
  organicCompost_kg: number;
  zinc_kg: number;
  totalNeed: { N: number; P: number; K: number };
  recommendations: FertilizerRecommendation[];
  schedule: ApplicationSchedule[];
  notes: string[];
  notesBn: string[];
  totalCostBDT: number;
}

// Fertilizer nutrient content (%)
const UREA_N = 0.46;
const TSP_P = 0.46;
const MOP_K = 0.60;
const DAP_N = 0.18;
const DAP_P = 0.46;

// Crop nutrient demand (kg/acre for full season)
const CROP_DEMANDS: Record<string, { N: number; P: number; K: number }> = {
  Rice:       { N: 120, P: 60,  K: 80  },
  Wheat:      { N: 140, P: 65,  K: 85  },
  Maize:      { N: 160, P: 75,  K: 95  },
  Tomato:     { N: 150, P: 80,  K: 120 },
  Potato:     { N: 180, P: 90,  K: 150 },
  Jute:       { N: 110, P: 50,  K: 70  },
  Mustard:    { N: 90,  P: 45,  K: 60  },
  Sugarcane:  { N: 200, P: 100, K: 180 },
  Eggplant:   { N: 140, P: 70,  K: 100 },
  Onion:      { N: 130, P: 60,  K: 90  },
  Spinach:    { N: 100, P: 45,  K: 70  },
  Default:    { N: 120, P: 60,  K: 80  },
};

// Soil correction factors (multiply by this to increase dose for poor soils)
const SOIL_CORRECTION: Record<SoilType, { N: number; P: number; K: number }> = {
  Clay:    { N: 0.85, P: 1.10, K: 0.90 },
  Sandy:   { N: 1.30, P: 1.20, K: 1.25 },
  Loamy:   { N: 1.00, P: 1.00, K: 1.00 },
  Silty:   { N: 0.95, P: 1.05, K: 0.95 },
  Peaty:   { N: 1.15, P: 1.30, K: 1.20 },
  Chalky:  { N: 1.20, P: 1.15, K: 1.10 },
  Unknown: { N: 1.00, P: 1.00, K: 1.00 },
};

export function calculateFertilizer(input: CalcInput): CalcResult {
  const { soilType, sensorData, field, cropName } = input;
  const areaAcres = field.areaAcres;

  // Base demand for crop
  const cropDemand = CROP_DEMANDS[cropName] ?? CROP_DEMANDS.Default;
  const soilCorr = SOIL_CORRECTION[soilType];

  // Adjust based on sensor data
  let nFactor = 1.0;
  let pFactor = 1.0;
  let kFactor = 1.0;

  // Nitrogen: if sensor shows low N (<20 ppm), increase dose
  if (sensorData.nitrogen < 20) nFactor = 1.3;
  else if (sensorData.nitrogen > 60) nFactor = 0.7;
  else nFactor = 1.0 + (30 - sensorData.nitrogen) / 100;

  // Phosphorus
  if (sensorData.phosphorus < 15) pFactor = 1.25;
  else if (sensorData.phosphorus > 50) pFactor = 0.75;

  // Potassium
  if (sensorData.potassium < 100) kFactor = 1.2;
  else if (sensorData.potassium > 300) kFactor = 0.8;

  // pH correction
  let phNFactor = 1.0;
  if (sensorData.ph < 5.5) phNFactor = 1.2; // acidic - reduce efficiency
  else if (sensorData.ph > 8.0) phNFactor = 1.15; // alkaline

  // Final N, P, K requirement (kg per acre)
  const totalN = cropDemand.N * soilCorr.N * nFactor * phNFactor * areaAcres;
  const totalP = cropDemand.P * soilCorr.P * pFactor * areaAcres;
  const totalK = cropDemand.K * soilCorr.K * kFactor * areaAcres;

  // Calculate fertilizer quantities
  const urea_kg = Math.round((totalN * 0.7) / UREA_N); // 70% N from urea
  const dap_kg = Math.round((totalN * 0.3) / DAP_N);   // 30% N from DAP
  const tsp_kg = Math.round(Math.max(0, (totalP - dap_kg * DAP_P)) / TSP_P);
  const mop_kg = Math.round(totalK / MOP_K);
  const organicCompost_kg = Math.round(areaAcres * 2000); // 2 tons/acre compost
  const zinc_kg = Math.round(areaAcres * 5); // 5 kg/acre zinc sulfate

  // Build recommendations
  const recommendations: FertilizerRecommendation[] = [
    { ...FERTILIZER_DATABASE[0], amount: urea_kg }, // Urea
    { ...FERTILIZER_DATABASE[5], amount: dap_kg },  // DAP
    { ...FERTILIZER_DATABASE[1], amount: tsp_kg },  // TSP
    { ...FERTILIZER_DATABASE[2], amount: mop_kg },  // MOP
    { ...FERTILIZER_DATABASE[3], amount: organicCompost_kg }, // Compost
    { ...FERTILIZER_DATABASE[6], amount: zinc_kg }, // Zinc
  ].filter(r => r.amount > 0);

  // Build 3-dose schedule
  const schedule: ApplicationSchedule[] = [
    {
      week: 0,
      fertilizer: "Compost + DAP + MOP + Zinc Sulfate",
      amount: organicCompost_kg + dap_kg + Math.round(mop_kg * 0.5) + zinc_kg,
      method: "Incorporate into soil before planting",
      notes: "Apply 1 week before sowing. Deep plow to mix well.",
    },
    {
      week: 3,
      fertilizer: "Urea (1st dose)",
      amount: Math.round(urea_kg * 0.4),
      method: "Top dressing - broadcast",
      notes: "Apply when plants are 15-20 cm tall. Ensure field has moisture.",
    },
    {
      week: 6,
      fertilizer: "Urea (2nd dose) + MOP (2nd dose)",
      amount: Math.round(urea_kg * 0.35) + Math.round(mop_kg * 0.3),
      method: "Top dressing near root zone",
      notes: "Apply at flowering/panicle initiation stage.",
    },
    {
      week: 9,
      fertilizer: "Urea (3rd dose) + Foliar micro-nutrients",
      amount: Math.round(urea_kg * 0.25) + Math.round(mop_kg * 0.2),
      method: "Foliar spray + soil application",
      notes: "Final dose at grain filling/fruiting stage.",
    },
  ];

  // Cost calculation (BDT)
  const totalCostBDT = Math.round(
    urea_kg * 22 +
    dap_kg * 28 +
    tsp_kg * 25 +
    mop_kg * 30 +
    organicCompost_kg * 0.3 +
    zinc_kg * 45
  );

  const notes = [
    `Total field area: ${field.areaAcres.toFixed(2)} acres`,
    `Soil type correction applied for ${soilType} soil`,
    `Sensor N: ${sensorData.nitrogen.toFixed(1)} ppm → ${nFactor > 1 ? 'Increased' : 'Reduced'} N dose`,
    `pH: ${sensorData.ph.toFixed(1)} → ${sensorData.ph < 6 ? 'Add lime to correct acidity before application' : sensorData.ph > 7.5 ? 'Soil is alkaline, reduce alkaline fertilizers' : 'pH is optimal'}`,
    `Temperature: ${sensorData.temperature.toFixed(1)}°C → ${sensorData.temperature > 35 ? 'High temp: apply fertilizer in early morning' : 'Good conditions for application'}`,
    `Soil moisture: ${sensorData.soilMoisturePercent.toFixed(0)}% → ${sensorData.soilMoisturePercent < 30 ? 'Irrigate before applying fertilizer' : 'Good moisture for application'}`,
  ];

  const notesBn = [
    `মোট মাঠের আয়তন: ${field.areaAcres.toFixed(2)} একর`,
    `${soilType} মাটির জন্য সংশোধন প্রয়োগ করা হয়েছে`,
    `সেন্সর N: ${sensorData.nitrogen.toFixed(1)} পিপিএম → N মাত্রা ${nFactor > 1 ? 'বৃদ্ধি' : 'হ্রাস'} করা হয়েছে`,
    `পিএইচ: ${sensorData.ph.toFixed(1)} → ${sensorData.ph < 6 ? 'প্রয়োগের আগে অম্লতা সংশোধনে চুন যোগ করুন' : 'পিএইচ সর্বোত্তম'}`,
    `তাপমাত্রা: ${sensorData.temperature.toFixed(1)}°সে → ${sensorData.temperature > 35 ? 'উচ্চ তাপ: সকালে সার প্রয়োগ করুন' : 'প্রয়োগের জন্য ভালো পরিস্থিতি'}`,
    `মাটির আর্দ্রতা: ${sensorData.soilMoisturePercent.toFixed(0)}% → ${sensorData.soilMoisturePercent < 30 ? 'সার দেওয়ার আগে সেচ দিন' : 'প্রয়োগের জন্য ভালো আর্দ্রতা'}`,
  ];

  return {
    urea_kg,
    tsp_kg,
    mop_kg,
    organicCompost_kg,
    zinc_kg,
    totalNeed: { N: totalN, P: totalP, K: totalK },
    recommendations,
    schedule,
    notes,
    notesBn,
    totalCostBDT,
  };
}

// Convert area units to acres and m²
export function convertFieldArea(value: number, unit: string): { acres: number; m2: number; bigha: number } {
  let m2 = 0;
  switch (unit) {
    case "meters": m2 = value; break;
    case "feet":   m2 = value * 0.0929; break;
    case "acres":  m2 = value * 4046.86; break;
    case "bigha":  m2 = value * 1337.8; break; // Bangladesh bigha
    case "katha":  m2 = value * 66.89; break;  // Bangladesh katha
    default:       m2 = value;
  }
  return {
    m2,
    acres: m2 / 4046.86,
    bigha: m2 / 1337.8,
  };
}

export function calculateFieldFromDimensions(
  length: number, width: number, unit: string
): { areaM2: number; areaAcres: number; areaBigha: number } {
  let lengthM = length, widthM = width;
  if (unit === "feet") { lengthM *= 0.3048; widthM *= 0.3048; }
  const areaM2 = lengthM * widthM;
  return {
    areaM2,
    areaAcres: areaM2 / 4046.86,
    areaBigha: areaM2 / 1337.8,
  };
}
