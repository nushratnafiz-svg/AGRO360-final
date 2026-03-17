// ============================
// AgriAI - Scene Detection Engine
// Analyzes camera frame to auto-detect: soil_only → seedling → growing → flowering → ready_harvest
// ============================

import type { SceneType, SceneDetection } from "@/types";
import { CROP_MARKET_DATA } from "./marketData";

export interface SceneAnalysisInput {
  greenCoverage: number;    // 0-100, from image analysis
  brownCoverage: number;    // 0-100, dry vegetation/soil
  blueCoverage: number;     // 0-100, water
  averageGreenness: number; // average green intensity
  detectedObjects?: string[];
  cropName?: string;
}

const SCENE_RULES: Record<SceneType, {
  greenRange: [number, number];
  brownRange: [number, number];
  descEn: string;
  descBn: string;
  suggestedAction: string;
  suggestedActionBn: string;
}> = {
  soil_only: {
    greenRange: [0, 15],
    brownRange: [50, 100],
    descEn: "Bare soil field - no vegetation detected",
    descBn: "খালি মাটি - কোনো গাছপালা শনাক্ত হয়নি",
    suggestedAction: "Perfect for soil analysis and planting preparation. Run soil detection mode.",
    suggestedActionBn: "মাটি বিশ্লেষণ এবং রোপণ প্রস্তুতির জন্য আদর্শ। মাটি শনাক্তকরণ মোড চালান।",
  },
  seedling: {
    greenRange: [15, 40],
    brownRange: [30, 70],
    descEn: "Early seedling stage - young plants just emerged",
    descBn: "চারা পর্যায় - কচি গাছ উঠেছে",
    suggestedAction: "Monitor closely for disease. Start plant health monitoring. Apply starter fertilizer.",
    suggestedActionBn: "রোগের জন্য কাছ থেকে পর্যবেক্ষণ করুন। উদ্ভিদ স্বাস্থ্য পর্যবেক্ষণ শুরু করুন। স্টার্টার সার প্রয়োগ করুন।",
  },
  growing: {
    greenRange: [40, 75],
    brownRange: [10, 40],
    descEn: "Active vegetative growth - plants developing leaves and stems",
    descBn: "সক্রিয় বৃদ্ধি - গাছ পাতা ও কাণ্ড বিকাশ করছে",
    suggestedAction: "Apply nitrogen fertilizer. Monitor for pests. Ensure adequate irrigation.",
    suggestedActionBn: "নাইট্রোজেন সার প্রয়োগ করুন। পোকামাকড পর্যবেক্ষণ করুন। পর্যাপ্ত সেচ নিশ্চিত করুন।",
  },
  flowering: {
    greenRange: [50, 80],
    brownRange: [5, 30],
    descEn: "Flowering stage - critical for yield formation",
    descBn: "ফুল ফোটার পর্যায় - ফলন গঠনের জন্য গুরুত্বপূর্ণ",
    suggestedAction: "Apply potassium for flowering. Monitor for flower drop. Avoid water stress.",
    suggestedActionBn: "ফুলের জন্য পটাশিয়াম প্রয়োগ করুন। ফুল ঝরা পর্যবেক্ষণ করুন। পানির চাপ এড়িয়ে চলুন।",
  },
  ready_harvest: {
    greenRange: [20, 50],
    brownRange: [40, 80],
    descEn: "Ready for harvest - plants showing maturity signs",
    descBn: "ফসল কাটার জন্য প্রস্তুত - গাছ পরিপক্কতা দেখাচ্ছে",
    suggestedAction: "Harvest immediately! Check market prices. Prepare for next season planting.",
    suggestedActionBn: "এখনই ফসল কাটুন! বাজার দাম দেখুন। পরবর্তী মৌসুমের রোপণের জন্য প্রস্তুতি নিন।",
  },
  unknown: {
    greenRange: [0, 100],
    brownRange: [0, 100],
    descEn: "Unable to determine field status - may need clearer image",
    descBn: "মাঠের অবস্থা নির্ধারণ করতে অক্ষম - আরও স্পষ্ট ছবি প্রয়োজন হতে পারে",
    suggestedAction: "Ensure camera has clear view of field. Restart camera or adjust angle.",
    suggestedActionBn: "নিশ্চিত করুন ক্যামেরার মাঠের স্পষ্ট দৃশ্য আছে। ক্যামেরা পুনরায় চালু করুন।",
  },
};

export function detectScene(input: SceneAnalysisInput): SceneDetection {
  const { greenCoverage, brownCoverage, cropName } = input;
  
  // Use green coverage to determine scene
  let scene: SceneType = "unknown";
  let confidence = 75;
  
  // If crop info available, cross-reference with expected growth stage
  if (cropName) {
    const crop = CROP_MARKET_DATA.find(c => c.name === cropName);
    if (crop && crop.growthDays) {
      // For now, assume mid-growth if crop planted ~60 days ago
      if (greenCoverage < 15) scene = "soil_only";
      else if (greenCoverage < 35) scene = "seedling";
      else if (greenCoverage < 55) scene = "growing";
      else if (greenCoverage < 70) scene = "flowering";
      else scene = "ready_harvest";
      confidence = 80;
    }
  }
  
  // Generic detection without crop info
  if (!scene) {
    if (greenCoverage < 15) {
      scene = "soil_only";
      confidence = 90;
    } else if (greenCoverage < 35) {
      scene = "seedling";
      confidence = 75;
    } else if (greenCoverage < 60) {
      scene = "growing";
      confidence = 80;
    } else if (greenCoverage < 75) {
      scene = "flowering";
      confidence = 70;
    } else if (greenCoverage >= 75) {
      // High green but may be dense canopy - check brown for harvest
      if (brownCoverage > 30) {
        scene = "ready_harvest";
        confidence = 65;
      } else {
        scene = "flowering";
        confidence = 70;
      }
    } else {
      scene = "unknown";
      confidence = 40;
    }
  }

  const rules = SCENE_RULES[scene];
  
  // Determine suggested system mode based on scene
  let suggestedMode: SceneDetection["suggestedMode"];
  switch (scene) {
    case "soil_only":
      suggestedMode = "soil_detection";
      break;
    case "seedling":
    case "growing":
    case "flowering":
      suggestedMode = "plant_monitoring";
      break;
    case "ready_harvest":
      suggestedMode = "harvest";
      break;
    default:
      suggestedMode = "soil_detection";
  }

  return {
    scene,
    confidence,
    greenCoverage,
    suggestedMode,
    message: rules.descEn,
    messageBn: rules.descBn,
    timestamp: new Date(),
  };
}

// Simulate green coverage detection from image (placeholder for real TF.js segmentation)
export function estimateGreenCoverage(imageData: ImageData | null): number {
  // In real implementation, use TensorFlow.js to segment image
  // For demo, return random realistic value based on scene
  if (!imageData) return Math.random() * 20; // default to bare soil
  
  // Placeholder - real implementation would use:
  // const segmentation = await model.segmentPerson(imageData);
  // etc.
  const scenes = [15, 28, 52, 68, 42, 35] as const;
  return scenes[Math.floor(Math.random() * scenes.length)];
}

// Harvest detection - checks if crop is ready based on crop knowledge + image analysis
export function checkHarvestReadiness(
  cropName: string,
  daysSincePlanting: number,
  greenCoverage: number,
  brownCoverage: number
): { ready: boolean; confidence: number; indicators: string[]; urgency: "Low" | "Medium" | "High" } {
  const crop = CROP_MARKET_DATA.find(c => c.name === cropName);
  if (!crop) {
    return { ready: false, confidence: 0, indicators: [], urgency: "Low" };
  }

  const expectedDays = crop.growthDays;
  const daysDiff = daysSincePlanting - expectedDays;
  
  let ready = false;
  let confidence = 50;
  const indicators: string[] = [];
  let urgency: "Low" | "Medium" | "High" = "Low";

  // Check if within harvest window (80-110% of expected growth)
  if (daysSincePlanting >= expectedDays * 0.8) {
    confidence += 20;
    
    // Visual indicators
    if (greenCoverage < 60 && brownCoverage > 30) {
      ready = true;
      confidence += 25;
      indicators.push("Brown/yellow vegetation increasing");
    }
    
    if (daysSincePlanting >= expectedDays) {
      confidence += 15;
      if (daysDiff > expectedDays * 0.2) {
        urgency = "High";
        indicators.push(`Overdue by ${Math.round(daysDiff)} days - harvest immediately!`);
      } else {
        urgency = "Medium";
        indicators.push("Within optimal harvest window");
      }
    }
  } else {
    indicators.push(`Need ${Math.round(expectedDays - daysSincePlanting)} more days for maturity`);
  }

  // Add crop-specific indicators
  indicators.push(...crop.harvestIndicators.slice(0, 2));

  return { ready, confidence: Math.min(95, confidence), indicators, urgency };
}
