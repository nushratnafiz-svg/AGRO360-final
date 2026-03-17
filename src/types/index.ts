// ============================
// AgriAI - Type Definitions
// ============================

export type Language = "en" | "bn" | "hi";

export type SystemMode = "soil_detection" | "plant_monitoring" | "harvest";

export interface SensorData {
  temperature: number;
  humidity: number;
  soilMoisture: number;
  soilMoisturePercent: number;
  ph: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  light: number;
  timestamp: Date;
}

export interface WeatherData {
  temperature: number;
  humidity: number;
  description: string;
  icon: string;
  windSpeed: number;
  pressure: number;
  uvIndex: number;
  feelsLike: number;
  location: string;
  forecast: WeatherForecast[];
}

export interface WeatherForecast {
  date: string;
  high: number;
  low: number;
  description: string;
  icon: string;
}

export type SoilType =
  | "Clay"
  | "Sandy"
  | "Loamy"
  | "Silty"
  | "Peaty"
  | "Chalky"
  | "Unknown";

export interface SoilAnalysis {
  type: SoilType;
  confidence: number;
  ph: number;
  nutrients: {
    nitrogen: "Low" | "Medium" | "High";
    phosphorus: "Low" | "Medium" | "High";
    potassium: "Low" | "Medium" | "High";
  };
  characteristics: string[];
  imageSource: "camera" | "sensor" | "combined";
  timestamp: Date;
}

export interface PlantAdvice {
  recommendedPlants: PlantRecommendation[];
  seasonalAdvice: string;
  soilPreparation: string[];
  wateringSchedule: string;
  generalTips: string[];
}

export interface PlantRecommendation {
  name: string;
  nameBn?: string;
  suitability: number; // 0-100
  season: string;
  growthPeriod: string;
  yieldEstimate: string;
  icon: string;
}

export interface FertilizerAdvice {
  primary: FertilizerRecommendation;
  secondary: FertilizerRecommendation[];
  applicationSchedule: ApplicationSchedule[];
  totalCost: number;
  notes: string[];
}

export interface FertilizerRecommendation {
  name: string;
  nameBn?: string;
  type: "organic" | "inorganic" | "bio";
  amount: number; // kg per unit area
  unit: string;
  frequency: string;
  method: string;
  nutrientContent: string;
  price: number; // per kg
}

export interface ApplicationSchedule {
  week: number;
  fertilizer: string;
  amount: number;
  method: string;
  notes: string;
}

export interface FieldMeasurement {
  length: number;
  width: number;
  unit: "meters" | "feet" | "acres" | "bigha" | "katha";
  areaM2: number;
  areaAcres: number;
  areaBigha: number;
}

export interface DiseaseDetection {
  detected: boolean;
  diseases: Disease[];
  healthyPercentage: number;
  affectedZones: AffectedZone[];
  timestamp: Date;
}

export interface Disease {
  name: string;
  nameBn?: string;
  confidence: number;
  severity: "Low" | "Medium" | "High" | "Critical";
  affectedArea: number; // percentage
  treatment: string[];
  treatmentBn?: string[];
  preventionTips: string[];
  medicines: string[];
}

export interface AffectedZone {
  x: number; // percentage from left
  y: number; // percentage from top
  width: number;
  height: number;
  disease: string;
  severity: "Low" | "Medium" | "High" | "Critical";
}

export type ModelType = "soil" | "rice_disease" | "tree_disease";

export interface LoadedModel {
  type: ModelType;
  name: string;
  path: string;
  loaded: boolean;
  accuracy?: number;
  classes?: string[];
  size?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  context?: string;
}

export interface ArduinoConnection {
  connected: boolean;
  port: string;
  baudRate: number;
  lastData: Date | null;
  error: string | null;
}

export interface AppSettings {
  language: Language;
  arduinoPort: string;
  arduinoBaudRate: number;
  weatherApiKey: string;
  weatherLocation: string;
  autoRefreshInterval: number; // seconds
  cameraId: number;
  aiModel: string;
  darkMode: boolean;
  notifications: boolean;
  fieldBigha: number;
  selectedCrop: string;
}

// ---- Scene Detection ----
export type SceneType = "soil_only" | "seedling" | "growing" | "flowering" | "ready_harvest" | "unknown";

export interface SceneDetection {
  scene: SceneType;
  confidence: number;
  greenCoverage: number;   // 0-100% green pixels
  suggestedMode: SystemMode;
  message: string;
  messageBn: string;
  timestamp: Date;
}

// ---- Crop Diary Entry ----
export interface CropDiaryEntry {
  id: string;
  date: Date;
  cropName: string;
  stage: string;
  notes: string;
  imageThumb?: string;
  sensorSnapshot?: Pick<SensorData, "temperature"|"humidity"|"soilMoisturePercent"|"ph">;
}

// ---- Harvest Alert ----
export interface HarvestAlert {
  cropName: string;
  daysSincePlanting: number;
  indicators: string[];
  confidence: number;
  urgency: "Low" | "Medium" | "High";
  timestamp: Date;
}
