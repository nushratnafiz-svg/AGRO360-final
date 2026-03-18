"use client";

import { useState, useEffect } from "react";
import { Bell, AlertTriangle, CloudRain, Wind, Thermometer, Droplets, CheckCircle, Clock, MapPin } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";

interface WeatherAlert {
  id: string;
  type: "storm" | "flood" | "drought" | "heat" | "cold" | "rain";
  severity: "low" | "medium" | "high";
  title: string;
  titleHi: string;
  titleBn: string;
  message: string;
  messageHi: string;
  messageBn: string;
  icon: string;
  timestamp: Date;
  acknowledged: boolean;
}

export function WeatherAlerts() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const isEn = lang === "en";
  const isHi = lang === "hi";
  
  const [alerts, setAlerts] = useState<WeatherAlert[]>(() => {
    if (typeof window === 'undefined') return [];
    const saved = localStorage.getItem("agriai_weather_alerts");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });
  const [enabled, setEnabled] = useState(() => {
    if (typeof window === 'undefined') return true;
    const saved = localStorage.getItem("agriai_alerts_enabled");
    if (saved !== null) {
      try {
        return JSON.parse(saved);
      } catch {
        return true;
      }
    }
    return true;
  });

  const generateSampleAlerts = () => {
    const sampleAlerts: WeatherAlert[] = [];
    const weather = state.weather;
    const sensor = state.sensorData;
    
    if (weather) {
      if (weather.description.toLowerCase().includes("rain") || weather.description.toLowerCase().includes("shower")) {
        sampleAlerts.push({
          id: Date.now().toString(),
          type: "rain",
          severity: "medium",
          title: "Rain Expected",
          titleHi: "बारिश की संभावना",
          titleBn: "বৃষ্টির সম্ভাবনা",
          message: "Light to moderate rain expected. Avoid fertilizer application today.",
          messageHi: "हल्की से मध्यम बारिश की उम्मीद। आज उर्वरक लगाने से बचें।",
          messageBn: "হালকা থেকে মাঝারি বৃষ্টির সম্ভাবনা। আজ সার দেওয়া এড়িয়ে চলুন।",
          icon: "🌧️",
          timestamp: new Date(),
          acknowledged: false,
        });
      }
      
      if (weather.windSpeed > 30) {
        sampleAlerts.push({
          id: Date.now().toString(),
          type: "storm",
          severity: "high",
          title: "High Wind Warning",
          titleHi: "तेज हवा की चेतावनी",
          titleBn: "শক্তিশালী বাতাসের সতর্কতা",
          message: `Strong winds of ${weather.windSpeed} km/h expected. Secure loose items and avoid spraying.`,
          messageHi: `${weather.windSpeed} किमी/घंटा की तेज हवा की उम्मीद। ढीली चीज़ों को सुरक्षित करें और स्प्रे से बचें।`,
          messageBn: `${weather.windSpeed} কিমি/ঘণ্টা শক্তিশালী বাতাসের সম্ভাবনা। শক্ত জিনিস নিরাপদ করুন এবং স্প্রে এড়িয়ে চলুন।`,
          icon: "💨",
          timestamp: new Date(),
          acknowledged: false,
        });
      }
    }
    
    if (sensor) {
      if (sensor.temperature > 40) {
        sampleAlerts.push({
          id: Date.now().toString(),
          type: "heat",
          severity: "high",
          title: "Extreme Heat Warning",
          titleHi: "अत्यधिक गर्मी की चेतावनী",
          titleBn: "চরম তাপমাত্রার সতর্কতা",
          message: `Temperature is ${sensor.temperature}°C! Provide extra irrigation and avoid working during peak hours.`,
          messageHi: `तापमान ${sensor.temperature}°C है! अतिरिक्त सिंचाई करें और पीक घंटों में काम करने से बचें।`,
          messageBn: `তাপমাত্রা ${sensor.temperature}°C! অতিরিক্ত সেচ দিন এবং দুপুরের সময় কাজ এড়িয়ে চলুন।`,
          icon: "🔥",
          timestamp: new Date(),
          acknowledged: false,
        });
      }
      
      if (sensor.soilMoisturePercent < 20) {
        sampleAlerts.push({
          id: Date.now().toString(),
          type: "drought",
          severity: "medium",
          title: "Low Soil Moisture",
          titleHi: "कम मिट्टी नमी",
          titleBn: "মাটিতে কম আর্দ্রতা",
          message: `Soil moisture at ${sensor.soilMoisturePercent}%. Immediate irrigation recommended.`,
          messageHi: `मिट्टी की नमी ${sensor.soilMoisturePercent}% पर है। तुरंत सिंचाई की सिफारिश।`,
          messageBn: `মাটির আর্দ্রতা ${sensor.soilMoisturePercent}%। তাৎক্ষণিক সেচের পরামর্শ।`,
          icon: "🏜️",
          timestamp: new Date(),
          acknowledged: false,
        });
      }
    }
    
    setAlerts(sampleAlerts);
    localStorage.setItem("agriai_weather_alerts", JSON.stringify(sampleAlerts));
  };

  useEffect(() => {
    if (alerts.length === 0) {
      const timer = setTimeout(() => {
        generateSampleAlerts();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [alerts.length, generateSampleAlerts]);

  useEffect(() => {
    localStorage.setItem("agriai_alerts_enabled", JSON.stringify(enabled));
  }, [enabled]);

  const acknowledgeAlert = (id: string) => {
    const updated = alerts.map(a => 
      a.id === id ? { ...a, acknowledged: true } : a
    );
    setAlerts(updated);
    localStorage.setItem("agriai_weather_alerts", JSON.stringify(updated));
  };

  const severityColor = (sev: string) => {
    if (sev === "high") return "bg-red-900/30 border-red-500/50 text-red-300";
    if (sev === "medium") return "bg-yellow-900/30 border-yellow-500/50 text-yellow-300";
    return "bg-blue-900/30 border-blue-500/50 text-blue-300";
  };

  const unacknowledged = alerts.filter(a => !a.acknowledged);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell size={18} className="text-yellow-400" />
          <h3 className="font-bold text-slate-100">
            {isEn ? "Weather Alerts" : isHi ? "मौसम अलर्ट" : "আবহাওয়া সতর্কতা"}
          </h3>
          {unacknowledged.length > 0 && (
            <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
              {unacknowledged.length}
            </span>
          )}
        </div>
        
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={enabled}
            onChange={e => setEnabled(e.target.checked)}
            className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-500"
          />
          <span className="text-xs text-slate-400">
            {isEn ? "Enable" : isHi ? "सक्षम" : "সক্রিয়"}
          </span>
        </label>
      </div>

      {/* Alerts List */}
      <div className="max-h-[400px] overflow-y-auto">
        {alerts.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <CheckCircle size={32} className="mx-auto mb-2 text-green-500" />
            <p>{isEn ? "No alerts" : isHi ? "कोई अलर्ट नहीं" : "কোনো সতর্কতা নেই"}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {alerts.map(alert => (
              <div
                key={alert.id}
                className={`p-4 ${alert.acknowledged ? "opacity-50" : ""} ${severityColor(alert.severity)}`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{alert.icon}</span>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-white">
                        {isEn ? alert.title : isHi ? alert.titleHi : alert.titleBn}
                      </h4>
                      {!alert.acknowledged && (
                        <button
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="text-xs text-slate-400 hover:text-white"
                        >
                          {isEn ? "Mark read" : isHi ? "पढ़ा हुआ" : "পড়া হয়েছে"}
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-slate-300 mt-1">
                      {isEn ? alert.message : isHi ? alert.messageHi : alert.messageBn}
                    </p>
                    <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                      <Clock size={12} />
                      {new Date(alert.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Generate Button */}
      <div className="p-4 border-t border-slate-700">
        <button
          onClick={generateSampleAlerts}
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-sm transition"
        >
          {isEn ? "Check Weather & Generate Alerts" : isHi ? "मौसम जांचें और अलर्ट बनाएं" : "আবহাওয়া পরীক্ষা করুন"}
        </button>
      </div>
    </div>
  );
}
