// ============================
// AgriAI - Historical Weather Data Service
// Provides simulated historical weather data for analysis
// ============================

import { WEATHER_STATIONS, type WeatherStation } from "./weatherStations";

export interface HistoricalWeatherData {
  date: string;
  tempMax: number;
  tempMin: number;
  humidity: number;
  rainfall: number;
  windSpeed: number;
}

export interface MonthlyWeatherStats {
  month: number;
  avgTempMax: number;
  avgTempMin: number;
  avgHumidity: number;
  totalRainfall: number;
  rainyDays: number;
  avgWindSpeed: number;
}

export interface SeasonalWeatherProfile {
  season: string;
  seasonBn: string;
  months: number[];
  avgTempMax: number;
  avgTempMin: number;
  avgHumidity: number;
  totalRainfall: number;
  riskFactors: { type: string; description: string; descriptionBn: string }[];
}

export interface WeatherRiskAssessment {
  crop: string;
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  temperatureRisk: number; // 0-100
  humidityRisk: number;
  rainfallRisk: number;
  windRisk: number;
  overallScore: number;
  recommendations: string[];
  recommendationsBn: string[];
}

// Bangladesh seasonal weather profiles
export const SEASONAL_PROFILES: SeasonalWeatherProfile[] = [
  {
    season: "Winter (Rabi)",
    seasonBn: "শীত (রবি)",
    months: [11, 12, 1, 2, 3],
    avgTempMax: 25,
    avgTempMin: 12,
    avgHumidity: 65,
    totalRainfall: 50,
    riskFactors: [
      { type: "Drought", description: "Low rainfall risk", descriptionBn: "বৃষ্টির ঝুঁকি কম" },
      { type: "Frost", description: "Frost risk in northern districts", descriptionBn: "উত্তর জেলায় পানি জমার ঝুঁকি" },
    ],
  },
  {
    season: "Pre-Monsoon",
    seasonBn: "প্রি-মৌসুম",
    months: [4, 5],
    avgTempMax: 33,
    avgTempMin: 24,
    avgHumidity: 70,
    totalRainfall: 200,
    riskFactors: [
      { type: "Heat Wave", description: "High temperature stress", descriptionBn: "উচ্চ তাপমাত্রার চাপ" },
      { type: "Storm", description: "Nor'wester (Kal Baishakhi) risk", descriptionBn: "ঝড়ের ঝুঁকি" },
    ],
  },
  {
    season: "Monsoon (Kharif)",
    seasonBn: "বর্ষা (খারিফ)",
    months: [6, 7, 8, 9],
    avgTempMax: 31,
    avgTempMin: 25,
    avgHumidity: 85,
    totalRainfall: 1500,
    riskFactors: [
      { type: "Flood", description: "Flash flood risk in low-lying areas", descriptionBn: "নিচু জমিতে বন্যার ঝুঁকি" },
      { type: "Excess Rain", description: "Waterlogging risk", descriptionBn: "জলাবদ্ধতার ঝুঁকি" },
      { type: "Disease", description: "High humidity disease risk", descriptionBn: "উচ্চ আর্দ্রতায় রোগের ঝুঁকি" },
    ],
  },
  {
    season: "Post-Monsoon",
    seasonBn: "পোস্ট-মৌসুম",
    months: [10],
    avgTempMax: 30,
    avgTempMin: 23,
    avgHumidity: 78,
    totalRainfall: 150,
    riskFactors: [
      { type: "Cyclone", description: "Coastal cyclone risk", descriptionBn: "উপকূলীয় ঘূর্ণিঝড়ের ঝুঁকি" },
    ],
  },
];

// Generate realistic historical weather data for a station
export function generateHistoricalWeather(
  station: WeatherStation,
  years: number = 2
): HistoricalWeatherData[] {
  const data: HistoricalWeatherData[] = [];
  const now = new Date();
  const startDate = new Date(now.getFullYear() - years, now.getMonth(), 1);

  // Base climate parameters based on station location
  const latFactor = station.lat;
  const seasonalVariation = (month: number) => {
    // Bangladesh has: hot summer (Apr-May), monsoon (Jun-Sep), cool winter (Nov-Feb)
    if (month >= 4 && month <= 5) return 1.3; // Hot
    if (month >= 6 && month <= 9) return 1.1; // Monsoon warm
    if (month >= 11 || month <= 2) return 0.7; // Winter cool
    return 1.0; // Moderate
  };

  let currentDate = new Date(startDate);
  while (currentDate <= now) {
    const month = currentDate.getMonth() + 1;
    const variation = seasonalVariation(month);
    
    // Base temperatures for Bangladesh (adjusted by latitude)
    const baseMax = 28 + (30 - latFactor) * 0.3;
    const baseMin = 20 + (25 - latFactor) * 0.3;
    
    // Add daily variation
    const dayOfYear = Math.floor((currentDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
    const dailyVariation = Math.sin(dayOfYear * 0.017) * 5;
    
    const tempMax = baseMax * variation + dailyVariation + (Math.random() - 0.5) * 4;
    const tempMin = baseMin * variation + dailyVariation * 0.5 + (Math.random() - 0.5) * 3;
    
    // Humidity higher in monsoon
    let humidity = 65 + Math.random() * 20;
    if (month >= 6 && month <= 9) humidity += 15;
    if (month >= 11 || month <= 2) humidity -= 10;
    humidity = Math.max(30, Math.min(95, humidity));
    
    // Rainfall - very high in monsoon
    let rainfall = Math.random() * 5;
    if (month >= 6 && month <= 9) {
      rainfall = Math.random() * 50 + 10; // Heavy monsoon rain
    } else if (month === 4 || month === 5) {
      rainfall = Math.random() * 20 + 2; // Pre-monsoon showers
    } else if (month === 10) {
      rainfall = Math.random() * 15 + 1; // Post-monsoon
    }
    
    // Wind
    const windSpeed = 5 + Math.random() * 15;
    
    data.push({
      date: currentDate.toISOString().split("T")[0],
      tempMax: Math.round(tempMax * 10) / 10,
      tempMin: Math.round(tempMin * 10) / 10,
      humidity: Math.round(humidity),
      rainfall: Math.round(rainfall * 10) / 10,
      windSpeed: Math.round(windSpeed),
    });
    
    currentDate.setDate(currentDate.getDate() + 1);
  }
  
  return data;
}

// Calculate monthly statistics from historical data
export function calculateMonthlyStats(data: HistoricalWeatherData[]): MonthlyWeatherStats[] {
  const monthlyData: Record<number, HistoricalWeatherData[]> = {};
  
  data.forEach(d => {
    const month = parseInt(d.date.split("-")[1]);
    if (!monthlyData[month]) monthlyData[month] = [];
    monthlyData[month].push(d);
  });
  
  const stats: MonthlyWeatherStats[] = [];
  
  for (const [month, records] of Object.entries(monthlyData)) {
    const m = parseInt(month);
    const rainDays = records.filter(r => r.rainfall > 1).length;
    
    stats.push({
      month: m,
      avgTempMax: records.reduce((a, r) => a + r.tempMax, 0) / records.length,
      avgTempMin: records.reduce((a, r) => a + r.tempMin, 0) / records.length,
      avgHumidity: records.reduce((a, r) => a + r.humidity, 0) / records.length,
      totalRainfall: records.reduce((a, r) => a + r.rainfall, 0),
      rainyDays: rainDays,
      avgWindSpeed: records.reduce((a, r) => a + r.windSpeed, 0) / records.length,
    });
  }
  
  return stats.sort((a, b) => a.month - b.month);
}

// Get weather risk assessment for a specific crop
export function assessWeatherRiskForCrop(
  crop: string,
  stats: MonthlyWeatherStats[],
  plantingMonth: number
): WeatherRiskAssessment {
  // Find stats for planting month and following 3 months (critical growth period)
  const growthMonths = [];
  for (let i = 0; i < 4; i++) {
    const m = ((plantingMonth - 1 + i) % 12) + 1;
    const found = stats.find(s => s.month === m);
    if (found) growthMonths.push(found);
  }
  
  if (growthMonths.length === 0) {
    return {
      crop,
      riskLevel: "Medium",
      temperatureRisk: 50,
      humidityRisk: 50,
      rainfallRisk: 50,
      windRisk: 50,
      overallScore: 50,
      recommendations: ["Insufficient data for analysis"],
      recommendationsBn: ["বিশ্লেষণের জন্য পর্যাপ্ত তথ্য নেই"],
    };
  }
  
  const avgTempMax = growthMonths.reduce((a, m) => a + m.avgTempMax, 0) / growthMonths.length;
  const avgHumidity = growthMonths.reduce((a, m) => a + m.avgHumidity, 0) / growthMonths.length;
  const totalRainfall = growthMonths.reduce((a, m) => a + m.totalRainfall, 0);
  const avgWindSpeed = growthMonths.reduce((a, m) => a + m.avgWindSpeed, 0) / growthMonths.length;
  
  // Calculate risks based on crop requirements
  let tempRisk = 0;
  let humidityRisk = 0;
  let rainfallRisk = 0;
  let windRisk = 0;
  const recommendations: string[] = [];
  const recommendationsBn: string[] = [];
  
  // Temperature risk
  if (crop.toLowerCase().includes("rice")) {
    if (avgTempMax > 35) { tempRisk = 70; recommendations.push("High temperature risk - use heat tolerant variety"); recommendationsBn.push("উচ্চ তাপমাত্রার ঝুঁকি - তাপ সহনশীল জাত ব্যবহার করুন"); }
    else if (avgTempMax > 32) { tempRisk = 40; recommendations.push("Moderate temperature - monitor closely"); recommendationsBn.push("মাঝারি তাপমাত্রা - পর্যবেক্ষণ করুন"); }
    else { tempRisk = 10; recommendations.push("Temperature is optimal"); recommendationsBn.push("তাপমাত্রা সর্বোত্তম"); }
  } else if (crop.toLowerCase().includes("wheat")) {
    if (avgTempMax > 30) { tempRisk = 80; recommendations.push("Wheat is heat sensitive - high risk"); recommendationsBn.push("গম তাপ সংবেদনশীল - বেশি ঝুঁকি"); }
    else if (avgTempMax > 25) { tempRisk = 30; recommendations.push("Temperature acceptable for wheat"); recommendationsBn.push("গমের জন্য তাপমাত্রা গ্রহণযোগ্য"); }
    else { tempRisk = 10; recommendations.push("Ideal wheat temperature"); recommendationsBn.push("গমের জন্য আদর্শ তাপমাত্রা"); }
  } else {
    // Vegetables - generally tolerant
    if (avgTempMax > 38) { tempRisk = 60; recommendations.push("High heat - provide shade"); recommendationsBn.push("উচ্চ তাপ - ছায়া দিন"); }
    else { tempRisk = 20; }
  }
  
  // Humidity risk
  if (avgHumidity > 85) {
    humidityRisk = 80;
    recommendations.push("High humidity - disease risk, ensure ventilation");
    recommendationsBn.push("উচ্চ আর্দ্রতা - রোগের ঝুঁকি, বায়ু চলাচল নিশ্চিত করুন");
  } else if (avgHumidity > 75) {
    humidityRisk = 40;
  } else if (avgHumidity < 50) {
    humidityRisk = 50;
    recommendations.push("Low humidity - increase irrigation");
    recommendationsBn.push("কম আর্দ্রতা - সেচ বাড়ান");
  }
  
  // Rainfall risk
  if (crop.toLowerCase().includes("rice")) {
    if (totalRainfall < 200) { rainfallRisk = 60; recommendations.push("Insufficient rainfall for paddy - need irrigation"); recommendationsBn.push("ধানের জন্য পর্যাপ্ত বৃষ্টি নেই - সেচ দরকার"); }
    else if (totalRainfall > 800) { rainfallRisk = 70; recommendations.push("Excess rainfall - ensure drainage"); recommendationsBn.push("বেশি বৃষ্টি - নিষ্কাশন নিশ্চিত করুন"); }
    else { rainfallRisk = 10; }
  } else {
    if (totalRainfall < 100) { rainfallRisk = 50; recommendations.push("Low rainfall - irrigation needed"); recommendationsBn.push("কম বৃষ্টি - সেচ দরকার"); }
  }
  
  // Wind risk
  if (avgWindSpeed > 20) {
    windRisk = 60;
    recommendations.push("High wind - provide windbreak");
    recommendationsBn.push("উচ্চ বাতাস - বাতাস প্রতিরোধক দিন");
  }
  
  const overallScore = Math.round((tempRisk + humidityRisk + rainfallRisk + windRisk) / 4);
  const riskLevel: "Low" | "Medium" | "High" | "Critical" =
    overallScore >= 70 ? "Critical" :
    overallScore >= 50 ? "High" :
    overallScore >= 30 ? "Medium" : "Low";
  
  return {
    crop,
    riskLevel,
    temperatureRisk: tempRisk,
    humidityRisk,
    rainfallRisk,
    windRisk,
    overallScore,
    recommendations,
    recommendationsBn,
  };
}

// Get recommended crops based on historical weather
export function getWeatherBasedRecommendations(
  stats: MonthlyWeatherStats[],
  targetMonth: number
): { crop: string; suitability: number; reason: string; reasonBn: string }[] {
  const recommendations: { crop: string; suitability: number; reason: string; reasonBn: string }[] = [];
  
  // Find target month's stats
  const monthStats = stats.find(s => s.month === targetMonth) || stats[0];
  if (!monthStats) return recommendations;
  
  const crops = [
    { name: "Boro Rice", tempRange: [20, 35], humidityRange: [60, 90], rainfallMin: 0, season: "Rabi" },
    { name: "Aman Rice", tempRange: [20, 35], humidityRange: [70, 95], rainfallMin: 300, season: "Kharif" },
    { name: "Wheat", tempRange: [15, 30], humidityRange: [40, 70], rainfallMin: 0, season: "Rabi" },
    { name: "Maize", tempRange: [20, 35], humidityRange: [50, 80], rainfallMin: 50, season: "Kharif" },
    { name: "Mustard", tempRange: [15, 28], humidityRange: [40, 70], rainfallMin: 0, season: "Rabi" },
    { name: "Potato", tempRange: [15, 25], humidityRange: [60, 85], rainfallMin: 20, season: "Rabi" },
    { name: "Tomato", tempRange: [20, 30], humidityRange: [50, 75], rainfallMin: 30, season: "Year-round" },
    { name: "Onion", tempRange: [15, 30], humidityRange: [50, 70], rainfallMin: 10, season: "Rabi" },
    { name: "Lentil", tempRange: [15, 28], humidityRange: [50, 75], rainfallMin: 0, season: "Rabi" },
    { name: "Jute", tempRange: [24, 35], humidityRange: [70, 90], rainfallMin: 150, season: "Kharif" },
  ];
  
  crops.forEach(crop => {
    let score = 70; // Base score
    
    // Temperature check
    const avgTemp = monthStats.avgTempMax;
    if (avgTemp >= crop.tempRange[0] && avgTemp <= crop.tempRange[1]) {
      score += 20;
    } else if (avgTemp < crop.tempRange[0] - 5 || avgTemp > crop.tempRange[1] + 5) {
      score -= 30;
    } else {
      score -= 10;
    }
    
    // Humidity check
    if (monthStats.avgHumidity >= crop.humidityRange[0] && monthStats.avgHumidity <= crop.humidityRange[1]) {
      score += 10;
    }
    
    // Rainfall check
    if (crop.season === "Kharif" && monthStats.totalRainfall < crop.rainfallMin) {
      score -= 20;
    } else if (crop.season === "Rabi" && monthStats.totalRainfall > crop.rainfallMin + 100) {
      score -= 15;
    }
    
    score = Math.max(0, Math.min(100, score));
    
    let reason = "";
    let reasonBn = "";
    
    if (score >= 80) {
      reason = "Excellent weather conditions for this crop";
      reasonBn = "এই ফসলের জন্য আবহাওয়া অত্যন্ত উপযুক্ত";
    } else if (score >= 60) {
      reason = "Good conditions with minor risks";
      reasonBn = "ভালো পরিস্থিতি তবে সামান্য ঝুঁকি আছে";
    } else if (score >= 40) {
      reason = "Moderate conditions - careful management needed";
      reasonBn = "মাঝারি পরিস্থিতি - সতর্ক ব্যবস্থাপনা দরকার";
    } else {
      reason = "Not recommended due to weather conditions";
      reasonBn = "আবহাওয়ার কারণে সুপারিশ করা হয় না";
    }
    
    recommendations.push({
      crop: crop.name,
      suitability: score,
      reason,
      reasonBn,
    });
  });
  
  return recommendations.sort((a, b) => b.suitability - a.suitability);
}

// Generate climate summary for a station
export function generateClimateSummary(data: HistoricalWeatherData[]): {
  avgAnnualTemp: number;
  totalAnnualRainfall: number;
  monsoonMonths: number[];
  dryMonths: number[];
  extremeEvents: { type: string; count: number }[];
} {
  const stats = calculateMonthlyStats(data);
  
  const avgAnnualTemp = stats.reduce((a, s) => a + s.avgTempMax, 0) / 12;
  const totalAnnualRainfall = stats.reduce((a, s) => a + s.totalRainfall, 0);
  
  const monsoonMonths = stats.filter(s => s.totalRainfall > 150).map(s => s.month);
  const dryMonths = stats.filter(s => s.totalRainfall < 30).map(s => s.month);
  
  const extremeEvents: { type: string; count: number }[] = [
    { type: "Heat waves (>38°C)", count: data.filter(d => d.tempMax > 38).length },
    { type: "Heavy rain (>50mm/day)", count: data.filter(d => d.rainfall > 50).length },
    { type: "Very humid days (>90%)", count: data.filter(d => d.humidity > 90).length },
  ];
  
  return {
    avgAnnualTemp: Math.round(avgAnnualTemp * 10) / 10,
    totalAnnualRainfall: Math.round(totalAnnualRainfall),
    monsoonMonths,
    dryMonths,
    extremeEvents,
  };
}
