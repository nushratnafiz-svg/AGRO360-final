// ============================
// AgriAI - Soil Knowledge Base
// Complete fertilizer & plant DB
// ============================

import type { SoilType, PlantRecommendation, FertilizerRecommendation } from "@/types";

export interface SoilProfile {
  type: SoilType;
  phRange: [number, number];
  description: string;
  descriptionBn: string;
  characteristics: string[];
  characteristicsBn: string[];
  defaultPlants: string[];
  nReq: number; // kg/acre
  pReq: number;
  kReq: number;
}

export const SOIL_PROFILES: Record<SoilType, SoilProfile> = {
  Clay: {
    type: "Clay",
    phRange: [6.0, 7.5],
    description: "Heavy, compact soil with excellent water retention",
    descriptionBn: "ভারী, শক্ত মাটি যা পানি ধারণ করে",
    characteristics: ["High water retention", "Rich in nutrients", "Poor drainage", "Slow to warm up", "Can become waterlogged"],
    characteristicsBn: ["উচ্চ পানি ধারণ ক্ষমতা", "পুষ্টিতে সমৃদ্ধ", "দুর্বল নিষ্কাশন", "ধীরে গরম হয়", "জলাবদ্ধ হতে পারে"],
    defaultPlants: ["Rice", "Wheat", "Jute", "Cabbage", "Broccoli"],
    nReq: 120, pReq: 60, kReq: 80,
  },
  Sandy: {
    type: "Sandy",
    phRange: [5.5, 7.0],
    description: "Light, free-draining soil that warms quickly",
    descriptionBn: "হালকা, মুক্তভাবে নিষ্কাশনকারী মাটি যা দ্রুত গরম হয়",
    characteristics: ["Fast drainage", "Low nutrient retention", "Easy to work", "Warms quickly", "Low water retention"],
    characteristicsBn: ["দ্রুত নিষ্কাশন", "কম পুষ্টি ধারণ", "কাজ করা সহজ", "দ্রুত গরম হয়", "কম পানি ধারণ"],
    defaultPlants: ["Carrot", "Potato", "Watermelon", "Peanut", "Onion"],
    nReq: 150, pReq: 80, kReq: 100,
  },
  Loamy: {
    type: "Loamy",
    phRange: [6.0, 7.0],
    description: "Ideal balanced soil with good drainage and nutrients",
    descriptionBn: "আদর্শ ভারসাম্যপূর্ণ মাটি, ভালো নিষ্কাশন ও পুষ্টি",
    characteristics: ["Balanced drainage", "Rich in nutrients", "Good structure", "Easy to work", "Excellent for most crops"],
    characteristicsBn: ["ভারসাম্যপূর্ণ নিষ্কাশন", "পুষ্টিতে সমৃদ্ধ", "ভালো গঠন", "কাজ করা সহজ", "বেশিরভাগ ফসলের জন্য চমৎকার"],
    defaultPlants: ["Tomato", "Wheat", "Maize", "Vegetables", "Fruits"],
    nReq: 100, pReq: 50, kReq: 70,
  },
  Silty: {
    type: "Silty",
    phRange: [6.0, 7.0],
    description: "Smooth, fertile soil with good water retention",
    descriptionBn: "মসৃণ, উর্বর মাটি ভালো পানি ধারণ সহ",
    characteristics: ["Good water retention", "High fertility", "Smooth texture", "Can compact easily", "Excellent for crops"],
    characteristicsBn: ["ভালো পানি ধারণ", "উচ্চ উর্বরতা", "মসৃণ টেক্সচার", "সহজে সংকুচিত হয়", "ফসলের জন্য চমৎকার"],
    defaultPlants: ["Rice", "Vegetables", "Fruit trees", "Sugarcane"],
    nReq: 110, pReq: 55, kReq: 75,
  },
  Peaty: {
    type: "Peaty",
    phRange: [3.5, 6.0],
    description: "Dark, acidic soil rich in organic matter",
    descriptionBn: "গাঢ়, অম্লীয় মাটি জৈব পদার্থে সমৃদ্ধ",
    characteristics: ["High organic content", "Acidic pH", "High water retention", "Can be waterlogged", "Low in nutrients"],
    characteristicsBn: ["উচ্চ জৈব উপাদান", "অম্লীয় পিএইচ", "উচ্চ পানি ধারণ", "জলাবদ্ধ হতে পারে", "পুষ্টিতে কম"],
    defaultPlants: ["Blueberry", "Cranberry", "Heather", "Vegetables with amendments"],
    nReq: 130, pReq: 70, kReq: 90,
  },
  Chalky: {
    type: "Chalky",
    phRange: [7.5, 8.5],
    description: "Alkaline soil with calcium carbonate",
    descriptionBn: "ক্যালসিয়াম কার্বোনেট সমৃদ্ধ ক্ষারীয় মাটি",
    characteristics: ["Alkaline pH", "Free-draining", "Low iron content", "Warm quickly", "Can cause nutrient deficiency"],
    characteristicsBn: ["ক্ষারীয় পিএইচ", "মুক্তভাবে নিষ্কাশন", "কম লৌহ উপাদান", "দ্রুত গরম হয়", "পুষ্টির অভাব হতে পারে"],
    defaultPlants: ["Wheat", "Barley", "Spinach", "Cabbage", "Lilac"],
    nReq: 140, pReq: 65, kReq: 85,
  },
  Unknown: {
    type: "Unknown",
    phRange: [6.0, 7.0],
    description: "Soil type not yet determined",
    descriptionBn: "মাটির ধরন এখনো নির্ধারিত হয়নি",
    characteristics: ["Requires analysis", "Run soil detection model"],
    characteristicsBn: ["বিশ্লেষণ প্রয়োজন", "মাটি শনাক্তকরণ মডেল চালান"],
    defaultPlants: [],
    nReq: 100, pReq: 50, kReq: 70,
  },
};

export const PLANT_DATABASE: PlantRecommendation[] = [
  { name: "Rice", nameBn: "ধান", suitability: 95, season: "Kharif (Jun-Nov)", growthPeriod: "90-120 days", yieldEstimate: "4-6 tons/acre", icon: "🌾" },
  { name: "Wheat", nameBn: "গম", suitability: 88, season: "Rabi (Nov-Apr)", growthPeriod: "100-140 days", yieldEstimate: "2-4 tons/acre", icon: "🌾" },
  { name: "Maize", nameBn: "ভুট্টা", suitability: 85, season: "Kharif/Rabi", growthPeriod: "80-100 days", yieldEstimate: "5-8 tons/acre", icon: "🌽" },
  { name: "Tomato", nameBn: "টমেটো", suitability: 90, season: "Oct-Feb", growthPeriod: "60-80 days", yieldEstimate: "15-25 tons/acre", icon: "🍅" },
  { name: "Potato", nameBn: "আলু", suitability: 82, season: "Nov-Feb", growthPeriod: "70-90 days", yieldEstimate: "12-20 tons/acre", icon: "🥔" },
  { name: "Jute", nameBn: "পাট", suitability: 78, season: "Mar-Aug", growthPeriod: "90-120 days", yieldEstimate: "2-3 tons/acre", icon: "🌿" },
  { name: "Mustard", nameBn: "সরিষা", suitability: 80, season: "Oct-Jan", growthPeriod: "80-100 days", yieldEstimate: "1-2 tons/acre", icon: "🌼" },
  { name: "Sugarcane", nameBn: "আখ", suitability: 75, season: "Feb-May", growthPeriod: "10-12 months", yieldEstimate: "40-60 tons/acre", icon: "🎋" },
  { name: "Lentil", nameBn: "মসুর", suitability: 77, season: "Nov-Mar", growthPeriod: "80-100 days", yieldEstimate: "0.8-1.5 tons/acre", icon: "🫘" },
  { name: "Eggplant", nameBn: "বেগুন", suitability: 88, season: "Year-round", growthPeriod: "60-80 days", yieldEstimate: "8-15 tons/acre", icon: "🍆" },
  { name: "Spinach", nameBn: "পালং", suitability: 85, season: "Oct-Feb", growthPeriod: "30-45 days", yieldEstimate: "5-10 tons/acre", icon: "🥬" },
  { name: "Onion", nameBn: "পেঁয়াজ", suitability: 83, season: "Nov-Mar", growthPeriod: "90-120 days", yieldEstimate: "8-12 tons/acre", icon: "🧅" },
  { name: "Garlic", nameBn: "রসুন", suitability: 79, season: "Oct-Jan", growthPeriod: "120-150 days", yieldEstimate: "3-5 tons/acre", icon: "🧄" },
  { name: "Banana", nameBn: "কলা", suitability: 86, season: "Year-round", growthPeriod: "10-12 months", yieldEstimate: "10-20 tons/acre", icon: "🍌" },
  { name: "Mango", nameBn: "আম", suitability: 84, season: "Perennial", growthPeriod: "5-8 years (first yield)", yieldEstimate: "5-15 tons/acre", icon: "🥭" },
];

export const FERTILIZER_DATABASE: FertilizerRecommendation[] = [
  {
    name: "Urea", nameBn: "ইউরিয়া", type: "inorganic",
    amount: 0, unit: "kg/acre", frequency: "Split in 3 doses",
    method: "Top dressing or soil incorporation",
    nutrientContent: "46% N", price: 22,
  },
  {
    name: "TSP (Triple Super Phosphate)", nameBn: "টিএসপি", type: "inorganic",
    amount: 0, unit: "kg/acre", frequency: "Basal at planting",
    method: "Soil incorporation before planting",
    nutrientContent: "46% P2O5", price: 25,
  },
  {
    name: "MOP (Muriate of Potash)", nameBn: "এমওপি", type: "inorganic",
    amount: 0, unit: "kg/acre", frequency: "Basal + top dressing",
    method: "Broadcast and incorporate",
    nutrientContent: "60% K2O", price: 30,
  },
  {
    name: "Cow Dung Compost", nameBn: "গোবর সার", type: "organic",
    amount: 0, unit: "kg/acre", frequency: "Once before planting",
    method: "Deep soil incorporation",
    nutrientContent: "0.5-1.5% N, P, K", price: 3,
  },
  {
    name: "Vermicompost", nameBn: "ভার্মিকম্পোস্ট", type: "organic",
    amount: 0, unit: "kg/acre", frequency: "Before planting",
    method: "Mix with soil",
    nutrientContent: "2-3% N, 1-2% P, 1% K", price: 8,
  },
  {
    name: "DAP (Di-ammonium Phosphate)", nameBn: "ডিএপি", type: "inorganic",
    amount: 0, unit: "kg/acre", frequency: "Basal application",
    method: "Band placement or broadcast",
    nutrientContent: "18% N, 46% P2O5", price: 28,
  },
  {
    name: "Zinc Sulfate", nameBn: "জিংক সালফেট", type: "inorganic",
    amount: 0, unit: "kg/acre", frequency: "Once per season",
    method: "Soil application or foliar spray",
    nutrientContent: "33% Zn, 16% S", price: 45,
  },
  {
    name: "Bio Fertilizer (Rhizobium)", nameBn: "বায়ো সার (রাইজোবিয়াম)", type: "bio",
    amount: 0, unit: "packets/acre", frequency: "Seed treatment",
    method: "Seed coating before sowing",
    nutrientContent: "Nitrogen fixing bacteria", price: 50,
  },
];

export interface DiseaseInfo {
  name: string;
  nameBn: string;
  affectsPlants: string[];
  symptoms: string[];
  symptomsBn: string[];
  treatment: string[];
  treatmentBn: string[];
  medicines: string[];
  prevention: string[];
  preventionBn: string[];
  severity: "Low" | "Medium" | "High" | "Critical";
}

export const DISEASE_DATABASE: DiseaseInfo[] = [
  {
    name: "Rice Blast", nameBn: "ধানের ব্লাস্ট রোগ",
    affectsPlants: ["Rice"],
    symptoms: ["Diamond-shaped lesions on leaves", "White/gray center with brown border", "Neck rot causing empty panicles"],
    symptomsBn: ["পাতায় হীরা আকৃতির দাগ", "বাদামী সীমানা সহ সাদা/ধূসর কেন্দ্র", "ঘাড় পচা ফলে খালি শীষ"],
    treatment: ["Apply Tricyclazole 0.1% spray", "Use Carbendazim 0.2% solution", "Remove and destroy infected plants"],
    treatmentBn: ["ট্রাইসাইক্লাজোল ০.১% স্প্রে করুন", "কার্বেন্ডাজিম ০.২% দ্রবণ ব্যবহার করুন", "আক্রান্ত গাছ সরান এবং ধ্বংস করুন"],
    medicines: ["Tricyclazole (Beam 75WP)", "Carbendazim (Bavistin 50WP)", "Isoprothiolane (Fuji-one)"],
    prevention: ["Use resistant varieties", "Avoid excessive nitrogen", "Proper water management"],
    preventionBn: ["প্রতিরোধী জাত ব্যবহার করুন", "অতিরিক্ত নাইট্রোজেন এড়িয়ে চলুন", "সঠিক পানি ব্যবস্থাপনা"],
    severity: "High",
  },
  {
    name: "Brown Plant Hopper", nameBn: "বাদামী গাছফড়িং",
    affectsPlants: ["Rice"],
    symptoms: ["Yellowing of leaves", "Hopperburn (circular patches of dead plants)", "Stunted growth"],
    symptomsBn: ["পাতা হলুদ হওয়া", "হপারবার্ন (মৃত গাছের গোলাকার প্যাচ)", "বৃদ্ধি বাধাগ্রস্ত"],
    treatment: ["Apply Buprofezin 0.1%", "Use Imidacloprid spray", "Drain field to remove pests"],
    treatmentBn: ["বুপ্রোফেজিন ০.১% প্রয়োগ করুন", "ইমিডাক্লোপ্রিড স্প্রে ব্যবহার করুন", "পোকা দূর করতে মাঠ থেকে পানি সরান"],
    medicines: ["Buprofezin (Applaud 25SC)", "Imidacloprid (Admire 200SL)", "Thiamethoxam (Actara 25WG)"],
    prevention: ["Use resistant varieties", "Avoid dense planting", "Balanced fertilization"],
    preventionBn: ["প্রতিরোধী জাত ব্যবহার করুন", "ঘন রোপণ এড়িয়ে চলুন", "সুষম সার ব্যবহার"],
    severity: "Critical",
  },
  {
    name: "Bacterial Leaf Blight", nameBn: "ব্যাকটেরিয়াল পাতা ঝলসা রোগ",
    affectsPlants: ["Rice", "Wheat"],
    symptoms: ["Water-soaked margins", "Yellow to white streaks", "Wilting of young seedlings"],
    symptomsBn: ["পানিভেজা কিনারা", "হলুদ থেকে সাদা দাগ", "কচি চারার ঢলে পড়া"],
    treatment: ["Use copper-based bactericides", "Apply Streptomycin 0.1%", "Remove infected plants"],
    treatmentBn: ["তামাভিত্তিক ব্যাকটেরিসাইড ব্যবহার করুন", "স্ট্রেপ্টোমাইসিন ০.১% প্রয়োগ করুন", "আক্রান্ত গাছ সরান"],
    medicines: ["Copper Hydroxide (Kocide)", "Streptomycin Sulfate", "Kasugamycin (Kasumin)"],
    prevention: ["Seed treatment", "Avoid flood irrigation", "Proper field sanitation"],
    preventionBn: ["বীজ শোধন", "বন্যা সেচ এড়িয়ে চলুন", "সঠিক মাঠ স্বাস্থ্যবিধি"],
    severity: "High",
  },
  {
    name: "Powdery Mildew", nameBn: "পাউডারি মিলডিউ",
    affectsPlants: ["Wheat", "Vegetables", "Fruits"],
    symptoms: ["White powdery coating on leaves", "Leaf yellowing", "Premature leaf drop"],
    symptomsBn: ["পাতায় সাদা পাউডারি আবরণ", "পাতা হলুদ হওয়া", "অকালে পাতা ঝরা"],
    treatment: ["Apply Sulfur-based fungicides", "Use Propiconazole 0.1%", "Improve air circulation"],
    treatmentBn: ["সালফারভিত্তিক ছত্রাকনাশক প্রয়োগ করুন", "প্রোপিকোনাজোল ০.১% ব্যবহার করুন", "বায়ু চলাচল উন্নত করুন"],
    medicines: ["Sulphur 80WP (Sulfex)", "Propiconazole (Tilt 250EC)", "Hexaconazole (Contaf 5SC)"],
    prevention: ["Use resistant varieties", "Avoid overcrowding", "Reduce humidity"],
    preventionBn: ["প্রতিরোধী জাত ব্যবহার করুন", "অতিরিক্ত ভিড় এড়িয়ে চলুন", "আর্দ্রতা কমান"],
    severity: "Medium",
  },
  {
    name: "Early Blight (Alternaria)", nameBn: "আর্লি ব্লাইট (অল্টারনারিয়া)",
    affectsPlants: ["Tomato", "Potato", "Eggplant"],
    symptoms: ["Dark brown spots with yellow rings", "Concentric ring pattern", "Lower leaves affected first"],
    symptomsBn: ["হলুদ বলয় সহ গাঢ় বাদামী দাগ", "সমকেন্দ্রিক বলয় প্যাটার্ন", "নীচের পাতায় প্রথমে প্রভাবিত"],
    treatment: ["Apply Mancozeb 0.25%", "Use Chlorothalonil spray", "Remove infected leaves"],
    treatmentBn: ["ম্যানকোজেব ০.২৫% প্রয়োগ করুন", "ক্লোরোথ্যালোনিল স্প্রে ব্যবহার করুন", "আক্রান্ত পাতা সরান"],
    medicines: ["Mancozeb (Dithane M-45)", "Chlorothalonil (Bravo 720SC)", "Azoxystrobin (Amistar 25SC)"],
    prevention: ["Crop rotation", "Proper spacing", "Avoid overhead irrigation"],
    preventionBn: ["ফসল পর্যায়ক্রম", "সঠিক দূরত্ব", "উপর থেকে সেচ এড়িয়ে চলুন"],
    severity: "Medium",
  },
];
