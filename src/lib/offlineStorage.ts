"use client";

import { useEffect, useCallback, useRef } from "react";
import type { SensorData, WeatherData, SoilAnalysis, DiseaseDetection } from "@/types";

interface MarketAnalysisData {
  name: string;
  pricePerKg: number;
  profitRatingOutOf10: number;
  season: string;
}

const STORAGE_KEYS = {
  SENSOR_DATA: "agriai_sensor_data",
  WEATHER_DATA: "agriai_weather_data",
  SOIL_ANALYSIS: "agriai_soil_analysis",
  DISEASE_DETECTION: "agriai_disease_detection",
  MARKET_DATA: "agriai_market_data",
  CHAT_HISTORY: "agriai_chat_history",
  SETTINGS: "agriai_settings",
  LAST_SYNC: "agriai_last_sync",
};

export interface OfflineData {
  sensorData: SensorData | null;
  weatherData: WeatherData | null;
  soilAnalysis: SoilAnalysis | null;
  diseaseDetection: DiseaseDetection | null;
  marketData: MarketAnalysisData[] | null;
  lastSync: string | null;
  isOnline: boolean;
}

export function useOfflineStorage() {
  const isOnlineRef = useRef(true);

  useEffect(() => {
    isOnlineRef.current = navigator.onLine;
    
    const handleOnline = () => { isOnlineRef.current = true; };
    const handleOffline = () => { isOnlineRef.current = false; };
    
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const saveSensorData = useCallback((data: SensorData) => {
    try {
      localStorage.setItem(STORAGE_KEYS.SENSOR_DATA, JSON.stringify(data));
      updateLastSync();
    } catch (e) {
      console.error("Failed to save sensor data", e);
    }
  }, []);

  const getSensorData = useCallback((): SensorData | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SENSOR_DATA);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }, []);

  const saveWeatherData = useCallback((data: WeatherData) => {
    try {
      localStorage.setItem(STORAGE_KEYS.WEATHER_DATA, JSON.stringify(data));
      updateLastSync();
    } catch (e) {
      console.error("Failed to save weather data", e);
    }
  }, []);

  const getWeatherData = useCallback((): WeatherData | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.WEATHER_DATA);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }, []);

  const saveSoilAnalysis = useCallback((data: SoilAnalysis) => {
    try {
      localStorage.setItem(STORAGE_KEYS.SOIL_ANALYSIS, JSON.stringify(data));
      updateLastSync();
    } catch (e) {
      console.error("Failed to save soil analysis", e);
    }
  }, []);

  const getSoilAnalysis = useCallback((): SoilAnalysis | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SOIL_ANALYSIS);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }, []);

  const saveDiseaseDetection = useCallback((data: DiseaseDetection) => {
    try {
      localStorage.setItem(STORAGE_KEYS.DISEASE_DETECTION, JSON.stringify(data));
      updateLastSync();
    } catch (e) {
      console.error("Failed to save disease detection", e);
    }
  }, []);

  const getDiseaseDetection = useCallback((): DiseaseDetection | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.DISEASE_DETECTION);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }, []);

  const saveMarketData = useCallback((data: MarketAnalysisData[]) => {
    try {
      localStorage.setItem(STORAGE_KEYS.MARKET_DATA, JSON.stringify(data));
      updateLastSync();
    } catch (e) {
      console.error("Failed to save market data", e);
    }
  }, []);

  const getMarketData = useCallback((): MarketAnalysisData[] | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.MARKET_DATA);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }, []);

  const saveSettings = useCallback((settings: Record<string, unknown>) => {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error("Failed to save settings", e);
    }
  }, []);

  const getSettings = useCallback((): Record<string, unknown> | null => {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }, []);

  const getLastSync = useCallback((): string | null => {
    return localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
  }, []);

  const isOnline = useCallback((): boolean => {
    return isOnlineRef.current;
  }, []);

  const downloadAllData = useCallback(async (): Promise<OfflineData> => {
    const data: OfflineData = {
      sensorData: getSensorData(),
      weatherData: getWeatherData(),
      soilAnalysis: getSoilAnalysis(),
      diseaseDetection: getDiseaseDetection(),
      marketData: getMarketData(),
      lastSync: getLastSync(),
      isOnline: isOnlineRef.current,
    };
    return data;
  }, [getSensorData, getWeatherData, getSoilAnalysis, getDiseaseDetection, getMarketData, getLastSync]);

  const clearAllData = useCallback(() => {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }, []);

  return {
    saveSensorData,
    getSensorData,
    saveWeatherData,
    getWeatherData,
    saveSoilAnalysis,
    getSoilAnalysis,
    saveDiseaseDetection,
    getDiseaseDetection,
    saveMarketData,
    getMarketData,
    saveSettings,
    getSettings,
    getLastSync,
    isOnline,
    downloadAllData,
    clearAllData,
  };
}

function updateLastSync() {
  localStorage.setItem(STORAGE_KEYS.LAST_SYNC, new Date().toISOString());
}

export default useOfflineStorage;
