"use client";

import { useState, useEffect } from "react";
import { Wifi, WifiOff, RefreshCw, Download, Clock } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";

export function ConnectivityIndicator() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const [isOnline, setIsOnline] = useState(() => {
    if (typeof window === 'undefined') return true;
    return navigator.onLine;
  });
  const [lastSync, setLastSync] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem("agriai_last_sync");
  });
  const [isSyncing, setIsSyncing] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const syncData = async () => {
    if (!isOnline || isSyncing) return;
    
    setIsSyncing(true);
    
    // Save current data to localStorage
    if (state.sensorData) {
      localStorage.setItem("agriai_sensor_data", JSON.stringify(state.sensorData));
    }
    if (state.weather) {
      localStorage.setItem("agriai_weather_data", JSON.stringify(state.weather));
    }
    if (state.soilAnalysis) {
      localStorage.setItem("agriai_soil_analysis", JSON.stringify(state.soilAnalysis));
    }
    if (state.diseaseDetection) {
      localStorage.setItem("agriai_disease_detection", JSON.stringify(state.diseaseDetection));
    }
    
    const now = new Date().toISOString();
    localStorage.setItem("agriai_last_sync", now);
    setLastSync(now);
    
    setTimeout(() => setIsSyncing(false), 1000);
  };

  const formatLastSync = (dateStr: string | null) => {
    if (!dateStr) return lang === "bn" ? "কখনো সিঙ্ক হয়নি" : "Never synced";
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return lang === "bn" ? "এখনই" : "Just now";
    if (diffMins < 60) return lang === "bn" ? `${diffMins} মিনিট আগে` : `${diffMins}m ago`;
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return lang === "bn" ? `${diffHours} ঘণ্টা আগে` : `${diffHours}h ago`;
    return lang === "bn" ? `${Math.floor(diffHours / 24)} দিন আগে` : `${Math.floor(diffHours / 24)}d ago`;
  };

  return (
    <div className="flex items-center gap-2">
      {/* Connection status */}
      <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium ${
        isOnline 
          ? "bg-green-900/30 border border-green-500/30 text-green-400" 
          : "bg-orange-900/30 border border-orange-500/30 text-orange-400"
      }`}>
        {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
        {isOnline ? (lang === "bn" ? "অনলাইন" : "Online") : (lang === "bn" ? "অফলাইন" : "Offline")}
      </div>

      {/* Last sync */}
      {lastSync && (
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          <Clock size={12} />
          {formatLastSync(lastSync)}
        </div>
      )}

      {/* Sync button */}
      {isOnline && (
        <button
          onClick={syncData}
          disabled={isSyncing}
          className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-full text-xs text-slate-400 transition disabled:opacity-50"
          title={lang === "bn" ? "ডাউনলোড ও সিঙ্ক" : "Download & Sync"}
        >
          <RefreshCw size={12} className={isSyncing ? "animate-spin" : ""} />
          <Download size={12} />
        </button>
      )}
    </div>
  );
}
