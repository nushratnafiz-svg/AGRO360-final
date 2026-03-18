"use client";

import { useState, useEffect, useCallback } from "react";
import { Database, Trash2, Download, Upload, Wifi, WifiOff, CheckCircle, AlertCircle, Clock, RefreshCw } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";

interface DataStatus {
  key: string;
  name: string;
  nameBn: string;
  hasData: boolean;
  lastUpdate: string | null;
  size: string;
}

export function DataSyncPanel() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const [isOnline, setIsOnline] = useState(() => {
    if (typeof window === 'undefined') return true;
    return navigator.onLine;
  });
  const [dataList, setDataList] = useState<DataStatus[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  const loadDataStatus = useCallback(() => {
    const items: DataStatus[] = [
      {
        key: "sensor",
        name: "Sensor Data",
        nameBn: "সেন্সর ডেটা",
        hasData: !!state.sensorData,
        lastUpdate: state.sensorData?.timestamp ? new Date(state.sensorData.timestamp).toISOString() : null,
        size: state.sensorData ? "~2 KB" : "0 KB",
      },
      {
        key: "weather",
        name: "Weather Data",
        nameBn: "আবহাওয়া ডেটা",
        hasData: !!state.weather,
        lastUpdate: state.weather ? new Date().toISOString() : null,
        size: state.weather ? "~3 KB" : "0 KB",
      },
      {
        key: "soil",
        name: "Soil Analysis",
        nameBn: "মাটি বিশ্লেষণ",
        hasData: !!state.soilAnalysis,
        lastUpdate: state.soilAnalysis?.timestamp ? new Date(state.soilAnalysis.timestamp).toISOString() : null,
        size: state.soilAnalysis ? "~1 KB" : "0 KB",
      },
      {
        key: "disease",
        name: "Disease Records",
        nameBn: "রোগ রেকর্ড",
        hasData: !!state.diseaseDetection,
        lastUpdate: state.diseaseDetection?.timestamp ? new Date(state.diseaseDetection.timestamp).toISOString() : null,
        size: state.diseaseDetection ? "~2 KB" : "0 KB",
      },
      {
        key: "market",
        name: "Market Data",
        nameBn: "বাজার ডেটা",
        hasData: !!(state.marketAnalysis && state.marketAnalysis.length > 0),
        lastUpdate: null,
        size: state.marketAnalysis ? `~${(state.marketAnalysis.length * 0.5).toFixed(1)} KB` : "0 KB",
      },
      {
        key: "chat",
        name: "Chat History",
        nameBn: "চ্যাট ইতিহাস",
        hasData: state.chatMessages.length > 0,
        lastUpdate: state.chatMessages.length > 0 
          ? new Date(state.chatMessages[state.chatMessages.length - 1].timestamp).toISOString() 
          : null,
        size: `~${(state.chatMessages.length * 0.3).toFixed(1)} KB`,
      },
    ];
    setDataList(items);
  }, [state.sensorData, state.weather, state.soilAnalysis, state.diseaseDetection, state.marketAnalysis, state.chatMessages]);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    const timer = setTimeout(() => {
      loadDataStatus();
    }, 0);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [loadDataStatus]);

  const syncToDevice = async () => {
    setIsSyncing(true);
    
    // Save all current state to localStorage
    if (state.sensorData) localStorage.setItem("agriai_sensor_data", JSON.stringify(state.sensorData));
    if (state.weather) localStorage.setItem("agriai_weather_data", JSON.stringify(state.weather));
    if (state.soilAnalysis) localStorage.setItem("agriai_soil_analysis", JSON.stringify(state.soilAnalysis));
    if (state.diseaseDetection) localStorage.setItem("agriai_disease_detection", JSON.stringify(state.diseaseDetection));
    if (state.marketAnalysis) localStorage.setItem("agriai_market_data", JSON.stringify(state.marketAnalysis));
    
    localStorage.setItem("agriai_last_sync", new Date().toISOString());
    localStorage.setItem("agriai_settings", JSON.stringify(state.settings));
    
    setTimeout(() => setIsSyncing(false), 1000);
  };

  const loadFromDevice = () => {
    try {
      const sensorData = localStorage.getItem("agriai_sensor_data");
      if (sensorData) {
        dispatch({ type: "SET_SENSOR_DATA", payload: JSON.parse(sensorData) });
      }
      
      const weatherData = localStorage.getItem("agriai_weather_data");
      if (weatherData) {
        dispatch({ type: "SET_WEATHER", payload: JSON.parse(weatherData) });
      }
      
      const soilData = localStorage.getItem("agriai_soil_analysis");
      if (soilData) {
        dispatch({ type: "SET_SOIL_ANALYSIS", payload: JSON.parse(soilData) });
      }
      
      const diseaseData = localStorage.getItem("agriai_disease_detection");
      if (diseaseData) {
        dispatch({ type: "SET_DISEASE_DETECTION", payload: JSON.parse(diseaseData) });
      }
      
      const settings = localStorage.getItem("agriai_settings");
      if (settings) {
        dispatch({ type: "SET_SETTINGS", payload: JSON.parse(settings) });
      }
      
      alert(lang === "bn" ? "ডেটা লোড হয়েছে!" : "Data loaded!");
    } catch (e) {
      console.error("Failed to load data", e);
      alert(lang === "bn" ? "ডেটা লোড ব্যর্থ" : "Failed to load data");
    }
  };

  const clearAllData = () => {
    if (confirm(lang === "bn" ? "সব ডেটা মুছে ফেলবেন?" : "Delete all saved data?")) {
      localStorage.removeItem("agriai_sensor_data");
      localStorage.removeItem("agriai_weather_data");
      localStorage.removeItem("agriai_soil_analysis");
      localStorage.removeItem("agriai_disease_detection");
      localStorage.removeItem("agriai_market_data");
      localStorage.removeItem("agriai_chat_history");
      localStorage.removeItem("agriai_last_sync");
      loadDataStatus();
    }
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return lang === "bn" ? "কখনো না" : "Never";
    const date = new Date(dateStr);
    return date.toLocaleString(lang === "bn" ? "bn-BD" : "en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          <Database size={16} className="text-blue-400" />
          {lang === "bn" ? "ডেটা সিঙ্ক" : "Data Sync"}
        </h3>
        <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-xs ${
          isOnline ? "bg-green-900/30 text-green-400" : "bg-orange-900/30 text-orange-400"
        }`}>
          {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
          {isOnline ? (lang === "bn" ? "অনলাইন" : "Online") : (lang === "bn" ? "অফলাইন" : "Offline")}
        </div>
      </div>

      {/* Data list */}
      <div className="space-y-2">
        {dataList.map((item) => (
          <div key={item.key} className="flex items-center justify-between bg-slate-800 rounded-lg p-3">
            <div className="flex items-center gap-3">
              {item.hasData ? (
                <CheckCircle size={16} className="text-green-400" />
              ) : (
                <AlertCircle size={16} className="text-slate-500" />
              )}
              <div>
                <div className="text-sm text-slate-200">{lang === "bn" ? item.nameBn : item.name}</div>
                <div className="text-xs text-slate-500 flex items-center gap-1">
                  <Clock size={10} />
                  {formatDate(item.lastUpdate)}
                </div>
              </div>
            </div>
            <div className="text-xs text-slate-500">{item.size}</div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="flex gap-2">
        <button
          onClick={syncToDevice}
          disabled={isSyncing || !isOnline}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 rounded-lg text-sm transition"
        >
          <Download size={14} className={isSyncing ? "animate-spin" : ""} />
          {lang === "bn" ? "ডাউনলোড" : "Download"}
        </button>
        <button
          onClick={loadFromDevice}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-sm transition"
        >
          <Upload size={14} />
          {lang === "bn" ? "আপলোড" : "Load"}
        </button>
        <button
          onClick={clearAllData}
          className="flex items-center justify-center gap-2 px-3 py-2 bg-red-900/30 hover:bg-red-900/50 border border-red-500/30 rounded-lg text-sm text-red-400 transition"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Last sync */}
      <div className="text-xs text-slate-500 text-center">
        {lang === "bn" ? "সর্বশেষ সিঙ্ক: " : "Last sync: "}
        {localStorage.getItem("agriai_last_sync") 
          ? formatDate(localStorage.getItem("agriai_last_sync"))
          : (lang === "bn" ? "কখনো না" : "Never")}
      </div>
    </div>
  );
}
