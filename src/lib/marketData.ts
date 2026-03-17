// ============================
// AgriAI - Bangladesh Market & Season Data
// Real seasonal crop calendar + market prices
// ============================

export type BDSeason = "Kharif-1" | "Kharif-2" | "Rabi" | "Year-round";
export type BDMonth = 1|2|3|4|5|6|7|8|9|10|11|12;

export interface CropMarketData {
  name: string;
  nameBn: string;
  icon: string;
  season: BDSeason;
  plantMonths: BDMonth[];        // best months to plant (BD calendar)
  harvestMonths: BDMonth[];
  growthDays: number;
  pricePerKg: number;            // BDT per kg (farm gate, typical)
  pricePerKgBazaar: number;      // BDT per kg (bazaar/retail)
  yieldKgPerBigha: number;       // kg per bigha
  seedCostPerBigha: number;      // BDT
  laborCostPerBigha: number;     // BDT
  fertilizerCostPerBigha: number;// BDT (baseline)
  waterNeed: "Low"|"Medium"|"High"|"Very High";
  demandTrend: "Rising"|"Stable"|"Falling";
  exportPotential: boolean;
  profitRatingOutOf10: number;
  tips: string;
  tipsBn: string;
  harvestIndicators: string[];   // visual cues for harvest readiness
  harvestIndicatorsBn: string[];
}

export const BD_MONTH_NAMES: Record<BDMonth, { en: string; bn: string }> = {
  1:  { en: "January",   bn: "জানুয়ারি" },
  2:  { en: "February",  bn: "ফেব্রুয়ারি" },
  3:  { en: "March",     bn: "মার্চ" },
  4:  { en: "April",     bn: "এপ্রিল" },
  5:  { en: "May",       bn: "মে" },
  6:  { en: "June",      bn: "জুন" },
  7:  { en: "July",      bn: "জুলাই" },
  8:  { en: "August",    bn: "আগস্ট" },
  9:  { en: "September", bn: "সেপ্টেম্বর" },
  10: { en: "October",   bn: "অক্টোবর" },
  11: { en: "November",  bn: "নভেম্বর" },
  12: { en: "December",  bn: "ডিসেম্বর" },
};

export const CROP_MARKET_DATA: CropMarketData[] = [
  {
    name: "Boro Rice", nameBn: "বোরো ধান", icon: "🌾",
    season: "Rabi",
    plantMonths: [11,12,1], harvestMonths: [4,5,6],
    growthDays: 150,
    pricePerKg: 28, pricePerKgBazaar: 45,
    yieldKgPerBigha: 800, seedCostPerBigha: 400,
    laborCostPerBigha: 3500, fertilizerCostPerBigha: 1800,
    waterNeed: "Very High", demandTrend: "Stable", exportPotential: false,
    profitRatingOutOf10: 7,
    tips: "Bangladesh's most important crop. Requires irrigation. Use certified BRRI varieties for best yield.",
    tipsBn: "বাংলাদেশের সবচেয়ে গুরুত্বপূর্ণ ফসল। সেচ প্রয়োজন। সেরা ফলনের জন্য প্রত্যয়িত BRRI জাত ব্যবহার করুন।",
    harvestIndicators: ["Grains 80% golden yellow", "Panicles bent with weight", "Leaves turn yellow", "Moisture ~20%"],
    harvestIndicatorsBn: ["৮০% শীষ সোনালি হলুদ", "ভারে শীষ নুয়ে পড়া", "পাতা হলুদ হওয়া", "আর্দ্রতা ~২০%"],
  },
  {
    name: "Aman Rice", nameBn: "আমন ধান", icon: "🌾",
    season: "Kharif-2",
    plantMonths: [6,7,8], harvestMonths: [11,12],
    growthDays: 130,
    pricePerKg: 26, pricePerKgBazaar: 42,
    yieldKgPerBigha: 650, seedCostPerBigha: 350,
    laborCostPerBigha: 3000, fertilizerCostPerBigha: 1500,
    waterNeed: "High", demandTrend: "Stable", exportPotential: false,
    profitRatingOutOf10: 6,
    tips: "Rainfed rice. Transplant in July-August for best results. Flood tolerant varieties available.",
    tipsBn: "বৃষ্টিনির্ভর ধান। সেরা ফলনের জন্য জুলাই-আগস্টে রোপণ করুন।",
    harvestIndicators: ["Grains hard and golden", "80% panicles ripened", "Field drying up naturally"],
    harvestIndicatorsBn: ["শস্য শক্ত ও সোনালি", "৮০% শীষ পাকা", "মাঠ স্বাভাবিকভাবে শুকিয়ে যাচ্ছে"],
  },
  {
    name: "Wheat", nameBn: "গম", icon: "🌿",
    season: "Rabi",
    plantMonths: [11,12], harvestMonths: [3,4],
    growthDays: 115,
    pricePerKg: 35, pricePerKgBazaar: 52,
    yieldKgPerBigha: 600, seedCostPerBigha: 800,
    laborCostPerBigha: 2500, fertilizerCostPerBigha: 2000,
    waterNeed: "Medium", demandTrend: "Rising", exportPotential: false,
    profitRatingOutOf10: 7,
    tips: "Plant in Nov-Dec. Use BWMRI approved varieties. Water at critical stages (crown root initiation, heading, grain fill).",
    tipsBn: "নভেম্বর-ডিসেম্বরে লাগান। BWMRI অনুমোদিত জাত ব্যবহার করুন।",
    harvestIndicators: ["Grain hard (thumbnail test)", "Golden yellow color", "Leaves dried", "Stem yellowed"],
    harvestIndicatorsBn: ["শস্য শক্ত (নখ পরীক্ষা)", "সোনালি হলুদ রং", "পাতা শুকনো", "কাণ্ড হলুদ"],
  },
  {
    name: "Mustard", nameBn: "সরিষা", icon: "🌼",
    season: "Rabi",
    plantMonths: [10,11], harvestMonths: [1,2,3],
    growthDays: 80,
    pricePerKg: 55, pricePerKgBazaar: 75,
    yieldKgPerBigha: 200, seedCostPerBigha: 200,
    laborCostPerBigha: 1800, fertilizerCostPerBigha: 1200,
    waterNeed: "Low", demandTrend: "Rising", exportPotential: false,
    profitRatingOutOf10: 8,
    tips: "High oil demand in Bangladesh. Short season crop. Excellent for relay cropping after Aman harvest.",
    tipsBn: "বাংলাদেশে তেলের চাহিদা বেশি। স্বল্পমেয়াদী ফসল। আমন কাটার পর রিলে চাষের জন্য চমৎকার।",
    harvestIndicators: ["75% pods turned golden", "Seeds rattle in pods", "Lower leaves fallen"],
    harvestIndicatorsBn: ["৭৫% ফল সোনালি", "বীজ ফলে ঝাঁকুনি দেয়", "নিচের পাতা ঝরে পড়েছে"],
  },
  {
    name: "Potato", nameBn: "আলু", icon: "🥔",
    season: "Rabi",
    plantMonths: [10,11,12], harvestMonths: [2,3,4],
    growthDays: 90,
    pricePerKg: 18, pricePerKgBazaar: 28,
    yieldKgPerBigha: 3000, seedCostPerBigha: 4000,
    laborCostPerBigha: 4000, fertilizerCostPerBigha: 2500,
    waterNeed: "Medium", demandTrend: "Stable", exportPotential: true,
    profitRatingOutOf10: 7,
    tips: "Bangladesh is major potato producer. Cold storage access multiplies profit 2-3x. Use certified seed tubers.",
    tipsBn: "বাংলাদেশ প্রধান আলু উৎপাদক। কোল্ড স্টোরেজ মুনাফা ২-৩ গুণ বাড়ায়। প্রত্যয়িত বীজ কন্দ ব্যবহার করুন।",
    harvestIndicators: ["Tops yellowing and dying", "Skin set (doesn't rub off)", "90 days from planting"],
    harvestIndicatorsBn: ["ডগা হলুদ ও মরে যাচ্ছে", "চামড়া শক্ত (ঘষা যায় না)", "রোপণ থেকে ৯০ দিন"],
  },
  {
    name: "Tomato", nameBn: "টমেটো", icon: "🍅",
    season: "Rabi",
    plantMonths: [9,10,11], harvestMonths: [12,1,2,3],
    growthDays: 70,
    pricePerKg: 35, pricePerKgBazaar: 55,
    yieldKgPerBigha: 2500, seedCostPerBigha: 500,
    laborCostPerBigha: 4500, fertilizerCostPerBigha: 2000,
    waterNeed: "Medium", demandTrend: "Rising", exportPotential: false,
    profitRatingOutOf10: 9,
    tips: "High value crop. Winter variety gives best price. Stake plants at 30cm height. Watch for late blight.",
    tipsBn: "উচ্চ মূল্যের ফসল। শীতকালীন জাতে সেরা দাম। ৩০ সেমি উচ্চতায় ঠেকনা দিন। লেট ব্লাইট থেকে সাবধান।",
    harvestIndicators: ["Fruit 75% red/orange", "Firm to touch", "Easy to detach from vine"],
    harvestIndicatorsBn: ["ফল ৭৫% লাল/কমলা", "স্পর্শে শক্ত", "লতা থেকে সহজে আলাদা হয়"],
  },
  {
    name: "Eggplant (Brinjal)", nameBn: "বেগুন", icon: "🍆",
    season: "Year-round",
    plantMonths: [1,2,7,8,9,10], harvestMonths: [3,4,5,11,12,1,2],
    growthDays: 65,
    pricePerKg: 30, pricePerKgBazaar: 45,
    yieldKgPerBigha: 2800, seedCostPerBigha: 300,
    laborCostPerBigha: 3500, fertilizerCostPerBigha: 1800,
    waterNeed: "Medium", demandTrend: "Stable", exportPotential: false,
    profitRatingOutOf10: 8,
    tips: "Year-round demand in Bangladesh. BARI Begun series highly productive. Fruit borer is main pest.",
    tipsBn: "বাংলাদেশে সারা বছর চাহিদা। BARI বেগুন সিরিজ অত্যন্ত উৎপাদনশীল।",
    harvestIndicators: ["Fruit full-sized with shiny skin", "Seeds not hardened inside", "Squeaks when pressed gently"],
    harvestIndicatorsBn: ["ফল পূর্ণ আকারের চকচকে", "ভেতরে বীজ শক্ত নয়", "চাপ দিলে চিঁ শব্দ"],
  },
  {
    name: "Onion", nameBn: "পেঁয়াজ", icon: "🧅",
    season: "Rabi",
    plantMonths: [10,11,12], harvestMonths: [3,4,5],
    growthDays: 120,
    pricePerKg: 50, pricePerKgBazaar: 70,
    yieldKgPerBigha: 1500, seedCostPerBigha: 1200,
    laborCostPerBigha: 3000, fertilizerCostPerBigha: 1500,
    waterNeed: "Medium", demandTrend: "Rising", exportPotential: false,
    profitRatingOutOf10: 9,
    tips: "Prices highly volatile. Can triple in value if stored. Bangladesh imports heavily - local production very profitable.",
    tipsBn: "দাম অত্যন্ত পরিবর্তনশীল। সংরক্ষণ করলে মূল্য তিনগুণ হতে পারে। বাংলাদেশ প্রচুর আমদানি করে।",
    harvestIndicators: ["80% tops fallen", "Neck thin and dry", "Outer skin papery"],
    harvestIndicatorsBn: ["৮০% ডগা পড়ে গেছে", "গলা পাতলা ও শুকনো", "বাইরের খোসা কাগজের মতো"],
  },
  {
    name: "Lentil (Masoor)", nameBn: "মসুর ডাল", icon: "🫘",
    season: "Rabi",
    plantMonths: [10,11], harvestMonths: [2,3,4],
    growthDays: 100,
    pricePerKg: 90, pricePerKgBazaar: 120,
    yieldKgPerBigha: 280, seedCostPerBigha: 600,
    laborCostPerBigha: 2000, fertilizerCostPerBigha: 800,
    waterNeed: "Low", demandTrend: "Rising", exportPotential: false,
    profitRatingOutOf10: 8,
    tips: "Very high protein demand. Requires little water. Fix nitrogen from soil. Excellent intercrop with wheat.",
    tipsBn: "প্রোটিনের চাহিদা অনেক বেশি। কম পানি লাগে। মাটি থেকে নাইট্রোজেন স্থির করে।",
    harvestIndicators: ["80% pods turned brown", "Rattling sound in pods", "Plant yellowing"],
    harvestIndicatorsBn: ["৮০% ফল বাদামি", "ফলে ঝাঁকুনি শব্দ", "গাছ হলুদ"],
  },
  {
    name: "Jute", nameBn: "পাট", icon: "🌿",
    season: "Kharif-1",
    plantMonths: [3,4,5], harvestMonths: [7,8,9],
    growthDays: 120,
    pricePerKg: 32, pricePerKgBazaar: 50,
    yieldKgPerBigha: 700, seedCostPerBigha: 250,
    laborCostPerBigha: 4000, fertilizerCostPerBigha: 1200,
    waterNeed: "High", demandTrend: "Stable", exportPotential: true,
    profitRatingOutOf10: 6,
    tips: "Golden fiber of Bangladesh. Retting process critical for fiber quality. Government support available.",
    tipsBn: "বাংলাদেশের সোনালি আঁশ। পচানো প্রক্রিয়া মান নির্ধারণে গুরুত্বপূর্ণ। সরকারি সহায়তা পাওয়া যায়।",
    harvestIndicators: ["Beginning of flowering stage", "Plant 2.5-3m tall", "Lower leaves yellowing"],
    harvestIndicatorsBn: ["ফুল ফোটার শুরু", "গাছ ২.৫-৩ মিটার লম্বা", "নিচের পাতা হলুদ"],
  },
  {
    name: "Garlic", nameBn: "রসুন", icon: "🧄",
    season: "Rabi",
    plantMonths: [10,11,12], harvestMonths: [3,4],
    growthDays: 130,
    pricePerKg: 120, pricePerKgBazaar: 180,
    yieldKgPerBigha: 700, seedCostPerBigha: 5000,
    laborCostPerBigha: 3000, fertilizerCostPerBigha: 1500,
    waterNeed: "Medium", demandTrend: "Rising", exportPotential: false,
    profitRatingOutOf10: 9,
    tips: "Very high value crop. Bangladesh imports 60% of garlic needs. Local production extremely profitable.",
    tipsBn: "অত্যন্ত উচ্চ মূল্যের ফসল। বাংলাদেশ ৬০% রসুন আমদানি করে। স্থানীয় উৎপাদন অত্যন্ত লাভজনক।",
    harvestIndicators: ["Lower half of leaves dry", "Bulb full size", "Neck softening"],
    harvestIndicatorsBn: ["নিচের অর্ধেক পাতা শুকনো", "বাল্ব পূর্ণ আকারের", "গলা নরম হচ্ছে"],
  },
  {
    name: "Bitter Gourd", nameBn: "করলা", icon: "🥒",
    season: "Kharif-1",
    plantMonths: [3,4,5], harvestMonths: [6,7,8,9],
    growthDays: 55,
    pricePerKg: 45, pricePerKgBazaar: 65,
    yieldKgPerBigha: 1800, seedCostPerBigha: 400,
    laborCostPerBigha: 3200, fertilizerCostPerBigha: 1600,
    waterNeed: "Medium", demandTrend: "Stable", exportPotential: false,
    profitRatingOutOf10: 8,
    tips: "Summer crop with consistent demand. Trellis support essential. Harvest every 2-3 days.",
    tipsBn: "গ্রীষ্মকালীন ফসল সারা মৌসুম চাহিদা থাকে। মাচা দেওয়া জরুরি। ২-৩ দিনে একবার তুলুন।",
    harvestIndicators: ["Fruit firm and full-sized", "Green ribbed color", "Before turning yellow"],
    harvestIndicatorsBn: ["ফল শক্ত ও পূর্ণ আকার", "সবুজ রিব্‌ড রং", "হলুদ হওয়ার আগে"],
  },
  {
    name: "Banana", nameBn: "কলা", icon: "🍌",
    season: "Year-round",
    plantMonths: [1,2,3,4,11,12], harvestMonths: [1,2,3,4,5,6,7,8,9,10,11,12],
    growthDays: 330,
    pricePerKg: 25, pricePerKgBazaar: 40,
    yieldKgPerBigha: 5000, seedCostPerBigha: 2000,
    laborCostPerBigha: 3000, fertilizerCostPerBigha: 2000,
    waterNeed: "High", demandTrend: "Stable", exportPotential: false,
    profitRatingOutOf10: 7,
    tips: "Long-term investment. Sabri and Amrita variety most popular. Sucker management important.",
    tipsBn: "দীর্ঘমেয়াদী বিনিয়োগ। সবরি এবং অমৃত জাত সবচেয়ে জনপ্রিয়।",
    harvestIndicators: ["Fingers rounded and plump", "Fruit angle changes", "Yellow patches appearing", "11-12 months from planting"],
    harvestIndicatorsBn: ["আঙ্গুল গোল ও মোটা", "ফলের কোণ পরিবর্তন", "হলুদ দাগ দেখা যাচ্ছে"],
  },
  {
    name: "Watermelon", nameBn: "তরমুজ", icon: "🍉",
    season: "Kharif-1",
    plantMonths: [1,2,3], harvestMonths: [4,5,6],
    growthDays: 75,
    pricePerKg: 20, pricePerKgBazaar: 35,
    yieldKgPerBigha: 8000, seedCostPerBigha: 800,
    laborCostPerBigha: 3000, fertilizerCostPerBigha: 2000,
    waterNeed: "High", demandTrend: "Rising", exportPotential: false,
    profitRatingOutOf10: 9,
    tips: "High demand in summer. Char land cultivation popular. Thumping sound test for ripeness.",
    tipsBn: "গ্রীষ্মে প্রচুর চাহিদা। চরের জমিতে চাষ জনপ্রিয়। পাকা পরীক্ষায় থাপ মারুন।",
    harvestIndicators: ["Hollow thumping sound", "Yellow ground spot", "Curly tendril nearest fruit dried", "Skin dull not shiny"],
    harvestIndicatorsBn: ["থাপ মারলে ফাঁকা শব্দ", "হলুদ মাটির দাগ", "কাছের আকর্ষী শুকনো", "চামড়া নিষ্প্রভ"],
  },
  {
    name: "Chili Pepper", nameBn: "মরিচ", icon: "🌶️",
    season: "Year-round",
    plantMonths: [8,9,10,1,2], harvestMonths: [11,12,1,2,3,4,5,6],
    growthDays: 60,
    pricePerKg: 80, pricePerKgBazaar: 120,
    yieldKgPerBigha: 600, seedCostPerBigha: 300,
    laborCostPerBigha: 3500, fertilizerCostPerBigha: 1500,
    waterNeed: "Medium", demandTrend: "Rising", exportPotential: true,
    profitRatingOutOf10: 9,
    tips: "Spice crop with consistently high prices. Dry chili value doubles. Export demand growing from ME markets.",
    tipsBn: "মশলার ফসল সর্বদা উচ্চ মূল্য। শুকনো মরিচের মূল্য দ্বিগুণ। রপ্তানি চাহিদা বাড়ছে।",
    harvestIndicators: ["Fruit bright red fully", "Firm and plump", "Easy to pick with snap"],
    harvestIndicatorsBn: ["ফল উজ্জ্বল লাল", "শক্ত ও মোটা", "সহজে ভেঙে তোলা যায়"],
  },
];

export interface MarketAnalysis {
  crop: CropMarketData;
  isInSeason: boolean;
  weeksToPlant: number | null;
  weeksToHarvest: number | null;
  grossRevenueBDT: number;
  totalCostBDT: number;
  netProfitBDT: number;
  profitMarginPct: number;
  roiPct: number;
  marketPrice: number;
  priceRating: "Excellent" | "Good" | "Fair" | "Poor";
  recommendation: string;
  recommendationBn: string;
}

export function getCurrentBDMonth(): BDMonth {
  return (new Date().getMonth() + 1) as BDMonth;
}

export function getCurrentBDSeason(): BDSeason {
  const m = getCurrentBDMonth();
  if (m >= 3 && m <= 5) return "Kharif-1";
  if (m >= 6 && m <= 10) return "Kharif-2";
  return "Rabi";
}

export function analyzeMarket(
  crop: CropMarketData,
  fieldBigha: number,
  priceOverride?: number
): MarketAnalysis {
  const currentMonth = getCurrentBDMonth();
  const isInSeason = crop.plantMonths.includes(currentMonth);

  // Weeks to next planting window
  let weeksToPlant: number | null = null;
  if (!isInSeason) {
    let minDist = 12;
    for (const m of crop.plantMonths) {
      let dist = (m - currentMonth + 12) % 12;
      if (dist < minDist) minDist = dist;
    }
    weeksToPlant = minDist * 4;
  }

  const price = priceOverride ?? crop.pricePerKg;
  const yield_ = crop.yieldKgPerBigha * fieldBigha;
  const grossRevenue = yield_ * price;
  const totalCost = (crop.seedCostPerBigha + crop.laborCostPerBigha + crop.fertilizerCostPerBigha) * fieldBigha;
  const netProfit = grossRevenue - totalCost;
  const profitMargin = (netProfit / grossRevenue) * 100;
  const roi = (netProfit / totalCost) * 100;

  let priceRating: MarketAnalysis["priceRating"] = "Fair";
  const priceRatio = price / crop.pricePerKg;
  if (priceRatio >= 1.3) priceRating = "Excellent";
  else if (priceRatio >= 1.0) priceRating = "Good";
  else if (priceRatio >= 0.8) priceRating = "Fair";
  else priceRating = "Poor";

  const rec_en = isInSeason
    ? `✅ Plant NOW — currently optimal season. Expected net profit: ৳${netProfit.toLocaleString()} from ${fieldBigha} bigha (${crop.growthDays} days to harvest).`
    : `⏳ Off-season. Next planting window in ~${weeksToPlant} weeks. Prepare soil now for timely planting.`;

  const rec_bn = isInSeason
    ? `✅ এখনই লাগান — বর্তমানে সর্বোত্তম মৌসুম। প্রত্যাশিত নিট মুনাফা: ৳${netProfit.toLocaleString()} ${fieldBigha} বিঘা থেকে।`
    : `⏳ মৌসুমের বাইরে। প্রায় ${weeksToPlant ?? "--"} সপ্তাহে পরবর্তী রোপণ সময়। এখনই মাটি প্রস্তুত করুন।`;

  return {
    crop, isInSeason, weeksToPlant, weeksToHarvest: null,
    grossRevenueBDT: Math.round(grossRevenue),
    totalCostBDT: Math.round(totalCost),
    netProfitBDT: Math.round(netProfit),
    profitMarginPct: Math.round(profitMargin),
    roiPct: Math.round(roi),
    marketPrice: price,
    priceRating,
    recommendation: rec_en,
    recommendationBn: rec_bn,
  };
}

export function getTopCropsForSeason(
  fieldBigha: number,
  soilType?: string
): MarketAnalysis[] {
  const currentMonth = getCurrentBDMonth();
  return CROP_MARKET_DATA
    .filter(c =>
      c.plantMonths.includes(currentMonth) ||
      c.plantMonths.some(m => ((m - currentMonth + 12) % 12) <= 2)
    )
    .map(c => analyzeMarket(c, fieldBigha))
    .sort((a, b) => b.netProfitBDT - a.netProfitBDT)
    .slice(0, 8);
}

// ====== CROP CALENDAR ======
export interface CropCalendarInfo {
  crop: string;
  nursery: string;
  nurseryBn: string;
  planting: string;
  plantingBn: string;
  irrigation: string;
  irrigationBn: string;
  harvest: string;
  harvestBn: string;
  yield: string;
  yieldBn: string;
}

export function getCropCalendar(cropName: string): CropCalendarInfo {
  const crop = CROP_MARKET_DATA.find(c => 
    c.name.toLowerCase().includes(cropName.toLowerCase()) ||
    c.nameBn.includes(cropName)
  );

  if (!crop) {
    return {
      crop: cropName,
      nursery: "Check local calendar",
      nurseryBn: "স্থানীয় ক্যালেন্ডার দেখুন",
      planting: "Check local calendar",
      plantingBn: "স্থানীয় ক্যালেন্ডার দেখুন",
      irrigation: "As needed",
      irrigationBn: "প্রয়োজন অনুযায়ী",
      harvest: "Check local calendar",
      harvestBn: "স্থানীয় ক্যালেন্ডার দেখুন",
      yield: "~1000 kg/bigha",
      yieldBn: "~১০০০ কেজি/বিঘা",
    };
  }

  const formatMonths = (months: BDMonth[], lang: "en" | "bn" = "en") => {
    const names = months.map(m => lang === "bn" ? BD_MONTH_NAMES[m].bn : BD_MONTH_NAMES[m].en);
    return names.join(", ");
  };

  return {
    crop: crop.name,
    nursery: crop.plantMonths[0] > 6 ? `Start ${formatMonths(crop.plantMonths).toLowerCase()}` : `Nov-Dec`,
    nurseryBn: crop.plantMonths[0] > 6 ? formatMonths(crop.plantMonths, "bn") : "নভে-ডিসে",
    planting: `${formatMonths(crop.plantMonths)}`,
    plantingBn: formatMonths(crop.plantMonths, "bn"),
    irrigation: crop.waterNeed === "Very High" ? "Keep field flooded" : crop.waterNeed === "High" ? "Regular irrigation" : "Moderate watering",
    irrigationBn: crop.waterNeed === "Very High" ? "মাঠে পানি রাখুন" : crop.waterNeed === "High" ? "নিয়মিত সেচ" : "মাঝারি সেচ",
    harvest: `${formatMonths(crop.harvestMonths)}`,
    harvestBn: formatMonths(crop.harvestMonths, "bn"),
    yield: `~${crop.yieldKgPerBigha} kg/bigha`,
    yieldBn: `~${crop.yieldKgPerBigha} কেজি/বিঘা`,
  };
}

// Alias for backward compatibility
export const marketData = CROP_MARKET_DATA;

// Market trend helper
export function getMarketTrend(cropName: string): { trend: string; reason: string } {
  const crop = CROP_MARKET_DATA.find(c => 
    c.name.toLowerCase().includes(cropName.toLowerCase()) ||
    c.nameBn.includes(cropName)
  );
  
  if (!crop) {
    return { trend: "Unknown", reason: "Crop not found in database" };
  }
  
  return {
    trend: crop.demandTrend,
    reason: crop.tips,
  };
}

// Seasonal crops helper
export const SEASONAL_CROPS = {
  Kharif: ["Boro Rice", "Aman Rice", "Aus Rice", "Jute", "Maize", "Sesame", "Pulses"],
  Rabi: ["Wheat", "Mustard", "Lentil", "Potato", "Onion", "Garlic", "Vegetables"],
  YearRound: ["Tomato", "Eggplant", "Chili", "Papaya", "Banana"],
};
