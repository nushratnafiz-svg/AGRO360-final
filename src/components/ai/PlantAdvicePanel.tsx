"use client";

import { useCallback, useEffect } from "react";
import { Sprout, Droplets, Sun, Clock } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { generatePlantAdvice } from "@/lib/aiEngine";
import type { PlantAdvice } from "@/types";

export function PlantAdvicePanel() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const advice = state.plantAdvice;
  const soilType = state.soilAnalysis?.type ?? "Loamy";
  const sensor = state.sensorData;

  const generateAdvice = useCallback(() => {
    if (!sensor) return;
    const result = generatePlantAdvice(soilType, sensor, lang);
    dispatch({ type: "SET_PLANT_ADVICE", payload: result });
  }, [sensor, soilType, lang, dispatch]);

  useEffect(() => {
    if (sensor && !advice) generateAdvice();
  }, [sensor, advice, generateAdvice]);

  if (!advice) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-5">
        <div className="flex items-center gap-2 mb-4">
          <Sprout size={18} className="text-green-400" />
          <h3 className="font-semibold text-slate-200">{t("plantAdvice", lang)}</h3>
        </div>
        <div className="text-center py-8 text-slate-500">
          <Sprout size={40} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">{lang === "bn" ? "পরামর্শের জন্য সেন্সর ডেটা প্রয়োজন" : "Sensor data needed for advice"}</p>
          <button
            onClick={generateAdvice}
            className="mt-3 px-4 py-2 bg-green-600/20 border border-green-500/40 text-green-400 rounded-lg text-sm hover:bg-green-600/30 transition"
          >
            {lang === "bn" ? "পরামর্শ নিন" : "Get Advice"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          <Sprout size={18} className="text-green-400" />
          {t("plantAdvice", lang)}
        </h3>
        <button
          onClick={generateAdvice}
          className="text-xs text-blue-400 hover:text-blue-300 transition"
        >
          {t("refresh", lang)}
        </button>
      </div>

      {/* Seasonal advice banner */}
      <div className="p-3 rounded-lg bg-gradient-to-r from-green-900/30 to-blue-900/20 border border-green-500/20">
        <p className="text-sm text-slate-200">{advice.seasonalAdvice}</p>
      </div>

      {/* Plant recommendations */}
      <div>
        <h4 className="text-sm font-semibold text-slate-300 mb-3">{t("recommendedPlants", lang)}</h4>
        <div className="space-y-2">
          {advice.recommendedPlants.slice(0, 5).map((plant, i) => (
            <div key={plant.name} className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${
              i === 0 ? "bg-green-900/20 border-green-500/30" : "bg-slate-800 border-slate-700"
            }`}>
              <span className="text-2xl">{plant.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white text-sm">{plant.name}</span>
                  {plant.nameBn && <span className="text-slate-400 text-xs">({plant.nameBn})</span>}
                  {i === 0 && (
                    <span className="text-xs px-1.5 py-0.5 bg-green-600 text-white rounded-full">Best</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 mt-1 text-xs text-slate-400">
                  <span className="flex items-center gap-1"><Sun size={10} />{plant.season}</span>
                  <span className="flex items-center gap-1"><Clock size={10} />{plant.growthPeriod}</span>
                  <span className="flex items-center gap-1">🌾 {plant.yieldEstimate}</span>
                </div>
              </div>
              <div className="flex-shrink-0 text-right">
                <div className="text-lg font-bold" style={{
                  color: plant.suitability > 80 ? "#22c55e" : plant.suitability > 60 ? "#eab308" : "#ef4444"
                }}>{plant.suitability}%</div>
                <div className="text-xs text-slate-500">{lang === "bn" ? "উপযুক্ততা" : "Fit"}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Watering & soil prep */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="p-3 rounded-lg bg-blue-900/20 border border-blue-500/20">
          <div className="flex items-center gap-1.5 text-blue-400 text-sm font-semibold mb-2">
            <Droplets size={14} />
            {t("wateringSchedule", lang)}
          </div>
          <p className="text-slate-300 text-sm">{advice.wateringSchedule}</p>
        </div>
        <div className="p-3 rounded-lg bg-yellow-900/20 border border-yellow-500/20">
          <div className="flex items-center gap-1.5 text-yellow-400 text-sm font-semibold mb-2">
            🌱 {t("soilPreparation", lang)}
          </div>
          <ul className="space-y-1">
            {advice.soilPreparation.slice(0, 3).map((s, i) => (
              <li key={i} className="text-slate-300 text-xs flex gap-1.5">
                <span className="text-yellow-400">•</span>{s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* General tips */}
      <div className="space-y-1.5">
        {advice.generalTips.map((tip, i) => (
          <div key={i} className="flex gap-2 text-sm text-slate-300 p-2 rounded-lg hover:bg-slate-800 transition">
            <span className="text-green-400 flex-shrink-0">💡</span>
            {tip}
          </div>
        ))}
      </div>
    </div>
  );
}
