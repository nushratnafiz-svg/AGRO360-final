// ============================
// AgriAI - Extended Bangladesh Agriculture Knowledge Base
// Diseases + Pests + Soil Improvement + Irrigation + Crop Rotation
// ============================

import type { SoilType } from "@/types";
import { SOIL_PROFILES } from "./soilKnowledge";

// ====== EXTENDED DISEASE DATABASE ======
export interface ExtendedDisease {
  name: string;
  nameBn: string;
  affectsCrops: string[];
  symptoms: string[];
  symptomsBn: string[];
  causes: string[];
  causesBn: string[];
  organicTreatment: string[];
  organicTreatmentBn: string[];
  chemicalTreatment: string[];
  chemicalTreatmentBn: string[];
  prevention: string[];
  preventionBn: string[];
  severity: "Low" | "Medium" | "High" | "Critical";
  spreadFactor: string;
}

export const EXTENDED_DISEASES: ExtendedDisease[] = [
  // RICE DISEASES
  {
    name: "Rice Blast", nameBn: "ধানের ব্লাস্ট",
    affectsCrops: ["Rice"],
    symptoms: ["Diamond lesions on leaves", "Node blast", "Neck rot", "White heads"],
    symptomsBn: ["পাতায় হীরা আকৃতির দাগ", "গিঁট পচা", "ঘাড় পচা", "সাদা শীষ"],
    causes: ["Fungus Magnaporthe oryzae", "High humidity >80%", "Excess nitrogen", "Drought stress"],
    causesBn: ["ছত্রাক M. oryzae", "আর্দ্রতা >৮০%", "অতিরিক্ত নাইট্রোজেন", "পানির অভাব"],
    organicTreatment: ["Neem oil spray 5ml/L", "Trichoderma biofungicide", "Ash dusting", "Remove infected parts"],
    organicTreatmentBn: ["নিম তেল স্প্রে ৫মিলি/লি", "ট্রাইকোডার্মা", "ছাই দেওয়া", "আক্রান্ত অংশ সরান"],
    chemicalTreatment: ["Tricyclazole 0.1%", "Carbendazim 0.2%", "Isoprothiolane", "Edifenphos"],
    chemicalTreatmentBn: ["ট্রাইসাইক্লাজোল ০.১%", "কার্বেন্ডাজিম ০.২%", "আইসোপ্রোথিওলিন"],
    prevention: ["Use resistant varieties", "Balanced NPK", "Avoid drought stress", "Proper water management"],
    preventionBn: ["প্রতিরোধী জাত", "সুষম এনপিকে", "পানির চাপ এড়িয়ে", "সঠিক পানি ব্যবস্থাপনা"],
    severity: "High", spreadFactor: "Wind + Rain",
  },
  {
    name: "Bacterial Leaf Blight", nameBn: "ব্যাকটেরিয়াল পাতা ঝলসা",
    affectsCrops: ["Rice", "Wheat"],
    symptoms: ["Water-soaked lesions", "Yellow to white streaks", "Bacterial ooze", "Wilting"],
    symptomsBn: ["পানিভেজা দাগ", "হলুদ-সাদা দাগ", "ব্যাকটেরিয়া গুলা", "ঢলে পড়া"],
    causes: ["Bacterium Xanthomonas oryzae", "Warm humid weather", "Flood irrigation", "Wound from insects"],
    causesBn: ["ব্যাকটেরিয়া X. oryzae", "গরম আর্দ্র আবহাওয়া", "বন্যা সেচ", "পোকার ক্ষতি"],
    organicTreatment: ["Copper-based sprays", "Neem extract", "Good drainage", "Remove infected plants"],
    organicTreatmentBn: ["তামাভিত্তিক স্প্রে", "নিম নির্যাস", "ভালো নিষ্কাশন", "আক্রান্ত গাছ সরান"],
    chemicalTreatment: ["Copper hydroxide", "Streptomycin + Tetracycline", "Kasugamycin", "Validamycin"],
    chemicalTreatmentBn: ["কপার হাইড্রক্সাইড", "স্ট্রেপ্টোমাইসিন", "কাসুগামাইসিন"],
    prevention: ["Use certified seed", "Avoid flood irrigation", "Control insect vectors", "Drain fields"],
    preventionBn: ["প্রত্যয়িত বীজ", "বন্যা সেচ এড়িয়ে", "পোকা নিয়ন্ত্রণ", "মাঠ শুকান"],
    severity: "Critical", spreadFactor: "Water + Insects",
  },
  {
    name: "Brown Plant Hopper", nameBn: "বাদামী গাছফড়িং",
    affectsCrops: ["Rice"],
    symptoms: ["Yellowing leaves", "Hopperburn circles", "Stunted growth", "Sooty mold"],
    symptomsBn: ["পাতা হলুদ", "হপারবার্ন গোল", "বৃদ্ধি বাধাগ্রস্ত", "কালো fungus"],
    causes: ["Nilaparvata lugens", "Continuous rice cropping", "Imidacloprid overuse", "Dense planting"],
    causesBn: ["পোকা N. lugens", "ধানের বারবার চাষ", "ইমিডাক্লোপ্রিড অতিরিক্ত", "ঘন রোপণ"],
    organicTreatment: ["Neem oil 3%", "Beauveria bassiana", "Light traps", "Encourage spiders"],
    organicTreatmentBn: ["নিম তেল ৩%", "বিউভেরিয়া", "আলোর ফাঁদ", "মাকড় সংরক্ষণ"],
    chemicalTreatment: ["Buprofezin 0.1%", "Imidacloprid", "Thiamethoxam", "Pymetrozine"],
    chemicalTreatmentBn: ["বুপ্রোফেজিন ০.১%", "ইমিডাক্লোপ্রিড", "থায়ামেথক্সাম"],
    prevention: ["Use resistant varieties", "Avoid excessive N", "Don't spray early", "Pheromone traps"],
    preventionBn: ["প্রতিরোধী জাত", "অতিরিক্ত এন এড়িয়ে", "তাড়াতাড়ি স্প্রে এড়িয়ে", "ফেরোমন ফাঁদ"],
    severity: "Critical", spreadFactor: "Migration + Breeding",
  },
  // VEGETABLE DISEASES
  {
    name: "Late Blight", nameBn: "লেট ব্লাইট",
    affectsCrops: ["Tomato", "Potato", "Eggplant"],
    symptoms: ["Dark water-soaked spots", "White fuzz on leaves", "Fruit rot", "Rapid spread"],
    symptomsBn: ["গাঢ় পানিভেজা দাগ", "পাতায় সাদা ফাজ", "ফল পচা", "দ্রুত ছড়ায়"],
    causes: ["Phytophthora infestans", "Cool wet weather 10-25°C", "High humidity", "Poor air circulation"],
    causesBn: ["ছত্রাক P. infestans", "শীতল ভেজা আবহাওয়া", "উচ্চ আর্দ্রতা", "বায়ু চলাচল কম"],
    organicTreatment: ["Bordeaux mixture", "Neem oil", "Remove infected plants", "Improve drainage"],
    organicTreatmentBn: ["বর্দো মিশ্রণ", "নিম তেল", "আক্রান্ত গাছ সরান", "নিষ্কাশন উন্নত"],
    chemicalTreatment: ["Metalaxyl + Mancozeb", "Chlorothalonil", "Cymoxanil", "Propamocarb"],
    chemicalTreatmentBn: ["মেটাল্যাক্সিল+ম্যানকোজেব", "ক্লোরোথ্যালোনিল", "সাইমোক্সানিল"],
    prevention: ["Use resistant varieties", "Avoid overhead irrigation", "Good spacing", "Remove volunteers"],
    preventionBn: ["প্রতিরোধী জাত", "উপর থেকে সেচ এড়িয়ে", "ভালো দূরত্ব", "অনাক্রান্ত গাছ সরান"],
    severity: "Critical", spreadFactor: "Wind + Rain",
  },
  {
    name: "Yellow Leaf Curl Virus", nameBn: "হলুদ পাতা কুঁচকানো ভাইরাস",
    affectsCrops: ["Tomato", "Chili", "Eggplant"],
    symptoms: ["Leaf curling upward", "Yellowing", "Stunted growth", "Reduced yield"],
    symptomsBn: ["পাতা উপর দিকে কুঁচকানো", "হলুদ হওয়া", "বৃদ্ধি বাধাগ্রস্ত", "ফলন কম"],
    causes: ["Begomovirus", "Transmitted by whitefly", "High whitefly population", "Late planting"],
    causesBn: ["বেগোমোভাইরাস", "সাদা মাছি পরাসরণ", "সাদা মাছি বেশি", "দেরিতে রোপণ"],
    organicTreatment: ["Yellow sticky traps", "Neem spray", "Remove infected plants", "Mulching"],
    organicTreatmentBn: ["হলুদ আঠার ফাঁদ", "নিম স্প্রে", "আক্রান্ত গাছ সরান", "ছাই দেওয়া"],
    chemicalTreatment: ["Imidacloprid seed treatment", "Thiamethoxam spray", "Acetamiprid", "Spinosad"],
    chemicalTreatmentBn: ["ইমিডাক্লোপ্রিড বীজ শোধন", "থায়ামেথক্সাম স্প্রে", "অ্যাসিটামিপ্রিড"],
    prevention: ["Use resistant varieties", "Control whitefly early", "Early planting", "Remove weeds"],
    preventionBn: ["প্রতিরোধী জাত", "তাড়াতাড়ি সাদা মাছি নিয়ন্ত্রণ", "তাড়াতাড়ি রোপণ", "আগাছা সরান"],
    severity: "High", spreadFactor: "Whitefly",
  },
  // COMMON PESTS
  {
    name: "Fruit Borer", nameBn: "ফল ছিদ্রকারী পোকা",
    affectsCrops: ["Tomato", "Eggplant", "Chili", "Okra"],
    symptoms: ["Holes in fruits", "Frass excretion", "Fruit rot", "Premature drop"],
    symptomsBn: ["ফলে ছিদ্র", "পোকার মল", "ফল পচা", "আগেই পড়ে যাওয়া"],
    causes: ["Helicoverpa armigera", "Light attraction", "Late planting", "Monoculture"],
    causesBn: ["পোকা H. armigera", "আলোর প্রতি আকর্ষণ", "দেরিতে রোপণ", "এক ফসলী চাষ"],
    organicTreatment: ["Pheromone traps", "Bt spray", "Neem oil", "Hand picking"],
    organicTreatmentBn: ["ফেরোমন ফাঁদ", "বিটি স্প্রে", "নিম তেল", "হাত দিয়ে তোলা"],
    chemicalTreatment: ["Spinosad", "Emamectin benzoate", "Chlorantraniliprole", "Indoxacarb"],
    chemicalTreatmentBn: ["স্পিনোস্যাড", "ইমামেক্টিন বেনজোয়েট", "ক্লোরান্ট্রানিলিপ্রোল"],
    prevention: ["Early harvesting", "Mixed cropping", "Bird perches", "Remove infected fruits"],
    preventionBn: ["তাড়াতাড়ি তোলা", "মিশ্র চাষ", "পাখি বসার ডাল", "আক্রান্ত ফল সরান"],
    severity: "High", spreadFactor: "Adult moths",
  },
  {
    name: "Aphid", nameBn: "উকুন পোকা",
    affectsCrops: ["Most vegetables", "Mustard", "Lentil"],
    symptoms: ["Curled leaves", "Sticky honeydew", "Sooty mold", "Stunted growth"],
    symptomsBn: ["পাতা কুঁচকানো", "আঠালো পদার্থ", "কালো fungus", "বৃদ্ধি বাধাগ্রস্ত"],
    causes: ["Aphis spp.", "Warm dry weather", "Nitrogen excess", "Weedy fields"],
    causesBn: ["উকুন পোকা", "গরম শুষ্ক আবহাওয়া", "নাইট্রোজেন বেশি", "আগাছা জমি"],
    organicTreatment: ["Neem oil spray", "Soap solution", "Ladybird beetles", "Garlic extract"],
    organicTreatmentBn: ["নিম তেল", "সাবান দ্রবণ", "লেডিবার্ড মাকড", "রসুন নির্যাস"],
    chemicalTreatment: ["Imidacloprid", "Thiamethoxam", "Acetamiprid", "Pyriproxyfen"],
    chemicalTreatmentBn: ["ইমিডাক্লোপ্রিড", "থায়ামেথক্সাম", "অ্যাসিটামিপ্রিড"],
    prevention: ["Avoid excess N", "Remove weeds", "Use reflective mulch", "Encourage predators"],
    preventionBn: ["অতিরিক্ত এন এড়িয়ে", "আগাছা সরান", "প্রতিফলক মালচ", "শত্রু মাকড সংরক্ষণ"],
    severity: "Medium", spreadFactor: "Wingless + Winged",
  },
  {
    name: "Root Knot Nematode", nameBn: "মূল গিঁট নেমাটোড",
    affectsCrops: ["Tomato", "Eggplant", "Okra", "Carrot", "Lettuce"],
    symptoms: ["Galls on roots", "Wilting", "Stunted growth", "Yellowing"],
    symptomsBn: ["মূলে গিঁট", "ঢলে পড়া", "বৃদ্ধি বাধাগ্রস্ত", "হলুদ হওয়া"],
    causes: ["Meloidogyne spp.", "Sandy soil", "Continuous cropping", "Poor soil health"],
    causesBn: ["নেমাটোড", "বালি মাটি", "বারবার একই চাষ", "মাটির অস্বাস্থ্য"],
    organicTreatment: ["Marigold trap crops", "Neem cake", "Trichoderma", "Crop rotation"],
    organicTreatmentBn: ["গাঁদা ফাঁদ ফসল", "নিম খোসা", "ট্রাইকোডার্মা", "ফসল পর্যায়ক্রম"],
    chemicalTreatment: ["Fenamiphos", "Oxamyl", "Carbofuran", "Fluopyram"],
    chemicalTreatmentBn: ["ফেনামিফোস", "অক্সামাইল", "কার্বোফুরান"],
    prevention: ["Rotate with cereals", "Solarize soil", "Use marigold", "Avoid movement from infected areas"],
    preventionBn: ["শস্যের সাথে ঘূর্ণন", "মাটি সৌরায়ণ", "গাঁদা ব্যবহার", "আক্রান্ত জমি থেকে যাতায়াত বন্ধ"],
    severity: "High", spreadFactor: "Soil + Water",
  },
];

// ====== IRRIGATION RECOMMENDATIONS ======
export interface IrrigationRecommendation {
  crop: string;
  criticalStages: { stage: string; stageBn: string; waterNeed: "Critical" | "High" | "Medium" }[];
  frequencyDays: number;
  method: "Flood" | "Drip" | "Sprinkler" | "Furrow";
  warnings: string[];
  warningsBn: string[];
}

export const IRRIGATION_RECIPES: IrrigationRecommendation[] = [
  {
    crop: "Rice", criticalStages: [
      { stage: "Transplanting to establishment", stageBn: "রোপণ থেকে প্রতিষ্ঠা", waterNeed: "Critical" },
      { stage: "Tillering", stageBn: "তোলা দেওয়া", waterNeed: "High" },
      { stage: "Panicle initiation", stageBn: "শীষ গঠন", waterNeed: "Critical" },
      { stage: "Flowering", stageBn: "ফুল ফোটা", waterNeed: "Critical" },
      { stage: "Grain filling", stageBn: "দানা ভরা", waterNeed: "High" },
    ], frequencyDays: 2, method: "Flood",
    warnings: ["Don't let field dry completely", "Drain 2 weeks before harvest"],
    warningsBn: ["মাঠ সম্পূর্ণ শুকাবেন না", "কাটার ২ সপ্তাহ আগে পানি সরান"],
  },
  {
    crop: "Wheat", criticalStages: [
      { stage: "Crown root initiation", stageBn: "মূল গঠন", waterNeed: "Critical" },
      { stage: "Jointing", stageBn: "গিঁট বের হওয়া", waterNeed: "High" },
      { stage: "Heading", stageBn: "শীষ বের হওয়া", waterNeed: "Critical" },
      { stage: "Grain filling", stageBn: "দানা ভরা", waterNeed: "High" },
    ], frequencyDays: 7, method: "Furrow",
    warnings: ["Avoid waterlogging", "Critical stages need moisture"],
    warningsBn: ["জলাবদ্ধতা এড়িয়ে", "সমালোয়নিক পর্যায়ে পানি দরকার"],
  },
  {
    crop: "Tomato", criticalStages: [
      { stage: "Transplanting", stageBn: "রোপণ", waterNeed: "Critical" },
      { stage: "Vegetative growth", stageBn: "বৃদ্ধি", waterNeed: "Medium" },
      { stage: "Flowering", stageBn: "ফুল ফোটা", waterNeed: "High" },
      { stage: "Fruiting", stageBn: "ফল ধরা", waterNeed: "Critical" },
    ], frequencyDays: 3, method: "Drip",
    warnings: ["Avoid overhead watering", "Drip prevents leaf diseases"],
    warningsBn: ["উপর থেকে সেচ এড়িয়ে", "ড্রিপ পাতার রোগ কমায়"],
  },
  {
    crop: "Potato", criticalStages: [
      { stage: "Sprout development", stageBn: "চারা বিকাশ", waterNeed: "High" },
      { stage: "Tuber initiation", stageBn: "গাছ তৈরি", waterNeed: "Critical" },
      { stage: "Tuber enlargement", stageBn: "গাছ বড় হওয়া", waterNeed: "Critical" },
      { stage: "Maturation", stageBn: "পরিপক্কতা", waterNeed: "Medium" },
    ], frequencyDays: 5, method: "Furrow",
    warnings: ["Never let soil dry completely", "Excess water causes rot"],
    warningsBn: ["মাটি কখনো শুকাবেন না", "বেশি পানিতে পচে"],
  },
];

export function getIrrigationAdvice(cropName: string, soilMoisture: number, weatherDesc: string, temp: number): {
  shouldIrrigate: boolean;
  urgency: "Now" | "Soon" | "Wait";
  method: string;
  duration: string;
  reason: string;
  reasonBn: string;
  nextIrrigate: string;
} {
  const crop = IRRIGATION_RECIPES.find(c => c.crop.toLowerCase() === cropName.toLowerCase()) ?? IRRIGATION_RECIPES[0];
  
  let shouldIrrigate = false;
  let urgency: "Now" | "Soon" | "Wait" = "Wait";
  let reason = "";
  let reasonBn = "";

  // Based on soil moisture
  if (soilMoisture < 20) {
    shouldIrrigate = true;
    urgency = "Now";
    reason = `Soil moisture critically low at ${soilMoisture}%. Immediate irrigation needed!`;
    reasonBn = `মাটির আর্দ্রতা ${soilMoisture}% এ অত্যন্ত কম। এখনই সেচ দরকার!`;
  } else if (soilMoisture < 35) {
    shouldIrrigate = true;
    urgency = "Soon";
    reason = `Soil moisture low at ${soilMoisture}%. Irrigate within 24 hours.`;
    reasonBn = `মাটির আর্দ্রতা ${soilMoisture}% কম। ২৪ ঘণ্টার মধ্যে সেচ দিন।`;
  } else if (soilMoisture > 80) {
    urgency = "Wait";
    reason = `Soil moisture high at ${soilMoisture}%. Wait before irrigating.`;
    reasonBn = `মাটির আর্দ্রতা ${soilMoisture}% বেশি। সেচ বন্ধ রাখুন।`;
  } else {
    urgency = "Wait";
    reason = `Soil moisture optimal at ${soilMoisture}%. No irrigation needed now.`;
    reasonBn = `মাটির আর্দ্রতা ${soilMoisture}% সর্বোত্তম। এখন সেচ লাগবে না।`;
  }

  // Weather override
  if (weatherDesc.toLowerCase().includes("rain")) {
    shouldIrrigate = false;
    urgency = "Wait";
    reason = "Rain expected. Skip irrigation.";
    reasonBn = "বৃষ্টির সম্ভাবনা। সেচ বন্ধ রাখুন।";
  }

  // Temperature override
  if (temp > 38) {
    urgency = shouldIrrigate ? "Now" : "Soon";
    reason += ` High temperature ${temp}°C increases water demand.`;
    reasonBn += ` উচ্চ তাপমাত্রা ${temp}°সে পানির চাহিদা বাড়ায়।`;
  }

  const duration = crop.method === "Drip" ? "20-30 min" : crop.method === "Sprinkler" ? "15-20 min" : "Until field saturated";
  const nextIrrigate = soilMoisture < 35 ? "Within 24 hours" : soilMoisture < 50 ? "In 2-3 days" : "In 5-7 days";

  return { shouldIrrigate, urgency, method: crop.method, duration, reason, reasonBn, nextIrrigate };
}

// ====== SOIL IMPROVEMENT RECOMMENDATIONS ======
export function getSoilImprovementAdvice(soilType: SoilType, ph: number, nitrogen: number, phosphorus: number, potassium: number): {
  improvements: { action: string; actionBn: string; priority: "High" | "Medium" | "Low" }[];
  organic: { name: string; nameBn: string; amount: string; benefit: string }[];
  timeline: string;
} {
  const improvements: { action: string; actionBn: string; priority: "High" | "Medium" | "Low" }[] = [];
  const organic: { name: string; nameBn: string; amount: string; benefit: string }[] = [];

  // pH corrections
  if (ph < 5.5) {
    improvements.push({
      action: `Apply lime/dolomite @ 200-300 kg/bigha to raise pH. Acidic soil limits nutrient availability.`,
      actionBn: `পিএইচ বাড়াতে চুন/ডলোমাইট ২০০-৩০০ কেজি/বিঘা প্রয়োগ করুন। অম্লীয় মাটিতে পুষ্টি কম যায়।`,
      priority: "High",
    });
  } else if (ph > 8.0) {
    improvements.push({
      action: `Apply gypsum @ 150-200 kg/bigha to lower pH. Use organic matter to buffer.`,
      actionBn: `পিএইচ কমাতে জিপসাম ১৫০-২০০ কেজি/বিঘা। জৈব পদার্থ ব্যবহার করুন।`,
      priority: "High",
    });
  }

  // NPK corrections
  if (nitrogen < 20) {
    improvements.push({
      action: `Apply nitrogen through urea (top dress 3 splits) + organic manure.`,
      actionBn: `ইউরিয়া (৩ কিস্তিতে) + জৈব সার দিয়ে নাইট্রোজেন প্রয়োগ করুন।`,
      priority: "High",
    });
    organic.push({ name: "Cow dung compost", nameBn: "গোবর সার", amount: "2-3 tons/bigha", benefit: "Slow release N" });
  }
  if (phosphorus < 15) {
    improvements.push({
      action: `Apply DAP or TSP at planting. Rock phosphate for long-term.`,
      actionBn: "রোপণের সময় DAP বা TSP প্রয়োগ করুন।",
      priority: "High",
    });
  }
  if (potassium < 100) {
    improvements.push({
      action: `Apply MOP in 2 splits. Banana pseudostem ash also good source.`,
      actionBn: "MOP ২ কিস্তিতে প্রয়োগ করুন। কলার ছাড়ার ছাইও ভালো।",
      priority: "Medium",
    });
  }

  // Soil type specific
  if (soilType === "Sandy") {
    improvements.push({
      action: "Add clay + organic matter to improve water retention. Use mulch heavily.",
      actionBn: "পানি ধারণ বাড়াতে কাদা + জৈব পদার্থ যোগ করুন। প্রচুর মালচ দিন।",
      priority: "High",
    });
    organic.push({ name: "Vermicompost", nameBn: "ভার্মিকম্পোস্ট", amount: "1-2 tons/bigha", benefit: "Water retention + nutrients" });
  } else if (soilType === "Clay") {
    improvements.push({
      action: "Add sand + organic matter to improve drainage. Avoid working when wet.",
      actionBn: "নিষ্কাশন উন্নত করতে বালি + জৈব পদার্থ। ভেজা অবস্থায় কাজ এড়িয়ে।",
      priority: "High",
    });
    organic.push({ name: "Perite/Vermiculite", nameBn: "পার্লাইট/ভার্মিকুলাইট", amount: "200 kg/bigha", benefit: "Better drainage" });
  }

  return {
    improvements,
    organic,
    timeline: improvements.length > 3 ? "6-12 months" : "3-6 months",
  };
}

// ====== CROP ROTATION RECOMMENDATIONS ======
export interface RotationGroup {
  name: string;
  crops: string[];
  benefits: string[];
  benefitsBn: string[];
}

export const ROTATION_GROUPS: RotationGroup[] = [
  {
    name: "Cereal → Legume",
    crops: ["Rice", "Wheat", "Maize", "Lentil", "Mustard", "Cowpea"],
    benefits: ["Nitrogen fixation", "Disease break", "Soil structure"],
    benefitsBn: ["নাইট্রোজেন স্থিরকরণ", "রোগ ভাঙা", "মাটির গঠন"],
  },
  {
    name: "Root/Tuber → Leafy",
    crops: ["Potato", "Sweet Potato", "Garlic", "Onion", "Cabbage", "Lettuce"],
    benefits: ["Different nutrient needs", "Pest break", "Weed suppression"],
    benefitsBn: ["ভিন্ন পুষ্টি চাহিদা", "পোকা ভাঙা", "আগাছা দমন"],
  },
  {
    name: "Kharif → Rabi",
    crops: ["Jute", "Aus Rice", "Aman Rice", "Wheat", "Mustard", "Vegetables"],
    benefits: ["Seasonal diversity", "Year-round income", "Risk distribution"],
    benefitsBn: ["মৌসুমী বৈচিত্র্য", "সারা বছর আয়", "ঝুঁকি ভাগ"],
  },
];

export function suggestRotation(currentCrop: string, season: string): {
  nextCrops: string[];
  reasons: string[];
  reasonsBn: string[];
} {
  const suggestions: Record<string, string[]> = {
    "Rice": ["Wheat", "Mustard", "Lentil", "Vegetables"],
    "Wheat": ["Rice", "Jute", "Fallow", "Sesame"],
    "Potato": ["Rice", "Wheat", "Maize", "Cabbage"],
    "Tomato": ["Rice", "Wheat", "Mustard", "Onion"],
    "Onion": ["Rice", "Wheat", "Potato", "Maize"],
    "Mustard": ["Rice", "Wheat", "Lentil", "Fallow"],
  };

  const next = suggestions[currentCrop] ?? ["Rice", "Wheat", "Mustard"];
  return {
    nextCrops: next.slice(0, 3),
    reasons: ["Breaks pest cycles", "Restores soil nutrients", "Different root depth"],
    reasonsBn: ["পোকার চক্র ভাঙে", "মাটির পুষ্টি পুনরুদ্ধার করে", "ভিন্ন মূল গভীরতা"],
  };
}

// ====== GOVERNMENT SCHEMES (Bangladesh) ======
export const GOVT_SCHEMES = [
  {
    name: "Agricultural Input Subsidy",
    nameBn: "কৃষি উপকরণ ভর্তুকি",
    description: "Subsidized fertilizer, seeds for small farmers",
    descriptionBn: "ছোট কৃষকদের জন্য ভর্তুকি সার, বীজ",
    eligibility: "Landless & small farmers (<2 acres)",
    eligibilityBn: "ভূমিহীন ও ছোট কৃষক (<২ একর)",
    howToApply: "Apply at local Upazila Agriculture Office",
    howToApplyBn: "স্থানীয় উপজেলা কৃষি অফিসে আবেদন করুন",
  },
  {
    name: "Farm Credit Cards",
    nameBn: "কৃষি ঋণ কার্ড",
    description: "Easy credit up to ৳3 lakh at low interest",
    descriptionBn: "কম সুদে ৩ লক্ষ টাকা পর্যন্ত সহজ ঋণ",
    eligibility: "Active farmers with valid ID",
    eligibilityBn: "বৈধ আইডি সহ সক্রিয় কৃষক",
    howToApply: "Apply through Bangladesh Bank approved banks",
    howToApplyBn: "বাংলাদেশ ব্যাংক অনুমোদিত ব্যাংকের মাধ্যমে",
  },
  {
    name: "Diesel Subsidy for Irrigation",
    nameBn: "সেচের জন্য ডিজেল ভর্তুকি",
    description: "50% diesel subsidy for irrigation pumps",
    descriptionBn: "সেচ পাম্পের জন্য ৫০% ডিজেল ভর্তুকি",
    eligibility: "Farmers with irrigation equipment",
    eligibilityBn: "সেচ সরঞ্জাম সহ কৃষক",
    howToApply: "Register at Department of Agricultural Extension",
    howToApplyBn: "কৃষি সম্প্রসারণ অধিদপ্তরে নিবন্ধন করুন",
  },
  {
    name: "Cold Storage Facilities",
    nameBn: "কোল্ড স্টোরেজ সুবিধা",
    description: "Low-cost storage for perishable produce",
    descriptionBn: "পচনশীল ফসলের জন্য কম খরচে সংরক্ষণ",
    eligibility: "Farmers with surplus production",
    eligibilityBn: "উদ্বৃত্ত উৎপাদন সহ কৃষক",
    howToApply: "Contact nearest Cold Storage Association",
    howToApplyBn: "নিকটতম কোল্ড স্টোরেজ অ্যাসোসিয়েশনে যোগাযোগ",
  },
];

// ====== SEASONAL PEST ALERTS ======
export interface SeasonalAlert {
  season: string;
  seasonBn: string;
  months: number[];
  pests: { name: string; nameBn: string; risk: string; riskBn: string; prevention: string; preventionBn: string }[];
  diseases: { name: string; nameBn: string; crops: string[]; warning: string; warningBn: string }[];
}

export const SEASONAL_ALERTS: SeasonalAlert[] = [
  {
    season: "Kharif (Monsoon)",
    seasonBn: "খারিফ (বর্ষা)",
    months: [6, 7, 8, 9, 10],
    pests: [
      { name: "Brown Plant Hopper", nameBn: "বাদামী গাছফড়িং", risk: "High in late Kharif", riskBn: "খারিফের শেষে বেশি", prevention: "Use light traps, avoid excess N", preventionBn: "আলোর ফাঁদ, বেশি N এড়িয়ে" },
      { name: "Stem Borer", nameBn: "কাণ্ড ছিদ্রকারী", risk: "Peak in July-August", riskBn: "জুলাই-আগস্টে সর্বোচ্চ", prevention: "Remove dead hearts, spray neem", preventionBn: "মরা হৃদয় সরান, নিম স্প্রে" },
      { name: "Gall Midge", nameBn: "পাতা মাছি", risk: "High humidity favor", riskBn: "উচ্চ আর্দ্রতা পছন্দ", prevention: "Early planting, resistant variety", preventionBn: "তাড়াতাড়ি রোপণ, প্রতিরোধী জাত" },
    ],
    diseases: [
      { name: "Blast", nameBn: "ব্লাস্ট", crops: ["Rice"], warning: "High humidity >80% promotes blast", warningBn: "আর্দ্রতা >৮০% ব্লাস্ট বাড়ায়" },
      { name: "Bacterial Blight", nameBn: "ব্যাকটেরিয়াল ব্লাইট", crops: ["Rice"], warning: "Spread by rain and irrigation water", warningBn: "বৃষ্টি ও সেচের পানিতে ছড়ায়" },
      { name: "Downy Mildew", nameBn: "ডাউনি মিলডিউ", crops: ["Maize", "Millets"], warning: "High humidity favors this", warningBn: "উচ্চ আর্দ্রতা পছন্দ করে" },
    ],
  },
  {
    season: "Rabi (Winter)",
    seasonBn: "রবি (শীত)",
    months: [11, 12, 1, 2, 3],
    pests: [
      { name: "Aphid", nameBn: "উকুন পোকা", risk: "Peak in winter", riskBn: "শীতে সর্বোচ্চ", prevention: "Neem spray, remove weeds", preventionBn: "নিম স্প্রে, আগাছা সরান" },
      { name: "Diamond Back Moth", nameBn: "ডায়মন্ড ব্যাক মথ", risk: "Winter vegetable pest", riskBn: "শীতের সবজির পোকা", prevention: "Bt spray, pheromone traps", preventionBn: "বিটি স্প্রে, ফেরোমন ফাঁদ" },
      { name: "Pod Borer", nameBn: "ফল ছিদ্রকারী", risk: "Pulse crops affected", riskBn: "ডাল ফসলে আক্রমণ", prevention: "Hand picking, neem oil", preventionBn: "হাতে তোলা, নিম তেল" },
    ],
    diseases: [
      { name: "Rust", nameBn: "মরিচা", crops: ["Wheat", "Lentil"], warning: "Cool humid weather", warningBn: "শীতল আর্দ্র আবহাওয়া" },
      { name: "Powdery Mildew", nameBn: "চুনি রোগ", crops: ["Wheat", "Mustard", "Peas"], warning: "Moderate humidity", warningBn: "মাঝারি আর্দ্রতা" },
      { name: "Late Blight", nameBn: "লেট ব্লাইট", crops: ["Potato", "Tomato"], warning: "Cool wet conditions", warningBn: "শীতল ভেজা পরিস্থিতি" },
    ],
  },
  {
    season: "Pre-Kharif",
    seasonBn: "প্রি-খারিফ",
    months: [4, 5],
    pests: [
      { name: "Fruit Fly", nameBn: "ফল মাছি", risk: "Summer fruit trees", riskBn: "গ্রীষ্মের ফল গাছ", prevention: "Bait traps, bagging fruits", preventionBn: "বেইট ফাঁদ, ফল মোড়া" },
      { name: "Mite", nameBn: "মাইট", risk: "Hot dry weather", riskBn: "গরম শুষ্ক আবহাওয়া", prevention: "Water sprays, sulfur", preventionBn: "পানির স্প্রে, সালফার" },
    ],
    diseases: [
      { name: "Anthracnose", nameBn: "এনথ্রাকনোজ", crops: ["Mango", "Chili"], warning: "Pre-monsoon rain", warningBn: "বর্ষার আগে বৃষ্টি" },
      { name: "Fruit Rot", nameBn: "ফল পচা", crops: ["Mango", "Litchi"], warning: "High temperature + humidity", warningBn: "উচ্চ তাপমাত্রা + আর্দ্রতা" },
    ],
  },
];

export function getSeasonalPests(month: number = new Date().getMonth() + 1): SeasonalAlert | null {
  return SEASONAL_ALERTS.find(a => a.months.includes(month)) || null;
}

export function getPestAlertsForCrop(cropName: string, month: number = new Date().getMonth() + 1): {
  pests: { name: string; nameBn: string; risk: string; riskBn: string; prevention: string; preventionBn: string }[];
  diseases: { name: string; nameBn: string; warning: string; warningBn: string }[];
} {
  const seasonal = getSeasonalPests(month);
  if (!seasonal) return { pests: [], diseases: [] };

  const relevantPests = seasonal.pests;
  const relevantDiseases = seasonal.diseases.filter(d => d.crops.some(c => c.toLowerCase().includes(cropName.toLowerCase())));

  return { pests: relevantPests, diseases: relevantDiseases };
}
