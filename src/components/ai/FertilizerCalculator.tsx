"use client";

import { useState, useCallback, useEffect } from "react";
import { Calculator, Package, Calendar, DollarSign, Zap } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { calculateFertilizer, calculateFieldFromDimensions } from "@/lib/fertilizerEngine";
import { CROP_MARKET_DATA } from "@/lib/marketData";
import type { FertilizerRecommendation, ApplicationSchedule } from "@/types";

const CROPS = CROP_MARKET_DATA.map(c => c.name);
const UNITS = [
  { value: "meters", labelEn: "Meters", labelBn: "মিটার" },
  { value: "feet",   labelEn: "Feet",   labelBn: "ফুট" },
  { value: "bigha",  labelEn: "Bigha",  labelBn: "বিঘা" },
  { value: "katha",  labelEn: "Katha",  labelBn: "কাঠা" },
];

export function FertilizerCalculator() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const sensor = state.sensorData;
  const soilType = state.soilAnalysis?.type ?? "Loamy";

  // Auto-fill from global settings when navigating here
  const [cropName, setCropName] = useState(state.settings.selectedCrop ?? "Rice");
  const [length, setLength] = useState("");
  const [width, setWidth] = useState("");

  // Sync with global selected crop from market analysis
  useEffect(() => {
    if (state.settings.selectedCrop && state.settings.selectedCrop !== cropName) {
      setCropName(state.settings.selectedCrop);
    }
  }, [state.settings.selectedCrop]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-fill field bigha from settings
  useEffect(() => {
    if (state.settings.fieldBigha && !length) {
      setLength(String(state.settings.fieldBigha));
      setWidth("1");
      setUnit("bigha");
    }
  }, [state.settings.fieldBigha]); // eslint-disable-line react-hooks/exhaustive-deps
  const [unit, setUnit] = useState("meters");
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof calculateFertilizer> | null>(null);
  const [fieldInfo, setFieldInfo] = useState<{ areaM2: number; areaAcres: number; areaBigha: number } | null>(null);

  const calculate = useCallback(async () => {
    if (!sensor || !length || !width) return;
    setCalculating(true);

    const dims = calculateFieldFromDimensions(parseFloat(length), parseFloat(width), unit);
    const field = {
      length: parseFloat(length),
      width: parseFloat(width),
      unit: unit as "meters" | "feet" | "bigha" | "katha" | "acres",
      areaM2: dims.areaM2,
      areaAcres: dims.areaAcres,
      areaBigha: dims.areaBigha,
    };

    setFieldInfo(dims);
    // Save field bigha to settings for cross-component use
    dispatch({ type: "SET_SETTINGS", payload: { fieldBigha: dims.areaBigha, selectedCrop: cropName } });
    dispatch({ type: "SET_ACTIVE_CROP", payload: cropName });
    const r = calculateFertilizer({ soilType, sensorData: sensor, field, cropName });
    setResult(r);
    setCalculating(false);
  }, [sensor, length, width, unit, soilType, cropName, dispatch]);

  const fertBadgeColor = (type: string) =>
    type === "organic" ? "bg-green-900/30 border-green-500/30 text-green-300" :
    type === "bio" ? "bg-purple-900/30 border-purple-500/30 text-purple-300" :
    "bg-blue-900/30 border-blue-500/30 text-blue-300";

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Calculator size={18} className="text-yellow-400" />
          <h3 className="font-semibold text-slate-200">{t("fertilizerCalculator", lang)}</h3>
        </div>
        {state.settings.selectedCrop && (
          <div className="flex items-center gap-1.5 text-xs text-green-400 bg-green-900/20 border border-green-500/30 rounded-full px-2.5 py-1">
            <Zap size={11} />
            {lang === "bn" ? "স্বয়ংক্রিয় পূরণ" : "Auto-filled"}: {state.settings.selectedCrop}
          </div>
        )}
      </div>

      {/* Input form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Crop selection */}
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1 block">
            {lang === "bn" ? "ফসলের নাম" : "Crop Name"}
          </label>
          <select
            value={cropName}
            onChange={e => setCropName(e.target.value)}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
          >
            {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {/* Unit */}
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1 block">{t("unit", lang)}</label>
          <select
            value={unit}
            onChange={e => setUnit(e.target.value)}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
          >
            {UNITS.map(u => (
              <option key={u.value} value={u.value}>
                {lang === "bn" ? u.labelBn : u.labelEn}
              </option>
            ))}
          </select>
        </div>

        {/* Dimensions */}
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1 block">
            {t("fieldLength", lang)} ({unit})
          </label>
          <input
            type="number"
            value={length}
            onChange={e => setLength(e.target.value)}
            placeholder="e.g. 50"
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1 block">
            {t("fieldWidth", lang)} ({unit})
          </label>
          <input
            type="number"
            value={width}
            onChange={e => setWidth(e.target.value)}
            placeholder="e.g. 30"
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Soil & sensor status */}
      <div className="flex flex-wrap gap-2 text-xs text-slate-400">
        <span className="px-2.5 py-1 bg-slate-800 rounded-full">
          🌍 {lang === "bn" ? "মাটি:" : "Soil:"} <span className="text-white">{soilType}</span>
        </span>
        {sensor && (
          <>
            <span className="px-2.5 py-1 bg-slate-800 rounded-full">
              🌡️ {sensor.temperature.toFixed(1)}°C
            </span>
            <span className="px-2.5 py-1 bg-slate-800 rounded-full">
              💧 pH {sensor.ph.toFixed(1)}
            </span>
            <span className="px-2.5 py-1 bg-slate-800 rounded-full">
              🌿 N: {sensor.nitrogen.toFixed(0)} ppm
            </span>
          </>
        )}
      </div>

      <button
        onClick={() => void calculate()}
        disabled={calculating || !sensor || !length || !width}
        className="w-full py-3 bg-gradient-to-r from-yellow-600 to-orange-600 text-white font-semibold rounded-xl hover:from-yellow-500 hover:to-orange-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <Calculator size={18} />
        {calculating ? (lang === "bn" ? "গণনা হচ্ছে..." : "Calculating...") : t("calculateFertilizer", lang)}
      </button>

      {/* Results */}
      {result && fieldInfo && (
        <div className="space-y-4 pt-2 border-t border-slate-700">
          {/* Field summary */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: lang === "bn" ? "মোট এলাকা (বর্গ মিটার)" : "Area (m²)", value: fieldInfo.areaM2.toFixed(0) },
              { label: lang === "bn" ? "একর" : "Acres", value: fieldInfo.areaAcres.toFixed(3) },
              { label: lang === "bn" ? "বিঘা" : "Bigha", value: fieldInfo.areaBigha.toFixed(2) },
            ].map(({ label, value }) => (
              <div key={label} className="bg-slate-800 rounded-lg p-3 text-center">
                <div className="text-white font-bold text-lg">{value}</div>
                <div className="text-slate-400 text-xs">{label}</div>
              </div>
            ))}
          </div>

          {/* Fertilizer recommendations */}
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Package size={14} className="text-yellow-400" />
              {t("primaryFertilizer", lang)}
            </h4>
            <div className="space-y-2">
              {result.recommendations.filter(r => r.amount > 0).map((rec: FertilizerRecommendation, i: number) => (
                <div key={i} className={`p-3 rounded-xl border ${fertBadgeColor(rec.type)}`}>
                  <div className="flex items-center justify-between mb-1">
                    <div>
                      <span className="font-semibold text-sm">{rec.name}</span>
                      {rec.nameBn && <span className="text-slate-400 text-xs ml-1">({rec.nameBn})</span>}
                    </div>
                    <div className="text-right">
                      <div className="text-xl font-bold text-white">{rec.amount} <span className="text-sm font-normal">kg</span></div>
                      <div className="text-xs text-slate-400">৳{(rec.amount * rec.price).toFixed(0)}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-slate-400">
                    <span>{lang === "bn" ? "পুষ্টি:" : "Nutrients:"} {rec.nutrientContent}</span>
                    <span>{lang === "bn" ? "পদ্ধতি:" : "Method:"} {rec.method}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cost summary */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gradient-to-r from-yellow-900/30 to-orange-900/20 border border-yellow-500/30">
            <div className="flex items-center gap-2">
              <DollarSign size={18} className="text-yellow-400" />
              <span className="text-slate-200 font-medium">{t("totalCostEstimate", lang)}</span>
            </div>
            <div className="text-2xl font-bold text-yellow-300">
              ৳{result.totalCostBDT.toLocaleString()}
            </div>
          </div>

          {/* Application schedule */}
          <div>
            <h4 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Calendar size={14} className="text-blue-400" />
              {t("applicationSchedule", lang)}
            </h4>
            <div className="space-y-2">
              {result.schedule.map((s: ApplicationSchedule, i: number) => (
                <div key={i} className="flex gap-3 p-3 rounded-xl bg-slate-800 border border-slate-700">
                  <div className="w-12 h-12 rounded-full bg-blue-600/20 border border-blue-500/30 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-xs text-slate-400">{lang === "bn" ? "সপ্তাহ" : "Week"}</span>
                    <span className="text-white font-bold">{s.week}</span>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">{s.fertilizer}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{s.amount} kg — {s.method}</div>
                    <div className="text-xs text-slate-500 mt-0.5">💡 {s.notes}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-1">
            {(lang === "bn" ? result.notesBn : result.notes).map((note, i) => (
              <div key={i} className="flex gap-2 text-xs text-slate-400 bg-slate-800/50 px-3 py-1.5 rounded-lg">
                <span className="text-blue-400">ℹ️</span>{note}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
