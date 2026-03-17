"use client";

import { useState, useCallback } from "react";
import type { SensorData, WeatherData, SoilType, PlantAdvice, DiseaseDetection, Language } from "@/types";
import { generateAIResponse, generatePlantAdvice } from "@/lib/aiEngine";
import { calculateFertilizer, calculateFieldFromDimensions } from "@/lib/fertilizerEngine";
import { marketData, analyzeMarket, getCurrentBDSeason } from "@/lib/marketData";

const WMO_CODES: Record<number, string> = {
  0: "Clear sky", 1: "Mainly clear", 2: "Partly cloudy", 3: "Overcast",
  45: "Foggy", 48: "Icy fog", 51: "Light drizzle", 53: "Moderate drizzle",
  55: "Heavy drizzle", 61: "Slight rain", 63: "Moderate rain", 65: "Heavy rain",
  71: "Slight snow", 73: "Moderate snow", 75: "Heavy snow",
  80: "Slight showers", 81: "Moderate showers", 82: "Violent showers",
  95: "Thunderstorm", 96: "Thunderstorm with hail", 99: "Heavy thunderstorm",
};

function getWeatherIcon(code: number): string {
  if (code === 0) return "☀️";
  if (code <= 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code <= 48) return "🌫️";
  if (code <= 55) return "🌦️";
  if (code <= 65) return "🌧️";
  if (code <= 75) return "🌨️";
  if (code <= 82) return "⛈️";
  return "⛈️";
}

function randomInRange(min: number, max: number, decimals = 1): number {
  return parseFloat((Math.random() * (max - min) + min).toFixed(decimals));
}

let baseTemp = 28;
let baseHumid = 65;
let baseMoisture = 512;
let basePH = 6.5;
let baseN = 35;
let baseP = 25;
let baseK = 180;

export function useApi() {
  const [loading, setLoading] = useState(false);

  const getSensorData = useCallback(async (): Promise<{ success: boolean; data?: SensorData; error?: string }> => {
    setLoading(true);
    try {
      baseTemp += randomInRange(-0.5, 0.5);
      baseHumid += randomInRange(-1, 1);
      baseMoisture += randomInRange(-20, 20);
      basePH += randomInRange(-0.05, 0.05);
      baseN += randomInRange(-1, 1);
      baseP += randomInRange(-0.5, 0.5);
      baseK += randomInRange(-2, 2);
      
      baseTemp = Math.max(10, Math.min(45, baseTemp));
      baseHumid = Math.max(20, Math.min(100, baseHumid));
      baseMoisture = Math.max(0, Math.min(1023, baseMoisture));
      basePH = Math.max(3.5, Math.min(9.0, basePH));
      baseN = Math.max(0, Math.min(100, baseN));
      baseP = Math.max(0, Math.min(80, baseP));
      baseK = Math.max(50, Math.min(400, baseK));

      const moisturePercent = 100 - (baseMoisture / 1023) * 100;

      const sensorData: SensorData = {
        temperature: parseFloat(baseTemp.toFixed(1)),
        humidity: parseFloat(baseHumid.toFixed(1)),
        soilMoisture: parseFloat(baseMoisture.toFixed(0)),
        soilMoisturePercent: parseFloat(moisturePercent.toFixed(1)),
        ph: parseFloat(basePH.toFixed(2)),
        nitrogen: parseFloat(baseN.toFixed(1)),
        phosphorus: parseFloat(baseP.toFixed(1)),
        potassium: parseFloat(baseK.toFixed(0)),
        light: randomInRange(2000, 80000, 0),
        timestamp: new Date(),
      };

      return { success: true, data: sensorData };
    } catch {
      return { success: false, error: "Failed to get sensor data" };
    } finally {
      setLoading(false);
    }
  }, []);

  const getWeather = useCallback(async (lat = "23.8103", lon = "90.4125", location = "Dhaka, Bangladesh"): Promise<{ success: boolean; data?: WeatherData; error?: string }> => {
    setLoading(true);
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,surface_pressure,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=7`;
      
      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather API failed");
      
      const json = await res.json();
      const c = json.current;
      const d = json.daily;

      const forecast = (d.time ?? []).map((date: string, i: number) => ({
        date,
        high: d.temperature_2m_max?.[i] ?? 0,
        low: d.temperature_2m_min?.[i] ?? 0,
        description: WMO_CODES[d.weather_code?.[i] ?? 0] ?? "Unknown",
        icon: getWeatherIcon(d.weather_code?.[i] ?? 0),
      }));

      const weather: WeatherData = {
        temperature: c.temperature_2m ?? 0,
        humidity: c.relative_humidity_2m ?? 0,
        description: WMO_CODES[c.weather_code ?? 0] ?? "Unknown",
        icon: getWeatherIcon(c.weather_code ?? 0),
        windSpeed: c.wind_speed_10m ?? 0,
        pressure: c.surface_pressure ?? 1013,
        uvIndex: c.uv_index ?? 0,
        feelsLike: c.apparent_temperature ?? 0,
        location,
        forecast,
      };

      return { success: true, data: weather };
    } catch {
      const mockWeather: WeatherData = {
        temperature: 30, humidity: 72, description: "Partly cloudy",
        icon: "🌤️", windSpeed: 14, pressure: 1012, uvIndex: 6,
        feelsLike: 34, location,
        forecast: Array.from({ length: 7 }, (_, i) => ({
          date: new Date(Date.now() + i * 86400000).toISOString().split("T")[0],
          high: 30 + Math.random() * 5, low: 22 + Math.random() * 3,
          description: "Partly cloudy", icon: "🌤️",
        })),
      };
      return { success: true, data: mockWeather, error: "Using offline data" };
    } finally {
      setLoading(false);
    }
  }, []);

  const getPlantAdvice = useCallback(async (soilType: SoilType, sensorData: SensorData, language: Language = "en"): Promise<{ success: boolean; data?: PlantAdvice; error?: string }> => {
    try {
      const advice = generatePlantAdvice(soilType, sensorData, language);
      return { success: true, data: advice };
    } catch {
      return { success: false, error: "Failed to generate advice" };
    }
  }, []);

  const getAIChat = useCallback(async (message: string, language: Language = "en", soilType?: SoilType, sensorData?: SensorData, systemMode?: string): Promise<{ success: boolean; response?: string; error?: string }> => {
    try {
      const response = generateAIResponse(message, { soilType, sensorData, language, systemMode });
      return { success: true, response };
    } catch {
      return { success: false, error: "AI processing failed" };
    }
  }, []);

  const getDiseaseDetection = useCallback(async (imageBase64?: string, plantType: "rice" | "tree" | "general" = "general"): Promise<{ success: boolean; data?: DiseaseDetection; error?: string }> => {
    try {
      const { DISEASE_DATABASE } = await import("@/lib/soilKnowledge");
      
      const relevantDiseases = DISEASE_DATABASE.filter(d =>
        plantType === "rice"
          ? d.affectsPlants.some(p => p.toLowerCase().includes("rice"))
          : plantType === "tree"
          ? d.affectsPlants.some(p => !["Rice", "Wheat"].includes(p))
          : true
      );

      const numDetected = Math.floor(Math.random() * 2);
      const diseases = relevantDiseases.slice(0, numDetected).map(d => ({
        name: d.name,
        nameBn: d.nameBn,
        confidence: parseFloat((60 + Math.random() * 35).toFixed(1)),
        severity: d.severity,
        affectedArea: parseFloat((5 + Math.random() * 30).toFixed(1)),
        treatment: d.treatment,
        treatmentBn: d.treatmentBn,
        preventionTips: d.prevention,
        medicines: d.medicines,
      }));

      const affectedZones = diseases.map((d, i) => ({
        x: 10 + i * 30 + Math.random() * 20,
        y: 10 + Math.random() * 40,
        width: 15 + Math.random() * 20,
        height: 10 + Math.random() * 15,
        disease: d.name,
        severity: d.severity,
      }));

      const healthyPct = diseases.length === 0 ? 95 + Math.random() * 5 : 100 - diseases.reduce((a, d) => a + d.affectedArea, 0);

      const result: DiseaseDetection = {
        detected: diseases.length > 0,
        diseases,
        healthyPercentage: Math.max(0, parseFloat(healthyPct.toFixed(1))),
        affectedZones,
        timestamp: new Date(),
      };

      return { success: true, data: result };
    } catch {
      return { success: false, error: "Detection failed" };
    }
  }, []);

  const getFertilizerCalc = useCallback(async (soilType: SoilType, sensorData: SensorData, cropName: string, fieldLength: number, fieldWidth: number, fieldUnit: string) => {
    try {
      const fieldDims = calculateFieldFromDimensions(fieldLength, fieldWidth, fieldUnit);
      const field = {
        length: fieldLength,
        width: fieldWidth,
        unit: fieldUnit as "meters" | "feet" | "acres" | "bigha" | "katha",
        areaM2: fieldDims.areaM2,
        areaAcres: fieldDims.areaAcres,
        areaBigha: fieldDims.areaBigha,
      };

      const result = calculateFertilizer({ soilType, sensorData, field, cropName });
      return { success: true, data: result, field };
    } catch {
      return { success: false, error: "Calculation failed" };
    }
  }, []);

  const getMarketAnalysis = useCallback(async (fieldBigha = 1, cropName?: string) => {
    try {
      const currentSeason = getCurrentBDSeason();

      if (cropName) {
        const crop = marketData.find(c =>
          c.name.toLowerCase() === cropName.toLowerCase() ||
          c.nameBn === cropName
        );
        if (!crop) return { success: false, error: "Crop not found" };
        
        const data = analyzeMarket(crop, fieldBigha);
        return { success: true, data, currentSeason };
      }

      const topCrops = marketData.slice(0, 5).map(c => analyzeMarket(c, fieldBigha));
      const allCrops = marketData.map(c => analyzeMarket(c, fieldBigha));

      return {
        success: true,
        currentSeason,
        topCropsNow: topCrops,
        allCrops,
        fieldBigha,
      };
    } catch {
      return { success: false, error: "Market analysis failed" };
    }
  }, []);

  return {
    loading,
    getSensorData,
    getWeather,
    getPlantAdvice,
    getAIChat,
    getDiseaseDetection,
    getFertilizerCalc,
    getMarketAnalysis,
  };
}
