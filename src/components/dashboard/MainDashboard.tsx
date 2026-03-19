"use client";

import { useState, useCallback } from "react";
import { Sidebar } from "./Sidebar";
import { ArduinoConnector } from "./ArduinoConnector";
import { SystemModeSelector } from "./SystemModeSelector";
import { NotificationToast } from "./NotificationToast";
import { FarmDiary } from "./FarmDiary";
import { HarvestPrediction } from "./HarvestPrediction";
import { SeasonalAlertsPanel } from "./SeasonalAlertsPanel";
import { SensorPanel } from "@/components/sensors/SensorPanel";
import { WeatherPanel } from "@/components/sensors/WeatherPanel";
import { CameraFeed } from "@/components/camera/CameraFeed";
import { SoilAnalysisPanel } from "@/components/ai/SoilAnalysisPanel";
import { PlantAdvicePanel } from "@/components/ai/PlantAdvicePanel";
import { MarketAnalysisPanel } from "@/components/ai/MarketAnalysisPanel";
import { FertilizerCalculator } from "@/components/ai/FertilizerCalculator";
import { PesticideDatabase } from "@/components/ai/PesticideDatabase";
import { GovernmentSchemes } from "@/components/ai/GovernmentSchemes";
import { WeatherAnalysisPanel } from "@/components/ai/WeatherAnalysisPanel";
import { DiseaseDetectionPanel } from "./DiseaseDetectionPanel";
import { AIChatPanel } from "@/components/chat/AIChatPanel";
import { ModelManager } from "@/components/models/ModelManager";
import { SettingsPanel } from "./SettingsPanel";
import { ConnectivityIndicator } from "@/components/ui/ConnectivityIndicator";
import { WeatherAlerts } from "@/components/ui/WeatherAlerts";
import { MultiFarmManager } from "@/components/ui/MultiFarmManager";
import { ExportReports } from "@/components/ui/ExportReports";
import { PCConnection } from "@/components/ui/PCConnection";
import { VoiceAssistant } from "@/components/ui/VoiceAssistant";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { Activity, AlertTriangle, Leaf } from "lucide-react";

function QuickStats() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const s = state.sensorData;
  const soil = state.soilAnalysis;
  const disease = state.diseaseDetection;

  const stats = [
    {
      label: lang === "bn" ? "তাপমাত্রা" : "Temperature",
      value: s ? `${s.temperature.toFixed(1)}°` : "--",
      icon: "🌡️",
      sub: s ? (s.temperature > 35 ? (lang === "bn" ? "অনেক গরম" : "Too hot") : lang === "bn" ? "স্বাভাবিক" : "Normal") : "",
      color: s && s.temperature > 35 ? "text-red-400" : "text-orange-400",
    },
    {
      label: lang === "bn" ? "মাটির আর্দ্রতা" : "Soil Moisture",
      value: s ? `${s.soilMoisturePercent.toFixed(0)}%` : "--",
      icon: "💧",
      sub: s ? (s.soilMoisturePercent < 30 ? (lang === "bn" ? "শুষ্ক - সেচ দিন" : "Dry - irrigate") : lang === "bn" ? "ভালো" : "Good") : "",
      color: s && s.soilMoisturePercent < 30 ? "text-yellow-400" : "text-blue-400",
    },
    {
      label: lang === "bn" ? "মাটির ধরন" : "Soil Type",
      value: soil?.type ?? "--",
      icon: "🌍",
      sub: soil ? `${soil.confidence.toFixed(0)}% confidence` : lang === "bn" ? "বিশ্লেষণ করুন" : "Run analysis",
      color: "text-yellow-400",
    },
    {
      label: lang === "bn" ? "ফসলের স্বাস্থ্য" : "Crop Health",
      value: disease ? `${disease.healthyPercentage.toFixed(0)}%` : "--",
      icon: disease?.detected ? "⚠️" : "✅",
      sub: disease ? (disease.detected ? `${disease.diseases.length} disease(s)` : lang === "bn" ? "সুস্থ" : "Healthy") : lang === "bn" ? "ক্যামেরা চালু করুন" : "Start camera",
      color: disease?.detected ? "text-red-400" : "text-green-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {stats.map((stat, i) => (
        <div key={i} className="bg-slate-900 border border-slate-700 hover:border-slate-600 rounded-xl p-4 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-xs font-medium">{stat.label}</span>
            <span className="text-xl">{stat.icon}</span>
          </div>
          <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
          <div className="text-slate-500 text-xs mt-0.5">{stat.sub}</div>
        </div>
      ))}
    </div>
  );
}

function DashboardHome() {
  const { state } = useAppStore();
  const lang = state.settings.language;

  return (
    <div className="space-y-4">
      {/* Voice Assistant */}
      <VoiceAssistant />

      {/* Quick stats */}
      <QuickStats />

      {/* Two-column: sensors + weather */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div>
          <SensorPanel />
        </div>
        <div className="space-y-4">
          <WeatherPanel />
          <SeasonalAlertsPanel />
        </div>
      </div>

      {/* Farm Diary + Harvest Prediction */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <FarmDiary />
        <HarvestPrediction />
      </div>

      {/* Camera + Soil side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CameraFeed />
        <SoilAnalysisPanel />
      </div>

      {/* Disease + Plant in a row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DiseaseDetectionPanel />
        <PlantAdvicePanel />
      </div>
    </div>
  );
}

export function MainDashboard() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const [collapsed, setCollapsed] = useState(false);
  const tab = state.activeTab;

  const toggleLanguage = useCallback(() => {
    dispatch({ type: "SET_SETTINGS", payload: { language: lang === "en" ? "bn" : "en" } });
  }, [lang, dispatch]);

  const renderContent = () => {
    switch (tab) {
      case "dashboard":   return <DashboardHome />;
      case "sensors":     return <div className="space-y-4"><SensorPanel /><WeatherPanel /></div>;
      case "camera":      return <CameraFeed />;
      case "soil":        return <SoilAnalysisPanel />;
      case "market":      return <MarketAnalysisPanel />;
      case "weather":     return <WeatherAnalysisPanel />;
      case "plants":      return <PlantAdvicePanel />;
      case "disease":     return <DiseaseDetectionPanel />;
      case "fertilizer":  return <FertilizerCalculator />;
      case "pesticide":   return <PesticideDatabase />;
      case "alerts":      return <WeatherAlerts />;
      case "farms":       return <MultiFarmManager />;
      case "schemes":     return <GovernmentSchemes />;
      case "export":      return <ExportReports />;
      case "pc":         return <PCConnection />;
      case "chat":        return <div className="h-[calc(100vh-180px)]"><AIChatPanel /></div>;
      case "models":      return <ModelManager />;
      case "settings":    return <SettingsPanel />;
      default:            return <DashboardHome />;
    }
  };

  return (
    <div className="flex min-h-screen bg-grid">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />

      <main className="flex-1 min-w-0 flex flex-col">
        {/* Top header */}
        <header className="sticky top-0 z-40 flex items-center justify-between px-5 py-3 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Leaf size={20} className="text-green-400" />
              <h1 className="font-bold text-white text-lg">{t("appName", lang)}</h1>
            </div>
            <span className="hidden sm:block text-xs text-slate-500 border border-slate-700 px-2 py-0.5 rounded-full">
              {t("appSubtitle", lang)}
            </span>
          </div>

            {/* Right header area */}
          <div className="flex items-center gap-3">
            {/* Connectivity indicator */}
            <div className="hidden sm:block">
              <ConnectivityIndicator />
            </div>

            {/* Sensor live indicator */}
            {state.sensorData && (
              <div className="hidden md:flex items-center gap-2 text-xs bg-slate-900 border border-slate-700 rounded-full px-3 py-1.5">
                <Activity size={12} className="text-green-400" />
                <span className="text-slate-400">Live sensors</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" />
              </div>
            )}

            {/* Disease alert */}
            {state.diseaseDetection?.detected && (
              <div className="flex items-center gap-1.5 text-xs bg-red-900/30 border border-red-500/40 rounded-full px-3 py-1.5 text-red-300">
                <AlertTriangle size={12} />
                {lang === "bn" ? "রোগ শনাক্ত!" : "Disease Alert!"}
              </div>
            )}

            {/* Mode badge */}
            <div className={`hidden sm:flex items-center gap-1.5 text-xs font-semibold rounded-full px-3 py-1.5 ${
              state.systemMode === "soil_detection" ? "bg-yellow-900/30 border border-yellow-500/30 text-yellow-300" :
              state.systemMode === "plant_monitoring" ? "bg-green-900/30 border border-green-500/30 text-green-300" :
              "bg-orange-900/30 border border-orange-500/30 text-orange-300"
            }`}>
              {state.systemMode === "soil_detection" ? "🌍" : state.systemMode === "plant_monitoring" ? "🌿" : "🌾"}
              {lang === "bn" 
                ? state.systemMode === "soil_detection" ? "মাটি মোড" : state.systemMode === "plant_monitoring" ? "পর্যবেক্ষণ মোড" : "ফসল কাটার মোড"
                : state.systemMode === "soil_detection" ? "Soil Mode" : state.systemMode === "plant_monitoring" ? "Monitor Mode" : "Harvest Mode"
              }
            </div>

            {/* Language switch */}
            <button
              onClick={toggleLanguage}
              className="text-xs text-slate-400 bg-slate-900 border border-slate-700 rounded-full px-3 py-1.5 hover:border-blue-500/50 transition"
            >
              {lang === "en" ? "🇧🇩 বাংলা" : "🇬🇧 English"}
            </button>
          </div>
        </header>

        {/* Content area - two column on large screens */}
        <div className="flex-1 flex gap-0">
          {/* Main content */}
          <div className="flex-1 p-4 min-w-0 overflow-auto">
            <div className="max-w-screen-2xl">
              {renderContent()}
            </div>
          </div>

          {/* Right panel - always visible on xl+ */}
          {tab === "dashboard" && (
            <div className="hidden xl:flex w-80 flex-col border-l border-slate-800 bg-slate-950 overflow-auto">
              <div className="p-4 space-y-4">
                <ArduinoConnector />
                <SystemModeSelector />
                <div className="xl:block">
                  <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden" style={{ maxHeight: 450 }}>
                    <div className="p-3 border-b border-slate-700 flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-200">Quick AI Chat</span>
                    </div>
                    <div style={{ height: 380 }} className="overflow-hidden">
                      <AIChatPanel />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <NotificationToast />
    </div>
  );
}
