"use client";

import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { getCropCalendar } from "@/lib/marketData";
import { Scissors, Calendar, TrendingUp, AlertCircle, CheckCircle } from "lucide-react";
import { useMemo, useState, useEffect } from "react";

const CROP_MATURITY_DAYS: Record<string, number> = {
  Rice: 120,
  Wheat: 120,
  Potato: 90,
  Tomato: 90,
  Onion: 90,
  Garlic: 150,
  Mustard: 100,
  Lentil: 110,
  Maize: 100,
  Cabbage: 70,
  Eggplant: 90,
  Chili: 120,
};

export function HarvestPrediction() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const activeCrop = state.activeCropName;
  const plantingDays = state.plantingDaysSince;
  const diary = state.cropDiary;
  const sensor = state.sensorData;
  const [currentTime, setCurrentTime] = useState(0);

  // Update time periodically for accurate calculations
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 60000);
    return () => clearInterval(interval);
  }, []);

  // Find first planting entry from diary
  const plantingEntry = diary.find(e => e.stage === "Seedling" || e.stage === "Vegetative");
  const plantingDate = plantingEntry ? new Date(plantingEntry.date) : null;
  
  const daysSincePlanting = useMemo(() => {
    if (plantingDate === null) return plantingDays ?? 0;
    const pd = plantingDate;
    return Math.floor((currentTime - pd.getTime()) / (1000 * 60 * 60 * 24));
  }, [plantingDate, plantingDays, currentTime]);

  const maturityDays = activeCrop ? CROP_MATURITY_DAYS[activeCrop] || 90 : null;
  
  const daysToHarvest = maturityDays && daysSincePlanting !== null 
    ? maturityDays - daysSincePlanting 
    : null;

  const progress = maturityDays && daysSincePlanting !== null
    ? Math.min(100, (daysSincePlanting / maturityDays) * 100)
    : 0;

  // Calculate harvest readiness indicators
  const indicators: string[] = [];
  const indicatorsBn: string[] = [];
  
  if (sensor) {
    if (sensor.soilMoisturePercent < 25) {
      indicators.push("Soil is dry - harvest soon if crop is mature");
      indicatorsBn.push("মাটি শুষ্ক - ফসল পরিপক্ক হলে দ্রুত কাটুন");
    }
    if (sensor.temperature > 35) {
      indicators.push("High heat stress - monitor crop health");
      indicatorsBn.push("উচ্চ তাপমাত্রা - ফসলের স্বাস্থ্য পর্যবেক্ষণ করুন");
    }
  }

  if (activeCrop && daysToHarvest !== null && daysToHarvest <= 7 && daysToHarvest >= 0) {
    indicators.push("Almost ready to harvest!");
    indicatorsBn.push("কাটার প্রায় সময়!");
  }

  if (daysToHarvest !== null && daysToHarvest < 0) {
    indicators.push("Harvest overdue - check crop");
    indicatorsBn.push("কাটার সময় পার হয়ে গেছে - ফসল দেখুন");
  }

  if (!activeCrop) {
    return (
      <div className="bg-slate-900/80 backdrop-blur border border-slate-700/50 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Scissors className="text-orange-400" size={20} />
          <h2 className="text-lg font-semibold text-white">
            {lang === "bn" ? "ফসল কাটার পূর্বাভাস" : "Harvest Prediction"}
          </h2>
        </div>
        <div className="text-center py-6 text-slate-400">
          <AlertCircle size={32} className="mx-auto mb-2 opacity-50" />
          <p>{lang === "bn" ? "ফসল নির্বাচন করুন" : "Select a crop first"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900/80 backdrop-blur border border-slate-700/50 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Scissors className="text-orange-400" size={20} />
          <h2 className="text-lg font-semibold text-white">
            {lang === "bn" ? "ফসল কাটার পূর্বাভাস" : "Harvest Prediction"}
          </h2>
        </div>
        {activeCrop && (
          <span className="px-2 py-1 bg-orange-600/30 text-orange-300 text-sm rounded-lg">
            {activeCrop}
          </span>
        )}
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-slate-400">
            {lang === "bn" ? "বৃদ্ধির অগ্রগতি" : "Growth Progress"}
          </span>
          <span className="text-white font-medium">{progress.toFixed(0)}%</span>
        </div>
        <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-green-500 to-orange-500 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Days info */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-slate-800/50 rounded-xl p-3 text-center">
          <p className="text-xs text-slate-400 mb-1">
            {lang === "bn" ? "রোপণের দিন" : "Days Since Planting"}
          </p>
          <p className="text-2xl font-bold text-white">
            {daysSincePlanting !== null ? daysSincePlanting : "--"}
          </p>
        </div>
        <div className="bg-slate-800/50 rounded-xl p-3 text-center">
          <p className="text-xs text-slate-400 mb-1">
            {lang === "bn" ? "কাটার দিন" : "Days to Harvest"}
          </p>
          <p className={`text-2xl font-bold ${
            daysToHarvest === null ? "text-slate-400" :
            daysToHarvest <= 0 ? "text-red-400" :
            daysToHarvest <= 7 ? "text-orange-400" : "text-green-400"
          }`}>
            {daysToHarvest !== null ? daysToHarvest : "--"}
          </p>
        </div>
      </div>

      {/* Maturity info */}
      {maturityDays && (
        <div className="bg-slate-800/30 rounded-lg p-3 mb-4 flex items-center gap-2">
          <Calendar size={16} className="text-blue-400" />
          <span className="text-sm text-slate-300">
            {lang === "bn" 
              ? `পূর্ণ বয়স: ${maturityDays} দিন`
              : `Full maturity: ${maturityDays} days`
            }
          </span>
        </div>
      )}

      {/* Indicators */}
      {indicators.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs text-slate-400">
            {lang === "bn" ? "সতর্কতা:" : "Indicators:"}
          </p>
          {indicators.map((ind, i) => (
            <div 
              key={i} 
              className={`flex items-center gap-2 p-2 rounded-lg text-sm ${
                ind.includes("Almost ready") || ind.includes("প্রায় সময়")
                  ? "bg-green-900/30 text-green-300"
                  : ind.includes("overdue") || ind.includes("পার হয়ে")
                  ? "bg-red-900/30 text-red-300"
                  : "bg-yellow-900/30 text-yellow-300"
              }`}
            >
              {ind.includes("Almost ready") || ind.includes("প্রায় সময়") ? (
                <CheckCircle size={14} />
              ) : (
                <AlertCircle size={14} />
              )}
              {lang === "bn" ? indicatorsBn[i] : ind}
            </div>
          ))}
        </div>
      )}

      {/* Crop calendar */}
      {activeCrop && (
        <div className="mt-4 pt-4 border-t border-slate-700/30">
          <p className="text-xs text-slate-400 mb-2">
            {lang === "bn" ? "ফসল ক্যালেন্ডার:" : "Crop Calendar:"}
          </p>
          {(() => {
            const cal = getCropCalendar(activeCrop);
            return (
              <div className="text-sm text-slate-300 space-y-1">
                <p>🌱 {lang === "bn" ? cal.plantingBn : cal.planting}</p>
                <p>🪓 {lang === "bn" ? cal.harvestBn : cal.harvest}</p>
              </div>
            );
          })()}
        </div>
      )}
    </div>
  );
}
