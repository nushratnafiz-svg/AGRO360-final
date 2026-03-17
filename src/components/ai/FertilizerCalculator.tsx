"use client";

import { useState, useCallback, useMemo } from "react";
import { Calculator, Package, Calendar, DollarSign, Zap, Droplets, Thermometer, CloudRain, TrendingUp, AlertTriangle, CheckCircle, Info, Sprout } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { calculateFertilizer, calculateFieldFromDimensions } from "@/lib/fertilizerEngine";
import { CROP_MARKET_DATA, getCurrentBDSeason } from "@/lib/marketData";
import { assessWeatherRiskForCrop, getWeatherBasedRecommendations } from "@/lib/weatherAnalysis";
import type { FertilizerRecommendation, ApplicationSchedule } from "@/types";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from "recharts";

const CROPS = CROP_MARKET_DATA.map(c => c.name);
const UNITS = [
  { value: "meters", labelEn: "Meters (m²)", labelBn: "মিটার (বর্গ মিটার)" },
  { value: "feet",   labelEn: "Feet (ft²)", labelBn: "ফুট (বর্গ ফুট)" },
  { value: "bigha",  labelEn: "Bigha", labelBn: "বিঘা" },
  { value: "katha",  labelEn: "Katha", labelBn: "কাঠা" },
  { value: "acres",  labelEn: "Acres", labelBn: "একর" },
];

export function FertilizerCalculator() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const isBn = lang === "bn";
  const sensor = state.sensorData;
  const soilType = state.soilAnalysis?.type ?? "Loamy";
  const weather = state.weather;

  const [cropName, setCropName] = useState(state.settings.selectedCrop ?? "Boro Rice");
  const [length, setLength] = useState(state.settings.fieldBigha ? String(state.settings.fieldBigha) : "1");
  const [width, setWidth] = useState("1");
  const [unit, setUnit] = useState("bigha");
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState<ReturnType<typeof calculateFertilizer> | null>(null);
  const [fieldInfo, setFieldInfo] = useState<{ areaM2: number; areaAcres: number; areaBigha: number } | null>(null);
  const [activeTab, setActiveTab] = useState<"calculate" | "schedule" | "cost" | "profit">("calculate");

  // Calculate weather risk based on current conditions
  const weatherRisk = useMemo(() => {
    if (!sensor) return 30;
    let risk = 0;
    if (sensor.temperature > 38) risk += 30;
    else if (sensor.temperature > 35) risk += 15;
    if (sensor.humidity > 85) risk += 25;
    if (sensor.soilMoisturePercent < 20) risk += 20;
    if (sensor.soilMoisturePercent > 85) risk += 15;
    return Math.min(100, risk);
  }, [sensor]);

  // Get season info
  const currentSeason = getCurrentBDSeason();
  const seasonLabel = {
    "Rabi": isBn ? "রবি (শীত)" : "Rabi (Winter)",
    "Kharif-1": isBn ? "খারিফ-১ (গ্রীষ্ম)" : "Kharif-1 (Summer)",
    "Kharif-2": isBn ? "খারিফ-২ (বর্ষা)" : "Kharif-2 (Monsoon)",
    "Year-round": isBn ? "সারা বছর" : "Year-round",
  }[currentSeason] ?? currentSeason;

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
    dispatch({ type: "SET_SETTINGS", payload: { fieldBigha: dims.areaBigha, selectedCrop: cropName } });
    dispatch({ type: "SET_ACTIVE_CROP", payload: cropName });

    const r = calculateFertilizer({ 
      soilType, 
      sensorData: sensor, 
      field, 
      cropName,
      weatherRisk,
    });
    setResult(r);
    setCalculating(false);
  }, [sensor, length, width, unit, soilType, cropName, weatherRisk, dispatch]);

  const fertBadgeColor = (type: string) =>
    type === "organic" ? "bg-green-900/30 border-green-500/30 text-green-300" :
    type === "bio" ? "bg-purple-900/30 border-purple-500/30 text-purple-300" :
    "bg-blue-900/30 border-blue-500/30 text-blue-300";

  // Chart data for fertilizer distribution
  const fertilizerChartData = useMemo(() => {
    if (!result) return [];
    return [
      { name: isBn ? "ইউরিয়া" : "Urea", value: result.urea_kg, color: "#3b82f6" },
      { name: "DAP", value: result.dap_kg, color: "#8b5cf6" },
      { name: "TSP", value: result.tsp_kg, color: "#06b6d4" },
      { name: "MOP", value: result.mop_kg, color: "#f59e0b" },
      { name: isBn ? "কম্পোস্ট" : "Compost", value: Math.round(result.organicCompost_kg / 100), color: "#22c55e" },
      { name: isBn ? "জিঙ্ক" : "Zinc", value: result.zinc_kg, color: "#ef4444" },
    ].filter(d => d.value > 0);
  }, [result, isBn]);

  // Cost breakdown
  const costBreakdown = useMemo(() => {
    if (!result) return [];
    const breakdown = [
      { name: isBn ? "ইউরিয়া" : "Urea", amount: result.urea_kg, price: 22 },
      { name: "DAP", amount: result.dap_kg, price: 28 },
      { name: "TSP", amount: result.tsp_kg, price: 25 },
      { name: "MOP", amount: result.mop_kg, price: 30 },
      { name: isBn ? "কম্পোস্ট" : "Compost", amount: result.organicCompost_kg, price: 0.5 },
      { name: isBn ? "জিঙ্ক" : "Zinc", amount: result.zinc_kg, price: 45 },
    ];
    return breakdown.filter(b => b.amount > 0).map(b => ({
      ...b,
      total: Math.round(b.amount * b.price)
    }));
  }, [result, isBn]);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <Calculator size={20} className="text-yellow-400" />
          <h3 className="font-semibold text-white text-lg">{t("fertilizerCalculator", lang)}</h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs px-2 py-1 bg-blue-900/30 text-blue-300 rounded-full">
            {seasonLabel}
          </span>
          {result && (
            <span className={`text-xs px-2 py-1 rounded-full ${
              result.profitMargin > 50 ? "bg-green-900/30 text-green-300" :
              result.profitMargin > 30 ? "bg-yellow-900/30 text-yellow-300" :
              "bg-red-900/30 text-red-300"
            }`}>
              {result.profitMargin.toFixed(0)}% {isBn ? "মুনাফা" : "margin"}
            </span>
          )}
        </div>
      </div>

      {/* Input Form */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1 block">
            {isBn ? "ফসল" : "Crop"}
          </label>
          <select
            value={cropName}
            onChange={e => setCropName(e.target.value)}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm focus:border-yellow-500 focus:outline-none"
          >
            {CROPS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1 block">{isBn ? "একক" : "Unit"}</label>
          <select
            value={unit}
            onChange={e => setUnit(e.target.value)}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm focus:border-yellow-500 focus:outline-none"
          >
            {UNITS.map(u => (
              <option key={u.value} value={u.value}>{isBn ? u.labelBn : u.labelEn}</option>
            ))}
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1 block">
              {isBn ? "দৈর্ঘ্য" : "Length"}
            </label>
            <input
              type="number"
              value={length}
              onChange={e => setLength(e.target.value)}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-yellow-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1 block">
              {isBn ? "প্রস্থ" : "Width"}
            </label>
            <input
              type="number"
              value={width}
              onChange={e => setWidth(e.target.value)}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm focus:border-yellow-500 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Sensor & Weather Status Bar */}
      <div className="flex flex-wrap gap-2">
        <span className="px-2.5 py-1.5 bg-slate-800 rounded-lg text-xs flex items-center gap-1.5">
          <Sprout size={12} className="text-yellow-400" />
          <span className="text-slate-400">{isBn ? "মাটি:" : "Soil:"}</span>
          <span className="text-white font-medium">{soilType}</span>
        </span>
        {sensor && (
          <>
            <span className="px-2.5 py-1.5 bg-slate-800 rounded-lg text-xs flex items-center gap-1.5">
              <Thermometer size={12} className="text-orange-400" />
              <span className="text-white">{sensor.temperature.toFixed(1)}°C</span>
            </span>
            <span className="px-2.5 py-1.5 bg-slate-800 rounded-lg text-xs flex items-center gap-1.5">
              <Droplets size={12} className="text-blue-400" />
              <span className="text-white">pH {sensor.ph.toFixed(1)}</span>
            </span>
            <span className="px-2.5 py-1.5 bg-slate-800 rounded-lg text-xs flex items-center gap-1.5">
              <CloudRain size={12} className={weatherRisk > 50 ? "text-red-400" : "text-green-400"} />
              <span className={weatherRisk > 50 ? "text-red-400" : "text-green-400"}>
                {isBn ? "ঝুঁকি:" : "Risk:"} {weatherRisk}%
              </span>
            </span>
          </>
        )}
      </div>

      {/* Calculate Button */}
      <button
        onClick={() => void calculate()}
        disabled={calculating || !sensor || !length || !width}
        className="w-full py-3.5 bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 text-white font-semibold rounded-xl hover:from-yellow-500 hover:via-orange-500 hover:to-red-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-lg"
      >
        <Calculator size={20} />
        {calculating ? (isBn ? "গণনা হচ্ছে..." : "Calculating...") : (isBn ? "সার গণনা করুন" : "Calculate Fertilizer")}
      </button>

      {/* Results */}
      {result && fieldInfo && (
        <div className="space-y-4 pt-2 border-t border-slate-700">
          {/* Tabs */}
          <div className="flex gap-2 border-b border-slate-700 pb-2 overflow-x-auto">
            {[
              { key: "calculate", label: isBn ? "সার পরিমাণ" : "Amounts", icon: <Package size={14} /> },
              { key: "schedule", label: isBn ? "সময়সূচী" : "Schedule", icon: <Calendar size={14} /> },
              { key: "cost", label: isBn ? "খরচ" : "Cost", icon: <DollarSign size={14} /> },
              { key: "profit", label: isBn ? "মুনাফা" : "Profit", icon: <TrendingUp size={14} /> },
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key as any)}
                className={`px-3 py-2 text-sm rounded-lg flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  activeTab === tab.key 
                    ? "bg-yellow-600 text-white" 
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === "calculate" && (
            <div className="space-y-4">
              {/* Field Summary */}
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: isBn ? "বর্গ মিটার" : "m²", value: fieldInfo.areaM2.toFixed(0) },
                  { label: isBn ? "একর" : "Acres", value: fieldInfo.areaAcres.toFixed(2) },
                  { label: isBn ? "বিঘা" : "Bigha", value: fieldInfo.areaBigha.toFixed(2) },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-slate-800 rounded-lg p-3 text-center">
                    <div className="text-white font-bold text-lg">{value}</div>
                    <div className="text-slate-400 text-xs">{label}</div>
                  </div>
                ))}
              </div>

              {/* Fertilizer Chart */}
              <div className="bg-slate-800 rounded-xl p-3">
                <h4 className="text-sm font-medium text-slate-300 mb-3">
                  {isBn ? "সার বিতরণ" : "Fertilizer Distribution"}
                </h4>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={fertilizerChartData} layout="vertical">
                    <XAxis type="number" stroke="#94a3b8" fontSize={10} />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={60} />
                    <Tooltip contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }} />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {fertilizerChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Fertilizer List */}
              <div className="space-y-2">
                {result.recommendations.filter(r => r.amount > 0).map((rec: FertilizerRecommendation, i: number) => (
                  <div key={i} className={`p-3 rounded-xl border ${fertBadgeColor(rec.type)}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Package size={16} className="text-yellow-400" />
                        <div>
                          <span className="font-semibold text-white">{rec.name}</span>
                          {rec.nameBn && <span className="text-slate-400 text-xs ml-1">({rec.nameBn})</span>}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-white">{rec.amount} <span className="text-sm font-normal">kg</span></div>
                        <div className="text-xs text-slate-400">৳{(rec.amount * (rec.price || 25)).toLocaleString()}</div>
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-slate-400 flex gap-3">
                      <span>{rec.nutrientContent}</span>
                      <span>•</span>
                      <span>{rec.method}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "schedule" && (
            <div className="space-y-3">
              {result.schedule.map((s: ApplicationSchedule, i: number) => (
                <div key={i} className="flex gap-3 p-3 rounded-xl bg-slate-800 border border-slate-700">
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-yellow-600 to-orange-600 flex flex-col items-center justify-center flex-shrink-0">
                    <span className="text-xs text-slate-300">{isBn ? "সপ্তাহ" : "Week"}</span>
                    <span className="text-white font-bold text-lg">{s.week}</span>
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-semibold text-white">{s.fertilizer}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{s.amount} kg — {s.method}</div>
                    <div className="text-xs text-yellow-400 mt-1 flex items-center gap-1">
                      <Info size={12} /> {s.notes}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "cost" && (
            <div className="space-y-3">
              <div className="bg-gradient-to-r from-yellow-900/30 to-orange-900/20 border border-yellow-500/30 rounded-xl p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <DollarSign size={20} className="text-yellow-400" />
                    <span className="text-slate-200 font-medium">{isBn ? "মোট খরচ" : "Total Cost"}</span>
                  </div>
                  <div className="text-3xl font-bold text-yellow-300">
                    ৳{result.totalCostBDT.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Cost Breakdown */}
              <div className="bg-slate-800 rounded-xl p-3">
                <h4 className="text-sm font-medium text-slate-300 mb-3">
                  {isBn ? "খরচ বিভাজন" : "Cost Breakdown"}
                </h4>
                <div className="space-y-2">
                  {costBreakdown.map((item, i) => (
                    <div key={i} className="flex justify-between items-center text-sm">
                      <span className="text-slate-300">{item.name}</span>
                      <div className="text-right">
                        <span className="text-slate-400">{item.amount} kg × ৳{item.price}</span>
                        <span className="ml-2 text-white font-medium">= ৳{item.total.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === "profit" && (
            <div className="space-y-4">
              {/* Profit Summary */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-green-300 text-sm mb-1">
                    <TrendingUp size={16} />
                    {isBn ? "প্রত্যাশিত আয়" : "Expected Revenue"}
                  </div>
                  <div className="text-2xl font-bold text-green-400">
                    ৳{result.expectedRevenue.toLocaleString()}
                  </div>
                </div>
                <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-4">
                  <div className="flex items-center gap-2 text-red-300 text-sm mb-1">
                    <Calculator size={16} />
                    {isBn ? "মোট খরচ" : "Total Cost"}
                  </div>
                  <div className="text-2xl font-bold text-red-400">
                    ৳{result.totalCostBDT.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Profit Margin */}
              <div className="bg-slate-800 rounded-xl p-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-slate-300">{isBn ? "মুনাফার হার" : "Profit Margin"}</span>
                  <span className={`text-2xl font-bold ${
                    result.profitMargin > 50 ? "text-green-400" :
                    result.profitMargin > 30 ? "text-yellow-400" : "text-red-400"
                  }`}>
                    {result.profitMargin.toFixed(1)}%
                  </span>
                </div>
                <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all ${
                      result.profitMargin > 50 ? "bg-green-500" :
                      result.profitMargin > 30 ? "bg-yellow-500" : "bg-red-500"
                    }`}
                    style={{ width: `${Math.min(100, result.profitMargin)}%` }}
                  />
                </div>
                <p className="text-xs text-slate-400 mt-2">
                  {result.profitMargin > 50 
                    ? (isBn ? "✅ চমৎকার মুনাফা!" : "✅ Excellent profit margin!")
                    : result.profitMargin > 30
                    ? (isBn ? "⚠️ ভালো মুনাফা" : "⚠️ Good profit margin")
                    : (isBn ? "❌ কম মুনাফা - খরচ কমানোর চেষ্টা করুন" : "❌ Low margin - try to reduce costs")
                  }
                </p>
              </div>

              {/* Adjustment Notes */}
              <div className="bg-blue-900/20 border border-blue-500/20 rounded-xl p-3">
                <h4 className="text-sm font-medium text-blue-300 mb-2">
                  {isBn ? "সমন্বয় তথ্য" : "Adjustment Factors"}
                </h4>
                <div className="space-y-1 text-xs text-slate-400">
                  <p>🌍 {result.soilAdjustment}</p>
                  <p>⛈️ {result.weatherAdjustment}</p>
                  <p>📅 {result.seasonAdjustment}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Notes Section */}
      {result && (
        <div className="space-y-1 pt-2 border-t border-slate-700">
          <p className="text-xs text-slate-500 mb-2">{isBn ? "গণনা তথ্য:" : "Calculation Info:"}</p>
          {(isBn ? result.notesBn : result.notes).slice(0, 4).map((note, i) => (
            <div key={i} className="flex gap-2 text-xs text-slate-400 bg-slate-800/50 px-3 py-1.5 rounded-lg">
              <Info size={12} className="text-blue-400 flex-shrink-0 mt-0.5" />
              <span>{note}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
