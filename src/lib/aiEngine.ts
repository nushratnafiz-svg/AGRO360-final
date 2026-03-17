// ============================
// AgriAI - Enhanced AI Advisory Engine
// Rule-based + heuristic AI with comprehensive Bangladesh agriculture knowledge
// ============================

import type { SensorData, SoilType, PlantAdvice, DiseaseDetection, Disease, AffectedZone } from "@/types";
import { PLANT_DATABASE, DISEASE_DATABASE, SOIL_PROFILES } from "./soilKnowledge";
import type { Language } from "@/types";
import { EXTENDED_DISEASES, getIrrigationAdvice, getSoilImprovementAdvice, suggestRotation, GOVT_SCHEMES, IRRIGATION_RECIPES, getSeasonalPests, SEASONAL_ALERTS, getPestAlertsForCrop } from "./extendedKnowledge";
import { marketData, getCropCalendar, getMarketTrend, SEASONAL_CROPS } from "./marketData";

// ---- Plant Recommendation Engine ----
export function generatePlantAdvice(
  soilType: SoilType,
  sensorData: SensorData,
  lang: Language = "en"
): PlantAdvice {
  const profile = SOIL_PROFILES[soilType];
  
  // Score each plant
  const scored = PLANT_DATABASE.map((plant) => {
    let score = plant.suitability;
    
    // Temperature adjustments
    if (sensorData.temperature > 35) score -= 10;
    else if (sensorData.temperature < 10) score -= 20;
    
    // Soil moisture
    if (sensorData.soilMoisturePercent < 20) score -= 15;
    else if (sensorData.soilMoisturePercent > 80) score -= 10;
    
    // pH adjustments
    const [phMin, phMax] = profile.phRange;
    if (sensorData.ph < phMin - 0.5 || sensorData.ph > phMax + 0.5) score -= 20;
    
    // Boost plants that match soil type defaults
    if (profile.defaultPlants.some(p => p.toLowerCase() === plant.name.toLowerCase())) {
      score += 15;
    }
    
    return { ...plant, suitability: Math.min(100, Math.max(0, score)) };
  });
  
  const top = scored.sort((a, b) => b.suitability - a.suitability).slice(0, 6);
  
  const tips_en = [
    `Current soil ${soilType} suits ${top[0]?.name} best (${top[0]?.suitability}% match)`,
    `Maintain soil pH between ${profile.phRange[0]} - ${profile.phRange[1]}`,
    sensorData.soilMoisturePercent < 30 ? "Irrigate before sowing - soil is dry" : "Soil moisture is adequate",
    sensorData.temperature > 35 ? "High temperature - consider shade nets for seedlings" : "Temperature is suitable for planting",
    `Current nitrogen level: ${sensorData.nitrogen.toFixed(1)} ppm - ${sensorData.nitrogen < 20 ? 'Supplement with nitrogen fertilizer' : 'Adequate'}`,
  ];

  const tips_bn = [
    `বর্তমান ${soilType} মাটি ${top[0]?.nameBn ?? top[0]?.name} এর জন্য সবচেয়ে উপযুক্ত (${top[0]?.suitability}% মিল)`,
    `মাটির পিএইচ ${profile.phRange[0]} - ${profile.phRange[1]} এর মধ্যে রাখুন`,
    sensorData.soilMoisturePercent < 30 ? "বপনের আগে সেচ দিন - মাটি শুষ্ক" : "মাটির আর্দ্রতা পর্যাপ্ত",
    sensorData.temperature > 35 ? "উচ্চ তাপমাত্রা - চারার জন্য ছায়াজাল বিবেচনা করুন" : "তাপমাত্রা রোপণের জন্য উপযুক্ত",
    `বর্তমান নাইট্রোজেন স্তর: ${sensorData.nitrogen.toFixed(1)} পিপিএম - ${sensorData.nitrogen < 20 ? 'নাইট্রোজেন সার দিয়ে পরিপূরক করুন' : 'পর্যাপ্ত'}`,
  ];

  return {
    recommendedPlants: top,
    seasonalAdvice: lang === "bn" 
      ? `বর্তমান তাপমাত্রা (${sensorData.temperature.toFixed(1)}°সে) এবং আর্দ্রতা (${sensorData.humidity.toFixed(0)}%) অনুযায়ী ${top[0]?.season ?? 'বর্ষাকালীন'} ফসলের পরামর্শ দেওয়া হচ্ছে।`
      : `Based on current temp (${sensorData.temperature.toFixed(1)}°C) and humidity (${sensorData.humidity.toFixed(0)}%), ${top[0]?.season ?? 'seasonal'} crops are recommended.`,
    soilPreparation: lang === "bn" ? profile.characteristicsBn : profile.characteristics,
    wateringSchedule: sensorData.soilMoisturePercent < 30
      ? (lang === "bn" ? "প্রতিদিন সেচ দিন - মাটি শুষ্ক" : "Daily irrigation needed - soil is dry")
      : sensorData.soilMoisturePercent > 70
      ? (lang === "bn" ? "সেচ কমান - মাটি ভেজা" : "Reduce irrigation - soil is wet")
      : (lang === "bn" ? "প্রতি ২-৩ দিনে সেচ দিন" : "Irrigate every 2-3 days"),
    generalTips: lang === "bn" ? tips_bn : tips_en,
  };
}

// ---- Disease Risk Assessment from Sensors ----
export function assessDiseaseRisk(sensorData: SensorData): {
  riskLevel: "Low" | "Medium" | "High" | "Critical";
  riskFactors: string[];
  recommendations: string[];
} {
  const risks: string[] = [];
  let riskScore = 0;
  
  if (sensorData.humidity > 85) { risks.push("Very high humidity (>85%) - fungal disease risk"); riskScore += 30; }
  else if (sensorData.humidity > 70) { risks.push("High humidity (>70%) - moderate disease risk"); riskScore += 15; }
  
  if (sensorData.temperature > 30 && sensorData.humidity > 70) { risks.push("Hot & humid conditions favor blast/blight diseases"); riskScore += 20; }
  if (sensorData.temperature < 15) { risks.push("Cool weather may slow plant growth"); riskScore += 5; }
  
  if (sensorData.soilMoisturePercent > 85) { risks.push("Waterlogged soil - root rot risk"); riskScore += 25; }
  if (sensorData.ph < 5.0) { risks.push("Very acidic soil - nutrient deficiency risk"); riskScore += 20; }
  if (sensorData.ph > 8.5) { risks.push("Very alkaline soil - iron/manganese deficiency risk"); riskScore += 15; }
  
  const level: "Low" | "Medium" | "High" | "Critical" =
    riskScore >= 60 ? "Critical" : riskScore >= 40 ? "High" : riskScore >= 20 ? "Medium" : "Low";
  
  return {
    riskLevel: level,
    riskFactors: risks,
    recommendations: risks.length === 0
      ? ["Conditions are favorable. Monitor regularly."]
      : ["Inspect plants daily", "Ensure good air circulation", "Avoid excess irrigation", "Apply preventive fungicide if humidity stays high"],
  };
}

// ---- AI Chat Response Generator ----
export function generateAIResponse(
  message: string,
  context: {
    soilType?: SoilType;
    sensorData?: SensorData;
    language?: Language;
    systemMode?: string;
    weather?: { description: string; temperature?: number; humidity?: number };
    activeCropName?: string;
    offlineData?: {
      hasSensorHistory: boolean;
      hasWeatherHistory: boolean;
      hasDiseaseHistory: boolean;
      lastSync?: string;
    };
  }
): string {
  const { soilType, sensorData, language = "en", systemMode, weather, activeCropName, offlineData } = context;
  const msg = message.toLowerCase();
  const isBn = language === "bn";

  // Check if user is asking about overall status
  if (msg.includes("status") || msg.includes("অবস্থা") || msg.includes("কেমন") || msg.includes("how is")) {
    const parts: string[] = [];
    
    if (sensorData) {
      const tempStatus = sensorData.temperature > 35 ? (isBn ? "অনেক গরম" : "very hot") : 
                        sensorData.temperature < 15 ? (isBn ? "ঠান্ডা" : "cold") : 
                        (isBn ? "স্বাভাবিক" : "normal");
      const moistureStatus = sensorData.soilMoisturePercent < 30 ? (isBn ? "শুষ্ক - সেচ দরকার" : "dry - needs irrigation") :
                            sensorData.soilMoisturePercent > 80 ? (isBn ? "ভেজা" : "wet") :
                            (isBn ? "ভালো" : "good");
      
      parts.push(isBn 
        ? `🌡️ তাপমাত্রা: ${sensorData.temperature.toFixed(1)}°সে (${tempStatus})`
        : `🌡️ Temperature: ${sensorData.temperature.toFixed(1)}°C (${tempStatus})`);
      
      parts.push(isBn
        ? `💧 মাটির আর্দ্রতা: ${sensorData.soilMoisturePercent.toFixed(0)}% (${moistureStatus})`
        : `💧 Soil Moisture: ${sensorData.soilMoisturePercent.toFixed(0)}% (${moistureStatus})`);
      
      if (sensorData.nitrogen < 20) {
        parts.push(isBn ? "⚠️ নাইট্রোজেন কম - সার দিন" : "⚠️ Nitrogen low - apply fertilizer");
      }
      if (sensorData.ph < 5.5 || sensorData.ph > 7.5) {
        parts.push(isBn ? "⚠️ পিএইচ সমস্যা" : "⚠️ pH issue");
      }
    }
    
    if (soilType && soilType !== "Unknown") {
      parts.push(isBn ? `🌍 মাটি: ${soilType}` : `🌍 Soil: ${soilType}`);
    }
    
    if (weather) {
      parts.push(isBn 
        ? `🌤️ আবহাওয়া: ${weather.description}`
        : `🌤️ Weather: ${weather.description}`);
    }
    
    return parts.join("\n\n");
  }

  // Soil type questions
  if (msg.includes("soil") || msg.includes("মাটি")) {
    if (soilType && soilType !== "Unknown") {
      const profile = SOIL_PROFILES[soilType];
      return isBn
        ? `আপনার মাটির ধরন **${soilType}**। ${profile.descriptionBn}। বৈশিষ্ট্য: ${profile.characteristicsBn.join(', ')}।`
        : `Your soil type is **${soilType}**. ${profile.description}. Characteristics: ${profile.characteristics.join(', ')}.`;
    }
    return isBn
      ? "মাটির ধরন এখনো বিশ্লেষণ করা হয়নি। ক্যামেরা দিয়ে মাটির ছবি তুলুন বা সয়েল ডিটেকশন মডেল চালান।"
      : "Soil type has not been analyzed yet. Take a photo with the camera or run the Soil Detection Model.";
  }

  // Fertilizer questions
  if (msg.includes("fertil") || msg.includes("সার")) {
    if (sensorData && soilType) {
      return isBn
        ? `আপনার ${soilType} মাটি এবং বর্তমান সেন্সর ডেটার উপর ভিত্তি করে: নাইট্রোজেন ${sensorData.nitrogen.toFixed(1)} পিপিএম (${sensorData.nitrogen < 20 ? 'কম - ইউরিয়া দিন' : 'পর্যাপ্ত'}), ফসফরাস ${sensorData.phosphorus.toFixed(1)} পিপিএম। সার ক্যালকুলেটর ট্যাব ব্যবহার করুন সঠিক পরিমাণের জন্য।`
        : `Based on your ${soilType} soil and current sensor data: N=${sensorData.nitrogen.toFixed(1)} ppm (${sensorData.nitrogen < 20 ? 'Low - apply Urea' : 'OK'}), P=${sensorData.phosphorus.toFixed(1)} ppm. Use the Fertilizer Calculator tab for exact amounts.`;
    }
    return isBn
      ? "সার ক্যালকুলেটর ব্যবহার করতে মাঠের পরিমাপ এবং ফসলের নাম দিন। সিস্টেম স্বয়ংক্রিয়ভাবে সেন্সর ডেটা ব্যবহার করবে।"
      : "To use the fertilizer calculator, provide field measurements and crop name. The system will automatically use sensor data.";
  }

  // Disease questions
  if (msg.includes("disease") || msg.includes("pest") || msg.includes("রোগ") || msg.includes("পোকা")) {
    if (sensorData) {
      const risk = assessDiseaseRisk(sensorData);
      return isBn
        ? `বর্তমান পরিবেশ বিশ্লেষণে রোগের ঝুঁকি **${risk.riskLevel}**। ${risk.riskFactors.join(' | ')}। পরামর্শ: ${risk.recommendations[0]}`
        : `Current environmental disease risk is **${risk.riskLevel}**. ${risk.riskFactors.join(' | ')}. Advice: ${risk.recommendations[0]}`;
    }
    return isBn
      ? "রোগ শনাক্ত করতে ক্যামেরা চালু করুন এবং রিয়েল-টাইম রোগ শনাক্তকরণ মোড সক্রিয় করুন।"
      : "To detect diseases, start the camera and activate real-time disease detection mode.";
  }

  // Temperature questions
  if (msg.includes("temperature") || msg.includes("heat") || msg.includes("তাপ")) {
    if (sensorData) {
      return isBn
        ? `বর্তমান তাপমাত্রা **${sensorData.temperature.toFixed(1)}°সে**। ${sensorData.temperature > 35 ? '⚠️ অত্যধিক গরম - সেচ বাড়ান, ছায়া দিন।' : sensorData.temperature < 10 ? '⚠️ অনেক ঠান্ডা - ফসলের বৃদ্ধি বাধাগ্রস্ত হতে পারে।' : '✅ তাপমাত্রা স্বাভাবিক।'}`
        : `Current temperature is **${sensorData.temperature.toFixed(1)}°C**. ${sensorData.temperature > 35 ? '⚠️ Too hot - increase irrigation and provide shade.' : sensorData.temperature < 10 ? '⚠️ Too cold - crop growth may be stunted.' : '✅ Temperature is normal.'}`;
    }
  }

  // Irrigation questions  
  if (msg.includes("water") || msg.includes("irrig") || msg.includes("পানি") || msg.includes("সেচ")) {
    if (sensorData) {
      return isBn
        ? `মাটির আর্দ্রতা **${sensorData.soilMoisturePercent.toFixed(0)}%**। ${sensorData.soilMoisturePercent < 30 ? '🚿 সেচ প্রয়োজন - এখনই দিন।' : sensorData.soilMoisturePercent > 80 ? '⛔ অতিরিক্ত ভেজা - সেচ বন্ধ রাখুন।' : '✅ আর্দ্রতা স্বাভাবিক।'}`
        : `Soil moisture is **${sensorData.soilMoisturePercent.toFixed(0)}%**. ${sensorData.soilMoisturePercent < 30 ? '🚿 Irrigation needed - apply now.' : sensorData.soilMoisturePercent > 80 ? '⛔ Over-watered - stop irrigation.' : '✅ Moisture is normal.'}`;
    }
  }

  // Plant recommendations
  if (msg.includes("plant") || msg.includes("crop") || msg.includes("grow") || msg.includes("ফসল") || msg.includes("গাছ")) {
    if (soilType && sensorData) {
      const advice = generatePlantAdvice(soilType, sensorData, language);
      const top3 = advice.recommendedPlants.slice(0, 3);
      return isBn
        ? `আপনার মাটি ও পরিবেশের জন্য সেরা ফসল: ${top3.map(p => `${p.icon} ${p.nameBn ?? p.name} (${p.suitability}%)`).join(', ')}। ${advice.seasonalAdvice}`
        : `Best crops for your soil and conditions: ${top3.map(p => `${p.icon} ${p.name} (${p.suitability}%)`).join(', ')}. ${advice.seasonalAdvice}`;
    }
  }

  // pH questions
  if (msg.includes("ph") || msg.includes("acid") || msg.includes("alkali")) {
    if (sensorData) {
      return isBn
        ? `মাটির পিএইচ **${sensorData.ph.toFixed(1)}**। ${sensorData.ph < 6.0 ? '⚠️ অম্লীয় - চুন (ডলোমাইট লাইম) প্রয়োগ করুন।' : sensorData.ph > 7.5 ? '⚠️ ক্ষারীয় - সালফার বা জিপসাম প্রয়োগ করুন।' : '✅ পিএইচ সর্বোত্তম।'}`
        : `Soil pH is **${sensorData.ph.toFixed(1)}**. ${sensorData.ph < 6.0 ? '⚠️ Acidic - apply dolomite lime to correct.' : sensorData.ph > 7.5 ? '⚠️ Alkaline - apply sulfur or gypsum.' : '✅ pH is optimal.'}`;
    }
  }

  // Irrigation questions
  if (msg.includes("irrigation") || msg.includes("সেচ") || msg.includes("পানি দেওয়া") || msg.includes("water need")) {
    if (sensorData && weather) {
      const irr = getIrrigationAdvice(
        activeCropName || "Rice",
        sensorData.soilMoisturePercent,
        weather.description,
        sensorData.temperature
      );
      return isBn
        ? `💧 **সেচ পরামর্শ:** ${irr.reasonBn}\n\n📋 পদ্ধতি: ${irr.method}\n⏱️ সময়: ${irr.duration}\n📅 পরবর্তী: ${irr.nextIrrigate}`
        : `💧 **Irrigation Advice:** ${irr.reason}\n\n📋 Method: ${irr.method}\n⏱️ Duration: ${irr.duration}\n📅 Next: ${irr.nextIrrigate}`;
    }
  }

  // Soil improvement questions
  if (msg.includes("improve") || msg.includes("উন্নতি") || msg.includes("মাটি ভালো") || msg.includes("soil health")) {
    if (sensorData && soilType) {
      const soil = getSoilImprovementAdvice(soilType, sensorData.ph, sensorData.nitrogen, sensorData.phosphorus, sensorData.potassium);
      const actions = soil.improvements.slice(0, 3).map(a => `• ${isBn ? a.actionBn : a.action}`).join('\n');
      return isBn
        ? `🌱 **মাটি উন্নতির পরামর্শ:**\n\n${actions}\n\n⏱️ সময়সীমা: ${soil.timeline}`
        : `🌱 **Soil Improvement Advice:**\n\n${actions}\n\n⏱️ Timeline: ${soil.timeline}`;
    }
  }

  // Crop rotation
  if (msg.includes("rotation") || msg.includes("ঘূর্ণন") || msg.includes("পর্যায়ক্রম")) {
    if (activeCropName) {
      const rot = suggestRotation(activeCropName, "Rabi");
      return isBn
        ? `🔄 **ফসল ঘূর্ণন পরামর্শ:**\n\nবর্তমান ফসল: ${activeCropName}\nপরবর্তী ফসল: ${rot.nextCrops.join(', ')}\n\nকারণ: ${rot.reasonsBn.join(', ')}`
        : `🔄 **Crop Rotation Suggestion:**\n\nCurrent crop: ${activeCropName}\nNext crops: ${rot.nextCrops.join(', ')}\n\nWhy: ${rot.reasons.join(', ')}`;
    }
  }

  // Pest questions
  if (msg.includes("pest") || msg.includes("পোকা") || msg.includes("কীট")) {
    const pests = EXTENDED_DISEASES.filter(d => d.spreadFactor.includes("Insect") || d.spreadFactor.includes("Wing"));
    const topPest = pests[0];
    return isBn
      ? `🐛 **সাধারণ পোকা:** ${topPest.nameBn}\n\nলক্ষণ: ${topPest.symptomsBn[0]}\n\nচিকিৎসা: ${topPest.organicTreatmentBn[0]}\n\nপ্রতিরোধ: ${topPest.preventionBn[0]}`
      : `🐛 **Common Pest:** ${topPest.name}\n\nSymptoms: ${topPest.symptoms[0]}\n\nTreatment: ${topPest.organicTreatment[0]}\n\nPrevention: ${topPest.prevention[0]}`;
  }

  // Government schemes
  if (msg.includes("subsidy") || msg.includes("ভর্তুকি") || msg.includes("সরকারি") || msg.includes("scheme") || msg.includes("loan") || msg.includes("ঋণ")) {
    const scheme = GOVT_SCHEMES[0];
    return isBn
      ? `🏛️ **সরকারি সুবিধা:**\n\n📌 ${scheme.nameBn}\n\nবিবরণ: ${scheme.descriptionBn}\nযোগ্যতা: ${scheme.eligibilityBn}\nআবেদন: ${scheme.howToApplyBn}`
      : `🏛️ **Government Scheme:**\n\n📌 ${scheme.name}\n\nDescription: ${scheme.description}\nEligibility: ${scheme.eligibility}\nHow to Apply: ${scheme.howToApply}`;
  }

  // Market prices / prices
  if (msg.includes("price") || msg.includes("দাম") || msg.includes("বাজার") || msg.includes("market") || msg.includes("sell")) {
    const crops = marketData.slice(0, 5);
    const prices = crops.map(c => `${c.name}: ৳${c.pricePerKg}/kg`).join('\n');
    return isBn
      ? `📊 **বর্তমান বাজার দাম:**\n\n${prices}\n\nসর্বশেষ আপডেট: ${new Date().toLocaleDateString('bn-BD')}`
      : `📊 **Current Market Prices:**\n\n${prices}\n\nLast updated: ${new Date().toLocaleDateString()}`;
  }

  // When to harvest
  if (msg.includes("harvest") || msg.includes("কাটা") || msg.includes("তোলা") || msg.includes("মৌসুম")) {
    if (activeCropName) {
      const calendar = getCropCalendar(activeCropName);
      return isBn
        ? `🌾 **${activeCropName} চাষ পরিকল্পনা:**\n\n📅 বীজতলা: ${calendar.nurseryBn}\n🌱 রোপণ: ${calendar.plantingBn}\n🔄 সেচ: ${calendar.irrigationBn}\n🪓 কাটা: ${calendar.harvestBn}\n📈 ফলন: ${calendar.yieldBn}`
        : `🌾 **${activeCropName} Cultivation Calendar:**\n\n📅 Nursery: ${calendar.nursery}\n🌱 Planting: ${calendar.planting}\n🔄 Irrigation: ${calendar.irrigation}\n🪓 Harvest: ${calendar.harvest}\n📈 Yield: ${calendar.yield}`;
    }
    return isBn
      ? "ফসলের নাম বলুন আমি কাটার সময় বলে দেব।"
      : "Tell me the crop name and I'll tell you when to harvest.";
  }

  // Profit calculation
  if (msg.includes("profit") || msg.includes("মুনাফা") || msg.includes("আয়") || msg.includes("income")) {
    return isBn
      ? `💰 **মুনাফা পরামর্শ:**\n\n• সংরক্ষণ করুন: আলু, পেঁয়াজ, রসুন ঠান্ডা জায়গায় রাখুন\n• বিক্রয় সময়: সবজি সকালে বাজারে নিয়ে যান\n• একত্রে বিক্রি: পাইকারদের সাথে চুক্তি করুন\n• মূল্য তুলনা: Khulna, Dhaka, Chattogram বাজার দেখুন`
      : `💰 **Profit Maximization Tips:**\n\n• Store produce: Keep potato, onion, garlic in cool storage\n• Sell at right time: Take vegetables to market early morning\n• Bulk selling: Contract with wholesalers for steady income\n• Price comparison: Check Khulna, Dhaka, Chattogram markets`;
  }

  // Seed selection
  if (msg.includes("seed") || msg.includes("বীজ") || msg.includes("জাত") || msg.includes("variety")) {
    return isBn
      ? `🌱 **বীজ/জাত পরামর্শ:**\n\n**ধান:**\n• বোরো: ব্রি-ধান ২৮, ব্রি-ধান ৮৯\n• আমন: ব্রি-ধান ৭৫, ব্রি-ধান ৫২\n\n**সবজি:**\n• টমেটো: বারি টমেটো-৩, ক্লাউড\n• বেগুন: বারি বেগুন-৪\n\n**গম:** বারি গম-২৫, গম-৩০`
      : `🌱 **Seed/Variety Recommendations:**\n\n**Rice:**\n• Boro: BRRI dhan28, BRRI dhan89\n• Aman: BRRI dhan75, BRRI dhan52\n\n**Vegetables:**\n• Tomato: BARI Tomato-3, Cloud\n• Eggplant: BARI Begun-4\n\n**Wheat:** BARI Wheat-25, Wheat-30`;
  }

  // Weather forecast
  if (msg.includes("weather") || msg.includes("আবহাওয়া") || msg.includes("বৃষ্টি") || msg.includes("rain")) {
    if (weather) {
      return isBn
        ? `🌤️ **আবহাওয়া পরামর্শ:**\n\nবর্তমান: ${weather.description}\nতাপমাত্রা: ${sensorData ? `${sensorData.temperature.toFixed(1)}°সে` : 'N/A'}\nআর্দ্রতা: ${sensorData ? `${sensorData.humidity.toFixed(0)}%` : 'N/A'}\n\n${weather.description.toLowerCase().includes('rain') ? '🌧️ বৃষ্টির সম্ভাবনা - সেচ বন্ধ রাখুন!' : '☀️ সেচ চালিয়ে যান'}\n${sensorData && sensorData.temperature > 35 ? '🔥 গরম - শস্য রক্ষা করুন!' : ''}`
        : `🌤️ **Weather Advisory:**\n\nCurrent: ${weather.description}\nTemperature: ${sensorData ? `${sensorData.temperature.toFixed(1)}°C` : 'N/A'}\nHumidity: ${sensorData ? `${sensorData.humidity.toFixed(0)}%` : 'N/A'}\n\n${weather.description.toLowerCase().includes('rain') ? '🌧️ Rain expected - skip irrigation!' : '☀️ Continue irrigation'}\n${sensorData && sensorData.temperature > 35 ? '🔥 Heat stress - protect crops!' : ''}`;
    }
    return isBn
      ? "আবহাওয়া তথ্য লোড হচ্ছে... কিছুক্ষণ পর চেষ্টা করুন।"
      : "Weather data loading... Please try again shortly.";
  }

  // Climate change adaptation
  if (msg.includes("climate") || msg.includes("জলবায়ু") || msg.includes("গরম") || msg.includes("heat") || msg.includes("খরা")) {
    return isBn
      ? `🌡️ **জলবায়ু অভিযোজন পরামর্শ:**\n\n• খরা সহনশীল জাত ব্যবহার করুন\n• সেচের সময় সকালে বা সন্ধ্যায় করুন\n• মালচিং করে পানি সংরক্ষণ করুন\n• বৃষ্টির পানি সংগ্রহ করুন\n• শস্য বীমা করুন\n• আগামী ফসলের জন্য প্রস্তুতি নিন`
      : `🌡️ **Climate Adaptation Tips:**\n\n• Use drought-tolerant varieties\n• Irrigate in early morning or evening\n• Apply mulching to conserve water\n• Harvest rainwater for dry season\n• Consider crop insurance\n• Plan for next season early`;
  }

  // Organic farming
  if (msg.includes("organic") || msg.includes("জৈব") || msg.includes("ভেষজ") || msg.includes("natural")) {
    return isBn
      ? `🌿 **জৈব চাষ পরামর্শ:**\n\n• কম্পোস্ট সার: গোবর, খড়, ছাই মিশিয়ে ৩-৪ মাস রাখুন\n• নিম তেল: পোকা প্রতিরোধে ৫মিলি/লি পানিতে\n• ট্রাইকোডার্মা: ছত্রাক প্রতিরোধে মাটিতে প্রয়োগ\n• আঠাযুক্ত ফাঁদ: পোকা ধরতে ব্যবহার করুন\n• ফসল পর্যায়ক্রম: মাটির স্বাস্থ্য বজায় রাখুন`
      : `🌿 **Organic Farming Tips:**\n\n• Compost: Mix cow dung, straw, ash for 3-4 months\n• Neem oil: 5ml/L water for pest control\n• Trichoderma: Apply to soil for fungal control\n• Sticky traps: Use for catching insects\n• Crop rotation: Maintain soil health`;
  }

  // Post-harvest
  if (msg.includes("storage") || msg.includes("সংরক্ষণ") || msg.includes("রাখা") || msg.includes("after harvest")) {
    return isBn
      ? `📦 **সংরক্ষণ পরামর্শ:**\n\n**আলু:**\n• শীতল, অন্ধকার জায়গায় রাখুন\n• আলো থেকে দূরে রাখুন (সবুজ হয়)\n• স্তুপে ৫০ কেজির বেশি না\n\n**পেঁয়াজ/রসুন:**\n• শুকনো, বাতাসযুক্ত জায়গায়\n• জালি বা ঝুড়িতে ঝুলিয়ে রাখুন\n• ফ্রিজে রাখলে শুকনো করে প্যাকেটে\n\n**ধান:**\n• ১৪% আর্দ্রতায় সংরক্ষণ\n• ধুলো ও পোকা থেকে রক্ষা করুন`
      : `📦 **Storage Recommendations:**\n\n**Potato:**\n• Store in cool, dark place\n• Keep away from light (turns green)\n• Don't stack more than 50kg\n\n**Onion/Garlic:**\n• Dry, ventilated area\n• Hang in nets or baskets\n• If refrigerate, dry first and seal\n\n**Rice:**\n• Store at 14% moisture\n• Protect from dust and pests`;
  }

  // Livestock integration
  if (msg.includes("cow") || msg.includes("গরু") || msg.includes("poultry") || msg.includes("মুরগি") || msg.includes("fish") || msg.includes("মাছ")) {
    return isBn
      ? `🐄 **পশুপালন + চাষ সমন্বয়:**\n\n• গোবর → কম্পোস্ট → সার (২-৩ টন/বিঘা)\n• মুরগির বিষ্ঠা → মাটির উর্বরতা বাড়ায়\n• মাছ চাষ: ধানের মাঠে পুকুর খনন\n• আখের সাথে গরু পালন লাভজনক\n• মৎস্য চাষে পানি সেচে কাজে লাগে`
      : `🐄 **Livestock + Crop Integration:**\n\n• Cow dung → Compost → Fertilizer (2-3 tons/bigha)\n• Poultry manure increases soil fertility\n• Fish farming: Dig ponds in rice fields\n• Sugarcane + cattle farming is profitable\n• Fish pond water excellent for irrigation`;
  }

  // Fertilizer for specific crop
  if (msg.includes("urea") || msg.includes("টিএসপি") || msg.includes("ডিএপি") || msg.includes("এমওপি")) {
    return isBn
      ? `🧪 **সার তথ্য:**\n\n• ইউরিয়া (৪৬% N): প্রধান নাইট্রোজেন সার। ৩ কিস্তিতে প্রয়োগ করুন।\n• টিএসপি (৪৬% P): ফসফরাসের জন্য। রোপণের সময় দিন।\n• এমওপি (৬০% K): পটাশিয়ামের জন্য। ফুল ও ফলের সময় দিন।\n• ডিএপি (১৮% N + ৪৬% P): সবজি ও ধানের জন্য ভালো।`
      : `🧪 **Fertilizer Info:**\n\n• Urea (46% N): Main nitrogen fertilizer. Apply in 3 splits.\n• TSP (46% P): For phosphorus. Apply at planting.\n• MOP (60% K): For potassium. Apply at flowering/fruiting.\n• DAP (18% N + 46% P): Good for vegetables and rice.`;
  }

  // Rice specific
  if (msg.includes("boro") || msg.includes("aman") || msg.includes("aus") || msg.includes("ধান")) {
    return isBn
      ? `🌾 **ধান চাষ পরামর্শ:**\n\n• বোরো: নভেম্বর-ডিসেম্বরে বীজতলা, জানুয়ারি-ফেব্রুয়ারি রোপণ, এপ্রিল-মে কাটা।\n• আমন: জুন-জুলাই রোপণ, নভেম্বর-ডিসেম্বর কাটা।\n• সেচ: গর্তে পানি রাখুন, ২ সপ্তাহ আগে পানি সরান।\n• রোগ: ব্লাস্ট ও ব্যাকটেরিয়াল ব্লাইট থেকে সাবধান!`
      : `🌾 **Rice Cultivation Tips:**\n\n• Boro: Nov-Dec nursery, Jan-Feb transplant, Apr-May harvest.\n• Aman: Jun-Jul transplant, Nov-Dec harvest.\n• Irrigation: Maintain standing water, drain 2 weeks before harvest.\n• Watch for: Blast and Bacterial Blight diseases!`;
  }

  // Vegetable gardening
  if (msg.includes("vegetable") || msg.includes("সবজি") || msg.includes("shabji")) {
    return isBn
      ? `🥬 **সবজি চাষ পরামর্শ:**\n\n• টমেটো: শীতে সেরা দাম। ছাউনি দিন। লেট ব্লাইট থেকে সাবধান।\n• বেগুন: সারা বছর চাষ হয়। ফল ছিদ্রকারী পোকা প্রধান শত্রু।\n• পেঁয়াজ: দাম ওঠানামা করে। সংরক্ষণ করলে মূল্য বাড়ে।\n• আলু: কোল্ড স্টোরেজ মুনাফা বাড়ায়।`
      : `🥬 **Vegetable Farming Tips:**\n\n• Tomato: Best price in winter. Use stakes. Watch for late blight.\n• Eggplant: Year-round crop. Fruit borer is main pest.\n• Onion: Prices volatile. Storage increases value.\n• Potato: Cold storage multiplies profit 2-3x.`;
  }

  // Seasonal advice
  if (msg.includes("season") || msg.includes("মৌসুম") || msg.includes("এখন কী লাগাব")) {
    const month = new Date().getMonth() + 1;
    if (month >= 6 && month <= 10) {
      return isBn
        ? `📅 **বর্তমান খারিফ মৌসুম:**\n\n• আমন ধান রোপণ করুন (জুন-জুলাই)\n• সবজি: করলা, লাফা, বাঁধাকপি\n• পাট চাষ শুরু করুন\n• বৃষ্টির পানি সংরক্ষণ করুন`
        : `📅 **Current Kharif Season:**\n\n• Plant Aman rice (Jun-Jul)\n• Vegetables: Bitter gourd, sponge gourd, cabbage\n• Start jute cultivation\n• Harvest rainwater`;
    } else if (month >= 11 || month <= 2) {
      return isBn
        ? `📅 **বর্তমান রবি মৌসুম:**\n\n• গম, সরিষা, মসুর ডাল লাগান\n• বোরো ধানের বীজতলা করুন\n• আলু, পেঁয়াজ, রসুন চাষ করুন\n• সেচের উপর নির্ভর করুন`
        : `📅 **Current Rabi Season:**\n\n• Plant wheat, mustard, lentil\n• Prepare Boro rice nursery\n• Grow potato, onion, garlic\n• Rely on irrigation`;
    }
    return isBn ? "এই মৌসুমে সবজি ও ধান চাষ করুন।" : "Plant vegetables and rice in this season.";
  }

  // General / fallback
  const generalResponses_en = [
    `Welcome to AgriAI! I can help you with soil analysis, crop recommendations, fertilizer calculation, disease detection, and irrigation advice. What would you like to know?`,
    `To get the best recommendations, please connect your Arduino sensors and ensure the camera is active. Current system mode: ${systemMode ?? 'soil_detection'}.`,
    `Based on current data${sensorData ? ` (Temp: ${sensorData.temperature.toFixed(1)}°C, Humidity: ${sensorData.humidity.toFixed(0)}%, Soil: ${sensorData.soilMoisturePercent.toFixed(0)}%)` : ''}, I'm ready to provide agricultural advice. Ask me about crops, fertilizers, diseases, or watering.`,
  ];

  const generalResponses_bn = [
    `কৃষি এআই-তে স্বাগতম! আমি মাটি বিশ্লেষণ, ফসল সুপারিশ, সার হিসাব, রোগ শনাক্তকরণ এবং সেচ পরামর্শে সাহায্য করতে পারি।`,
    `সেরা পরামর্শের জন্য আর্ডুইনো সেন্সর সংযুক্ত করুন এবং ক্যামেরা চালু রাখুন। বর্তমান মোড: ${systemMode ?? 'মাটি শনাক্তকরণ'}।`,
    `বর্তমান তথ্যের উপর ভিত্তি করে${sensorData ? ` (তাপ: ${sensorData.temperature.toFixed(1)}°সে, আর্দ্রতা: ${sensorData.humidity.toFixed(0)}%)` : ''} আমি কৃষি পরামর্শ দিতে প্রস্তুত।`,
  ];

  const responses = isBn ? generalResponses_bn : generalResponses_en;
  return responses[Math.floor(Math.random() * responses.length)];
}

// ---- Suggested Questions ----
export function getSuggestedQuestions(lang: Language): string[] {
  if (lang === "bn") {
    return [
      "আমার মাটিতে কোন ফসল সবচেয়ে ভালো হবে?",
      "কতটুকু সার দিতে হবে?",
      "মাটির পিএইচ কীভাবে ঠিক করব?",
      "আমার ফসলে কি রোগের ঝুঁকি আছে?",
      "কখন সেচ দেওয়া উচিত?",
      "এই মৌসুমে কী লাগানো ভালো?",
      "নাইট্রোজেনের মাত্রা কম হলে কী করব?",
      "ধানের ব্লাস্ট রোগ কীভাবে প্রতিরোধ করব?",
    ];
  }
  return [
    "What crop is best for my soil?",
    "How much fertilizer do I need?",
    "How do I fix my soil pH?",
    "Is there disease risk in my field?",
    "When should I irrigate?",
    "What to plant this season?",
    "What to do if nitrogen is low?",
    "How to prevent rice blast disease?",
  ];
}
