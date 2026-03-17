"use client";
// ============================
// AgriAI - Global App Store
// Uses React Context + useReducer
// ============================

import React, { createContext, useContext, useReducer } from "react";
import type {
  SensorData, WeatherData, SoilAnalysis, PlantAdvice,
  FertilizerAdvice, DiseaseDetection, LoadedModel,
  ChatMessage, AppSettings, SystemMode,
  SceneDetection, CropDiaryEntry, HarvestAlert,
} from "@/types";
import type { MarketAnalysis } from "@/lib/marketData";

interface Notification {
  id: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
}

export interface AppState {
  sensorData: SensorData | null;
  sensorHistory: SensorData[];
  weather: WeatherData | null;
  soilAnalysis: SoilAnalysis | null;
  plantAdvice: PlantAdvice | null;
  fertilizerAdvice: FertilizerAdvice | null;
  diseaseDetection: DiseaseDetection | null;
  loadedModels: LoadedModel[];
  chatMessages: ChatMessage[];
  settings: AppSettings;
  systemMode: SystemMode;
  isArduinoConnected: boolean;
  arduinoPort: string;
  isCameraActive: boolean;
  activeTab: string;
  isLoading: Record<string, boolean>;
  notifications: Notification[];
  // New
  marketAnalysis: MarketAnalysis[] | null;
  sceneDetection: SceneDetection | null;
  cropDiary: CropDiaryEntry[];
  harvestAlert: HarvestAlert | null;
  plantingDaysSince: number | null;
  activeCropName: string | null;
}

type Action =
  | { type: "SET_SENSOR_DATA"; payload: SensorData }
  | { type: "SET_WEATHER"; payload: WeatherData }
  | { type: "SET_SOIL_ANALYSIS"; payload: SoilAnalysis }
  | { type: "SET_PLANT_ADVICE"; payload: PlantAdvice }
  | { type: "SET_FERTILIZER_ADVICE"; payload: FertilizerAdvice }
  | { type: "SET_DISEASE_DETECTION"; payload: DiseaseDetection }
  | { type: "SET_MODEL"; payload: LoadedModel }
  | { type: "ADD_CHAT_MESSAGE"; payload: ChatMessage }
  | { type: "CLEAR_CHAT" }
  | { type: "SET_SETTINGS"; payload: Partial<AppSettings> }
  | { type: "SET_SYSTEM_MODE"; payload: SystemMode }
  | { type: "SET_ARDUINO_CONNECTED"; payload: { connected: boolean; port: string } }
  | { type: "SET_CAMERA_ACTIVE"; payload: boolean }
  | { type: "SET_ACTIVE_TAB"; payload: string }
  | { type: "SET_LOADING"; payload: { key: string; value: boolean } }
  | { type: "ADD_NOTIFICATION"; payload: Notification }
  | { type: "REMOVE_NOTIFICATION"; payload: string }
  | { type: "SET_MARKET_ANALYSIS"; payload: MarketAnalysis[] }
  | { type: "SET_SCENE_DETECTION"; payload: SceneDetection }
  | { type: "ADD_CROP_DIARY"; payload: CropDiaryEntry }
  | { type: "DELETE_CROP_DIARY"; payload: string }
  | { type: "SET_HARVEST_ALERT"; payload: HarvestAlert | null }
  | { type: "SET_PLANTING_DAYS"; payload: number | null }
  | { type: "SET_ACTIVE_CROP"; payload: string | null };

const defaultSettings: AppSettings = {
  language: "en",
  arduinoPort: "COM3",
  arduinoBaudRate: 9600,
  weatherApiKey: "",
  weatherLocation: "Dhaka, Bangladesh",
  autoRefreshInterval: 5,
  cameraId: 0,
  aiModel: "built-in",
  darkMode: true,
  notifications: true,
  fieldBigha: 1,
  selectedCrop: "Rice",
};

const initialState: AppState = {
  sensorData: null,
  sensorHistory: [],
  weather: null,
  soilAnalysis: null,
  plantAdvice: null,
  fertilizerAdvice: null,
  diseaseDetection: null,
  loadedModels: [
    { type: "soil", name: "Soil Type Detector", path: "", loaded: false },
    { type: "rice_disease", name: "Rice Disease Detector", path: "", loaded: false },
    { type: "tree_disease", name: "Tree Disease Detector", path: "", loaded: false },
  ],
  chatMessages: [],
  settings: defaultSettings,
  systemMode: "soil_detection",
  isArduinoConnected: false,
  arduinoPort: "",
  isCameraActive: false,
  activeTab: "dashboard",
  isLoading: {},
  notifications: [],
  marketAnalysis: null,
  sceneDetection: null,
  cropDiary: [],
  harvestAlert: null,
  plantingDaysSince: null,
  activeCropName: null,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_SENSOR_DATA":
      return {
        ...state,
        sensorData: action.payload,
        sensorHistory: [...state.sensorHistory.slice(-49), action.payload],
      };
    case "SET_WEATHER":
      return { ...state, weather: action.payload };
    case "SET_SOIL_ANALYSIS":
      return { ...state, soilAnalysis: action.payload };
    case "SET_PLANT_ADVICE":
      return { ...state, plantAdvice: action.payload };
    case "SET_FERTILIZER_ADVICE":
      return { ...state, fertilizerAdvice: action.payload };
    case "SET_DISEASE_DETECTION":
      return { ...state, diseaseDetection: action.payload };
    case "SET_MODEL":
      return {
        ...state,
        loadedModels: state.loadedModels.map(m =>
          m.type === action.payload.type ? action.payload : m
        ),
      };
    case "ADD_CHAT_MESSAGE":
      return { ...state, chatMessages: [...state.chatMessages, action.payload] };
    case "CLEAR_CHAT":
      return { ...state, chatMessages: [] };
    case "SET_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case "SET_SYSTEM_MODE":
      return { ...state, systemMode: action.payload };
    case "SET_ARDUINO_CONNECTED":
      return { ...state, isArduinoConnected: action.payload.connected, arduinoPort: action.payload.port };
    case "SET_CAMERA_ACTIVE":
      return { ...state, isCameraActive: action.payload };
    case "SET_ACTIVE_TAB":
      return { ...state, activeTab: action.payload };
    case "SET_LOADING":
      return { ...state, isLoading: { ...state.isLoading, [action.payload.key]: action.payload.value } };
    case "ADD_NOTIFICATION":
      return { ...state, notifications: [...state.notifications.slice(-4), action.payload] };
    case "REMOVE_NOTIFICATION":
      return { ...state, notifications: state.notifications.filter(n => n.id !== action.payload) };
    case "SET_MARKET_ANALYSIS":
      return { ...state, marketAnalysis: action.payload };
    case "SET_SCENE_DETECTION":
      return { ...state, sceneDetection: action.payload };
    case "ADD_CROP_DIARY":
      return { ...state, cropDiary: [...state.cropDiary, action.payload] };
    case "DELETE_CROP_DIARY":
      return { ...state, cropDiary: state.cropDiary.filter(e => e.id !== action.payload) };
    case "SET_HARVEST_ALERT":
      return { ...state, harvestAlert: action.payload };
    case "SET_PLANTING_DAYS":
      return { ...state, plantingDaysSince: action.payload };
    case "SET_ACTIVE_CROP":
      return { ...state, activeCropName: action.payload };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

export const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return React.createElement(AppContext.Provider, { value: { state, dispatch } }, children);
}

export function useAppStore() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppStore must be used within AppProvider");
  return ctx;
}
