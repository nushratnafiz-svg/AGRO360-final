// ============================
// AgriAI - Advanced Fertilizer Calculation Engine
// Based on: soil type, sensor data, field size, weather, market data, season
// ============================

import type { SensorData, FieldMeasurement, FertilizerAdvice, FertilizerRecommendation, ApplicationSchedule } from "@/types";
import type { SoilType } from "@/types";
import { SOIL_PROFILES, FERTILIZER_DATABASE } from "./soilKnowledge";
import { CROP_MARKET_DATA, getCurrentBDMonth, getCurrentBDSeason, type BDSeason } from "./marketData";
import { SEASONAL_PROFILES } from "./weatherAnalysis";

export interface CalcInput {
  soilType: SoilType;
  sensorData: SensorData;
  field: FieldMeasurement;
  cropName: string;
  growthStage?: "pre-planting" | "vegetative" | "flowering" | "fruiting";
  weatherRisk?: number; // 0-100 weather risk score
  marketPrice?: number; // current price per kg
}

export interface CalcResult {
  urea_kg: number;
  tsp_kg: number;
  mop_kg: number;
  organicCompost_kg: number;
  zinc_kg: number;
  dap_kg: number;
  gypsum_kg: number;
  borax_kg: number;
  totalNeed: { N: number; P: number; K: number };
  recommendations: FertilizerRecommendation[];
  schedule: ApplicationSchedule[];
  notes: string[];
  notesBn: string[];
  totalCostBDT: number;
  expectedYield: number;
  expectedRevenue: number;
  profitMargin: number;
  weatherAdjustment: string;
  soilAdjustment: string;
  seasonAdjustment: string;
}

// Fertilizer nutrient content (%)
const UREA_N = 0.46;
const TSP_P = 0.46;
const MOP_K = 0.60;
const DAP_N = 0.18;
const DAP_P = 0.46;
const GYPSUM_S = 0.18;
const BORAX_B = 0.11;

// Crop nutrient demand (kg/bigha for full season)
const CROP_DEMANDS: Record<string, { N: number; P: number; K: number; yield: number }> = {
  "Boro Rice":       { N: 120, P: 60,  K: 80,  yield: 800 },
  "Aman Rice":       { N: 100, P: 50,  K: 70,  yield: 650 },
  "Wheat":           { N: 140, P: 65,  K: 85,  yield: 350 },
  "Maize":           { N: 160, P: 75,  K: 95,  yield: 900 },
  "Potato":          { N: 180, P: 90,  K: 150, yield: 1500 },
  "Tomato":          { N: 150, P: 80,  K: 120, yield: 1200 },
  "Onion":           { N: 130, P: 60,  K: 90,  yield: 800 },
  "Garlic":          { N: 100, P: 50,  K: 80,  yield: 600 },
  "Mustard":         { N: 90,  P: 45,  K: 60,  yield: 300 },
  "Lentil":          { N: 60,  P: 40,  K: 50,  yield: 250 },
  "Jute":            { N: 110, P: 50,  K: 70,  yield: 250 },
  "Sugarcane":       { N: 200, P: 100, K: 180, yield: 6000 },
  "Eggplant":        { N: 140, P: 70,  K: 100, yield: 1800 },
  "Chili":           { N: 120, P: 60,  K: 90,  yield: 500 },
  "Cabbage":         { N: 150, P: 70,  K: 110, yield: 2000 },
  "Cauliflower":      { N: 140, P: 65,  K: 100, yield: 1500 },
  "Cucumber":        { N: 100, P: 50,  K: 80,  yield: 1000 },
  "Bean":            { N: 80,  P: 45,  K: 60,  yield: 400 },
  "Default":         { N: 120, P: 60,  K: 80,  yield: 500 },
};

// Fertilizer prices (BDT per kg)
const FERTILIZER_PRICES: Record<string, number> = {
  Urea: 22,
  DAP: 28,
  TSP: 25,
  MOP: 30,
  Compost: 0.5,
  Zinc: 45,
  Gypsum: 15,
  Borax: 120,
};

// Soil correction factors
const SOIL_CORRECTION: Record<SoilType, { N: number; P: number; K: number; desc: string; descBn: string }> = {
  Clay:    { N: 0.85, P: 1.10, K: 0.90, desc: "Clay soil has good nutrient retention", descBn: "কাদামাটিতে পুষ্টি ধারণ ক্ষমতা ভালো" },
  Sandy:   { N: 1.30, P: 1.20, K: 1.25, desc: "Sandy soil needs more nutrients (leaching)", descBn: "বালি মাটিতে বেশি সার দরকার (ধোয়া যায়)" },
  Loamy:   { N: 1.00, P: 1.00, K: 1.00, desc: "Loamy soil is ideal", descBn: "দোআঁশ মাটি আদর্শ" },
  Silty:   { N: 0.95, P: 1.05, K: 0.95, desc: "Silty soil has good fertility", descBn: "পলি মাটিতে উর্বরতা ভালো" },
  Peaty:   { N: 1.15, P: 1.30, K: 1.20, desc: "Peaty soil is acidic, needs lime", descBn: "পিট মাটি অম্লীয়, চুন দরকার" },
  Chalky:  { N: 1.20, P: 1.15, K: 1.10, desc: "Chalky soil is alkaline", descBn: "চক মাটি ক্ষারীয়" },
  Unknown: { N: 1.00, P: 1.00, K: 1.00, desc: "Using default recommendations", descBn: "ডিফল্ট সুপারিশ ব্যবহার করা হচ্ছে" },
};

export function calculateFertilizer(input: CalcInput): CalcResult {
  const { soilType, sensorData, field, cropName, weatherRisk = 30 } = input;
  const areaBigha = field.areaBigha;
  const areaAcres = field.areaAcres;

  // Get current season
  const currentMonth = getCurrentBDMonth();
  const currentSeason = getCurrentBDSeason();

  // Base demand for crop
  const cropData = CROP_DEMANDS[cropName] ?? CROP_DEMANDS.Default;
  const soilCorr = SOIL_CORRECTION[soilType];

  // ===== SENSOR-BASED ADJUSTMENTS =====
  
  // Nitrogen adjustment based on soil sensor
  let nFactor = 1.0;
  let nReason = "";
  if (sensorData.nitrogen < 20) {
    nFactor = 1.35;
    nReason = "Very low N in soil - boost dose";
  } else if (sensorData.nitrogen < 40) {
    nFactor = 1.15;
    nReason = "Low N detected - moderate increase";
  } else if (sensorData.nitrogen > 80) {
    nFactor = 0.7;
    nReason = "High N in soil - reduce dose";
  } else {
    nFactor = 1.0 + (60 - sensorData.nitrogen) / 200;
    nReason = "N levels optimal";
  }

  // Phosphorus adjustment
  let pFactor = 1.0;
  if (sensorData.phosphorus < 15) {
    pFactor = 1.3;
  } else if (sensorData.phosphorus > 50) {
    pFactor = 0.75;
  }

  // Potassium adjustment
  let kFactor = 1.0;
  if (sensorData.potassium < 100) {
    kFactor = 1.25;
  } else if (sensorData.potassium > 300) {
    kFactor = 0.8;
  }

  // pH-based adjustments
  let phFactor = 1.0;
  let phNote = "";
  if (sensorData.ph < 5.5) {
    phFactor = 1.25; // acidic soil reduces nutrient efficiency
    phNote = "Acidic soil - increased dose + apply lime";
  } else if (sensorData.ph < 6.0) {
    phFactor = 1.1;
    phNote = "Slightly acidic - moderate adjustment";
  } else if (sensorData.ph > 8.0) {
    phFactor = 1.2; // alkaline reduces micronutrient availability
    phNote = "Alkaline soil - increased micronutrients";
  } else if (sensorData.ph > 7.5) {
    phFactor = 1.1;
    phNote = "Slightly alkaline";
  } else {
    phNote = "pH optimal (6.0-7.5)";
  }

  // Temperature-based adjustment
  let tempFactor = 1.0;
  if (sensorData.temperature > 38) {
    tempFactor = 0.85; // High temp reduces nutrient uptake
  } else if (sensorData.temperature < 15) {
    tempFactor = 1.15; // Cold weather needs more nutrients
  }

  // Moisture-based adjustment
  let moistureFactor = 1.0;
  if (sensorData.soilMoisturePercent < 25) {
    moistureFactor = 1.1; // Dry soil - slightly higher dose
  } else if (sensorData.soilMoisturePercent > 80) {
    moistureFactor = 0.9; // Waterlogged - reduce to prevent leaching
  }

  // ===== WEATHER-BASED ADJUSTMENT =====
  let weatherFactor = 1.0;
  let weatherNote = "";
  if (weatherRisk > 60) {
    weatherFactor = 1.15;
    weatherNote = "High weather risk - boost plant health with extra nutrients";
  } else if (weatherRisk > 40) {
    weatherFactor = 1.05;
    weatherNote = "Moderate weather risk - slight increase";
  } else {
    weatherNote = "Good weather conditions";
  }

  // ===== SEASONAL ADJUSTMENT =====
  let seasonFactor = 1.0;
  let seasonNote = "";
  if (currentSeason === "Kharif-2" || currentSeason === "Kharif-1") {
    // Monsoon season - nutrients may leach
    seasonFactor = 1.1;
    seasonNote = "Monsoon season - increased dose due to leaching risk";
  } else if (currentSeason === "Rabi") {
    // Winter - slower growth
    seasonFactor = 0.95;
    seasonNote = "Rabi season - standard dose";
  }

  // ===== FINAL CALCULATIONS =====
  
  // Convert per bigha to per field
  const baseN = cropData.N * areaBigha;
  const baseP = cropData.P * areaBigha;
  const baseK = cropData.K * areaBigha;

  // Apply all factors
  const totalN = baseN * soilCorr.N * nFactor * phFactor * tempFactor * moistureFactor * weatherFactor * seasonFactor;
  const totalP = baseP * soilCorr.P * pFactor * phFactor * tempFactor * moistureFactor * weatherFactor * seasonFactor;
  const totalK = baseK * soilCorr.K * kFactor * phFactor * tempFactor * moistureFactor * weatherFactor * seasonFactor;

  // Calculate fertilizer quantities
  const urea_kg = Math.round((totalN * 0.65) / UREA_N);
  const dap_kg = Math.round((totalN * 0.35) / DAP_N);
  const totalFromDAP_P = dap_kg * DAP_P;
  const remainingP = Math.max(0, totalP - totalFromDAP_P);
  const tsp_kg = Math.round(remainingP / TSP_P);
  const mop_kg = Math.round(totalK / MOP_K);
  const organicCompost_kg = Math.round(areaBigha * 2000); // 2 tons per bigha
  const zinc_kg = Math.round(areaBigha * 5);
  const gypsum_kg = sensorData.ph > 7.5 ? Math.round(areaBigha * 25) : 0;
  const borax_kg = sensorData.ph < 6.0 ? Math.round(areaBigha * 1.5) : 0;

  // Get market data for profit calculation
  const marketCrop = CROP_MARKET_DATA.find(c => 
    c.name.toLowerCase().includes(cropName.toLowerCase()) || 
    c.nameBn === cropName
  );
  const currentPrice = marketCrop?.pricePerKg ?? 30;
  const expectedYieldPerBigha = (cropData.yield * areaBigha);
  const expectedRevenue = expectedYieldPerBigha * currentPrice;
  
  // Cost calculation
  const fertilizerCost = 
    urea_kg * FERTILIZER_PRICES.Urea +
    dap_kg * FERTILIZER_PRICES.DAP +
    tsp_kg * FERTILIZER_PRICES.TSP +
    mop_kg * FERTILIZER_PRICES.MOP +
    organicCompost_kg * FERTILIZER_PRICES.Compost +
    zinc_kg * FERTILIZER_PRICES.Zinc +
    gypsum_kg * FERTILIZER_PRICES.Gypsum +
    borax_kg * FERTILIZER_PRICES.Borax;
  
  const totalCostBDT = Math.round(fertilizerCost);
  const profitMargin = expectedRevenue > 0 ? ((expectedRevenue - totalCostBDT) / expectedRevenue) * 100 : 0;

  // Build recommendations
  const recommendations: FertilizerRecommendation[] = [
    { ...FERTILIZER_DATABASE[0], amount: urea_kg },
    { ...FERTILIZER_DATABASE[5], amount: dap_kg },
    { ...FERTILIZER_DATABASE[1], amount: tsp_kg },
    { ...FERTILIZER_DATABASE[2], amount: mop_kg },
    { ...FERTILIZER_DATABASE[3], amount: organicCompost_kg },
    { ...FERTILIZER_DATABASE[6], amount: zinc_kg },
  ];
  if (gypsum_kg > 0) recommendations.push({ ...FERTILIZER_DATABASE[4], amount: gypsum_kg });
  if (borax_kg > 0) recommendations.push({ ...FERTILIZER_DATABASE[7] ?? FERTILIZER_DATABASE[0], amount: borax_kg, name: "Borax", nameBn: "বোরাক্স", type: "inorganic", unit: "kg", frequency: "One time", method: "Soil application", nutrientContent: "11% B", price: FERTILIZER_PRICES.Borax });

  const filteredRecs = recommendations.filter(r => r.amount > 0);

  // ===== APPLICATION SCHEDULE =====
  const schedule: ApplicationSchedule[] = [];
  
  // Pre-planting (Week 0)
  schedule.push({
    week: 0,
    fertilizer: "Basal Dose - Compost + DAP + MOP + Zinc + Gypsum",
    amount: organicCompost_kg + dap_kg + Math.round(mop_kg * 0.5) + zinc_kg + gypsum_kg + borax_kg,
    method: "Broadcast and incorporate into soil",
    notes: "Apply 7-10 days before sowing/transplanting. Plough well to mix.",
  });

  // First top dressing (Week 2-3)
  const urea1 = Math.round(urea_kg * 0.35);
  if (urea1 > 0) {
    schedule.push({
      week: 3,
      fertilizer: `Urea (1st dose): ${urea1} kg`,
      amount: urea1,
      method: "Top dressing near plant base",
      notes: "Apply when plants are 15-20 cm tall. Ensure soil moisture.",
    });
  }

  // Second top dressing (Week 5-6)
  const urea2 = Math.round(urea_kg * 0.35);
  const mop2 = Math.round(mop_kg * 0.3);
  if (urea2 > 0 || mop2 > 0) {
    schedule.push({
      week: 6,
      fertilizer: `Urea + MOP: ${urea2 + mop2} kg`,
      amount: urea2 + mop2,
      method: "Side dressing",
      notes: "Apply at flowering/panicle initiation stage. Avoid direct contact with plants.",
    });
  }

  // Final top dressing (Week 8-10)
  const urea3 = Math.round(urea_kg * 0.3);
  if (urea3 > 0) {
    schedule.push({
      week: 9,
      fertilizer: `Urea (Final): ${urea3} kg`,
      amount: urea3,
      method: "Foliar spray + soil application",
      notes: "Apply at grain filling/fruiting stage for better yield.",
    });
  }

  // ===== NOTES =====
  const notes = [
    `📊 Field Area: ${areaBigha.toFixed(2)} bigha (${areaAcres.toFixed(2)} acres)`,
    `🌍 Soil Type: ${soilType} - ${soilCorr.desc}`,
    `🧪 Sensor Data: N=${sensorData.nitrogen.toFixed(0)}ppm, P=${sensorData.phosphorus.toFixed(0)}ppm, K=${sensorData.potassium.toFixed(0)}ppm, pH=${sensorData.ph.toFixed(1)}`,
    `🌡️ Temperature: ${sensorData.temperature.toFixed(1)}°C → ${tempFactor > 1 ? 'Increased dose' : tempFactor < 1 ? 'Reduced dose' : 'Normal'}`,
    `💧 Soil Moisture: ${sensorData.soilMoisturePercent.toFixed(0)}% → ${moistureFactor > 1 ? 'Boosted' : 'Reduced'}`,
    `📅 Season: ${currentSeason} (${currentMonth}) → ${seasonNote}`,
    `⛈️ Weather Risk: ${weatherRisk}% → ${weatherNote}`,
    `💰 Expected Revenue: ৳${expectedRevenue.toLocaleString()}`,
    `📈 Profit Margin: ${profitMargin.toFixed(1)}%`,
  ];

  const notesBn = [
    `📊 মাঠের আয়তন: ${areaBigha.toFixed(2)} বিঘা (${areaAcres.toFixed(2)} একর)`,
    `🌍 মাটির ধরন: ${soilType} - ${soilCorr.descBn}`,
    `🧪 সেন্সর ডেটা: N=${sensorData.nitrogen.toFixed(0)}পিপিএম, P=${sensorData.phosphorus.toFixed(0)}পিপিএম, K=${sensorData.potassium.toFixed(0)}পিপিএম, পিএইচ=${sensorData.ph.toFixed(1)}`,
    `🌡️ তাপমাত্রা: ${sensorData.temperature.toFixed(1)}°সে → ${tempFactor > 1 ? 'মাত্রা বাড়ানো' : tempFactor < 1 ? 'মাত্রা কমানো' : 'স্বাভাবিক'}`,
    `💧 মাটির আর্দ্রতা: ${sensorData.soilMoisturePercent.toFixed(0)}% → ${moistureFactor > 1 ? 'বাড়ানো' : 'কমানো'}`,
    `� মৌসুম: ${currentSeason} (${currentMonth}) → ${seasonNote}`,
    `⛈️ আবহাওয়া ঝুঁকি: ${weatherRisk}% → ${weatherNote}`,
    `💰 প্রত্যাশিত আয়: ৳${expectedRevenue.toLocaleString()}`,
    `📈 মুনাফার হার: ${profitMargin.toFixed(1)}%`,
  ];

  return {
    urea_kg,
    dap_kg,
    tsp_kg,
    mop_kg,
    organicCompost_kg,
    zinc_kg,
    gypsum_kg,
    borax_kg,
    totalNeed: { N: totalN, P: totalP, K: totalK },
    recommendations: filteredRecs,
    schedule,
    notes,
    notesBn,
    totalCostBDT,
    expectedYield: expectedYieldPerBigha,
    expectedRevenue,
    profitMargin,
    weatherAdjustment: weatherNote,
    soilAdjustment: soilCorr.desc,
    seasonAdjustment: seasonNote,
  };
}

// Convert area units
export function convertFieldArea(value: number, unit: string): { acres: number; m2: number; bigha: number } {
  let m2 = 0;
  switch (unit) {
    case "meters": m2 = value; break;
    case "feet":   m2 = value * 0.0929; break;
    case "acres":  m2 = value * 4046.86; break;
    case "bigha":  m2 = value * 1337.8; break;
    case "katha":  m2 = value * 66.89; break;
    default:       m2 = value;
  }
  return { m2, acres: m2 / 4046.86, bigha: m2 / 1337.8 };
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
