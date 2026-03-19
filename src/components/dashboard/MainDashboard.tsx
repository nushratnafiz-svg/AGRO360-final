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
import { Activity, AlertTriangle, Leaf, Sparkles, Bot, Mic, MicOff, Volume2, X } from "lucide-react";

function FloatingVoiceButton() {
  const [isOpen, setIsOpen] = useState(false);
  const { state } = useAppStore();
  const lang = state.settings.language;
  
  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-6 bottom-6 z-50 w-16 h-16 bg-gradient-to-br from-green-500 via-emerald-500 to-teal-500 rounded-full shadow-2xl shadow-green-500/40 flex items-center justify-center hover:scale-110 transition-all duration-300 animate-pulse-slow group"
      >
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity blur-xl" />
        <Sparkles size={28} className="text-white drop-shadow-lg relative z-10" />
      </button>

      {/* Voice Assistant Panel */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-end p-4">
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />
          <div className="relative w-full max-w-md mr-4 mb-20 animate-slide-up">
            <VoiceAssistant />
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="absolute top-2 right-2 p-2 bg-slate-800 rounded-full hover:bg-slate-700 transition-colors"
          >
            <X size={20} className="text-white" />
          </button>
        </div>
      )}
    </>
  );
}

function AnimatedLogo() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  
  return (
    <div className="flex items-center gap-3 group cursor-pointer">
      <div className="relative">
        <div className="w-12 h-12 bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/30 group-hover:shadow-green-500/50 transition-all duration-300 group-hover:scale-110">
          <Leaf size={24} className="text-white" />
        </div>
        <div className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
          <Sparkles size={10} className="text-white" />
        </div>
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div>
        <h1 className="font-bold text-xl bg-gradient-to-r from-green-400 via-emerald-400 to-teal-400 bg-clip-text text-transparent">
          Agri360
        </h1>
        <p className="text-xs text-slate-500 -mt-1">{t("appSubtitle", lang)}</p>
      </div>
    </div>
  );
}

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
      label: lang === "bn" ? "আর্দ্রতা" : "Humidity",
      value: s ? `${s.humidity.toFixed(0)}%` : "--",
      icon: "💧",
      sub: s ? (s.humidity > 80 ? (lang === "bn" ? "আর্দ্র" : "Humid") : lang === "bn" ? "স্বাভাবিক" : "Normal") : "",
      color: s && s.humidity > 80 ? "text-blue-400" : "text-cyan-400",
    },
    {
      label: lang === "bn" ? "মাটির আর্দ্রতা" : "Soil Moisture",
      value: s ? `${s.soilMoisturePercent.toFixed(0)}%` : "--",
      icon: "🌱",
      sub: s ? (s.soilMoisturePercent < 30 ? (lang === "bn" ? "সেচ দিন" : "Water!") : lang === "bn" ? "ভালো" : "Good") : "",
      color: s && s.soilMoisturePercent < 30 ? "text-red-400" : "text-green-400",
    },
    {
      label: lang === "bn" ? "আলো" : "Light",
      value: s ? `${(s.light / 1000).toFixed(1)}k` : "--",
      icon: "☀️",
      sub: "",
      color: "text-yellow-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((stat, i) => (
        <div
          key={i}
          className="bg-gradient-to-br from-slate-800/80 to-slate-900/80 border border-slate-700/50 rounded-2xl p-4 hover:border-green-500/30 transition-all duration-300 hover:shadow-lg hover:shadow-green-500/10 group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-2xl">{stat.icon}</span>
            <div className={`w-2 h-2 rounded-full ${stat.color.replace('text-', 'bg-')} animate-pulse`} />
          </div>
          <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
          <div className="text-xs text-slate-500 font-medium">{stat.label}</div>
          {stat.sub && <div className="text-xs text-slate-400 mt-1">{stat.sub}</div>}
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
      {/* Voice Assistant - now floating */}
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-green-600/20 via-emerald-600/10 to-teal-600/20 border border-green-500/30 rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">
              {lang === "bn" ? "স্বাগতম!" : "Welcome to Agri360!"} 🌾
            </h2>
            <p className="text-slate-400">
              {lang === "bn" 
                ? "আপনার স্মার্ট কৃষি পার্টনার" 
                : "Your Smart Agriculture Partner"}
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <div className="flex -space-x-2">
              {['A', 'I', '3', '6', '0'].map((char, i) => (
                <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold border-2 border-slate-900 ${
                  ['bg-green-500', 'bg-blue-500', 'bg-purple-500', 'bg-orange-500', 'bg-cyan-500'][i]
                }`}>
                  {char}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick stats */}
      <QuickStats />

      {/* Two-column: sensors + weather */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div>
          <SensorPanel />
        </div>
        <div className="space-y-4">
          <WeatherPanel />
        </div>
      </div>

      {/* Farm Diary + Harvest */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <FarmDiary />
        <HarvestPrediction />
      </div>

      {/* Camera + Soil */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CameraFeed />
        <SoilAnalysisPanel />
      </div>

      {/* Disease + Plants */}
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
    <div className="flex min-h-screen bg-slate-950 relative">
      {/* Animated background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-teal-500/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl" />
      </div>
      
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(c => !c)} />

      <main className="flex-1 min-w-0 flex flex-col relative z-10">
        {/* Top header */}
        <header className="sticky top-0 z-40 flex items-center justify-between px-5 py-3 bg-slate-950/95 backdrop-blur-sm border-b border-slate-800/50">
          <AnimatedLogo />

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
                <span className="text-slate-400">Live</span>
                <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
              </div>
            )}

            {/* Disease alert */}
            {state.diseaseDetection?.detected && (
              <div className="flex items-center gap-1.5 text-xs bg-red-900/30 border border-red-500/40 rounded-full px-3 py-1.5 text-red-300">
                <AlertTriangle size={12} />
                {lang === "bn" ? "রোগ!" : "Alert!"}
              </div>
            )}

            {/* Mode badge */}
            <div className={`hidden sm:flex items-center gap-1.5 text-xs font-semibold rounded-full px-3 py-1.5 ${
              state.systemMode === "soil_detection" ? "bg-yellow-900/30 border border-yellow-500/30 text-yellow-300" :
              state.systemMode === "plant_monitoring" ? "bg-green-900/30 border border-green-500/30 text-green-300" :
              "bg-orange-900/30 border border-orange-500/30 text-orange-300"
            }`}>
              {state.systemMode === "soil_detection" ? "🌍" : state.systemMode === "plant_monitoring" ? "🌿" : "🌾"}
              <span className="hidden sm:inline">
                {lang === "bn" 
                  ? state.systemMode === "soil_detection" ? "মাটি" : state.systemMode === "plant_monitoring" ? "পর্যবেক্ষণ" : "ফসল"
                  : state.systemMode === "soil_detection" ? "Soil" : state.systemMode === "plant_monitoring" ? "Monitor" : "Harvest"
                }
              </span>
            </div>

            {/* Language toggle */}
            <button
              onClick={toggleLanguage}
              className="text-xs text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 rounded-full px-4 py-1.5 transition-all shadow-lg shadow-green-500/20"
            >
              {lang === "en" ? "🇧🇩 বাংলা" : "🇬🇧 English"}
            </button>
          </div>
        </header>

        {/* Content area */}
        <div className="flex-1 p-4 min-w-0 overflow-auto">
          <div className="max-w-screen-2xl">
            {renderContent()}
          </div>
        </div>
      </main>

      {/* Floating Voice Assistant */}
      <FloatingVoiceButton />

      <NotificationToast />
    </div>
  );
}
