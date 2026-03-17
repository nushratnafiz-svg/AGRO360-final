"use client";

import { useState, useMemo } from "react";
import { Cloud, CloudRain, Sun, Wind, Thermometer, Droplets, Calendar, TrendingUp, AlertTriangle, CheckCircle, BarChart3, TrendingDown, DollarSign } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { WEATHER_STATIONS, getMajorStations, type WeatherStation } from "@/lib/weatherStations";
import { 
  generateHistoricalWeather, 
  calculateMonthlyStats, 
  assessWeatherRiskForCrop,
  getWeatherBasedRecommendations,
  generateClimateSummary,
  SEASONAL_PROFILES
} from "@/lib/weatherAnalysis";
import { CROP_MARKET_DATA } from "@/lib/marketData";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LineChart, Line, CartesianGrid } from "recharts";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_BN = ["জানু", "ফেব্রু", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টে", "অক্টো", "নভে", "ডিসে"];

export function WeatherAnalysisPanel() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const [selectedStation, setSelectedStation] = useState<WeatherStation | null>(null);
  const [years, setYears] = useState(2);
  const [activeView, setActiveView] = useState<"overview" | "monthly" | "planting" | "profit" | "loss">("overview");

  const majorStations = getMajorStations();

  const weatherData = useMemo(() => {
    if (!selectedStation) return null;
    return generateHistoricalWeather(selectedStation, years);
  }, [selectedStation, years]);

  const monthlyStats = useMemo(() => {
    if (!weatherData) return null;
    return calculateMonthlyStats(weatherData);
  }, [weatherData]);

  const climateSummary = useMemo(() => {
    if (!weatherData) return null;
    return generateClimateSummary(weatherData);
  }, [weatherData]);

  const plantingRecommendations = useMemo(() => {
    if (!monthlyStats) return [];
    const currentMonth = new Date().getMonth() + 1;
    return getWeatherBasedRecommendations(monthlyStats, currentMonth);
  }, [monthlyStats]);

  const profitAnalysis = useMemo(() => {
    if (!monthlyStats || !climateSummary) return [];
    
    const currentMonth = new Date().getMonth() + 1;
    const analysis = CROP_MARKET_DATA.slice(0, 10).map(crop => {
      const risk = assessWeatherRiskForCrop(crop.name, monthlyStats, currentMonth);
      
      let riskMultiplier = 1 - (risk.overallScore / 200);
      const baseProfit = crop.yieldKgPerBigha * crop.pricePerKg - 
        (crop.seedCostPerBigha + crop.laborCostPerBigha + crop.fertilizerCostPerBigha);
      const expectedProfit = baseProfit * riskMultiplier;
      const profitMargin = (expectedProfit / (crop.seedCostPerBigha + crop.laborCostPerBigha + crop.fertilizerCostPerBigha)) * 100;
      
      let lossRisk = "Low";
      if (risk.overallScore > 60) lossRisk = "High";
      else if (risk.overallScore > 40) lossRisk = "Medium";
      
      const isInSeason = crop.plantMonths.includes(currentMonth as any);
      const seasonalBoost = isInSeason ? 1.2 : 0.9;
      
      return {
        crop: crop.name,
        cropBn: crop.nameBn,
        icon: crop.icon,
        expectedProfit: Math.round(expectedProfit * seasonalBoost),
        profitMargin: Math.round(profitMargin * seasonalBoost),
        lossRisk,
        riskScore: risk.overallScore,
        yield: crop.yieldKgPerBigha,
        price: crop.pricePerKg,
        isInSeason,
        totalCost: crop.seedCostPerBigha + crop.laborCostPerBigha + crop.fertilizerCostPerBigha,
        totalRevenue: crop.yieldKgPerBigha * crop.pricePerKg,
      };
    });
    
    return analysis.sort((a, b) => b.expectedProfit - a.expectedProfit);
  }, [monthlyStats, climateSummary]);

  // Chart data for profit
  const profitChartData = useMemo(() => {
    return profitAnalysis.slice(0, 8).map(item => ({
      name: lang === "bn" ? item.cropBn : item.crop,
      profit: item.expectedProfit,
      margin: item.profitMargin,
    }));
  }, [profitAnalysis, lang]);

  // Chart data for loss risk
  const lossChartData = useMemo(() => {
    return profitAnalysis.slice(0, 8).map(item => ({
      name: lang === "bn" ? item.cropBn : item.crop,
      risk: item.riskScore,
      lossProbability: item.lossRisk === "High" ? 80 : item.lossRisk === "Medium" ? 50 : 20,
    }));
  }, [profitAnalysis, lang]);

  const isBn = lang === "bn";

  return (
    <div className="bg-slate-900/80 backdrop-blur border border-slate-700/50 rounded-2xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="text-blue-400" size={20} />
          <h2 className="text-lg font-semibold text-white">
            {isBn ? "আবহাওয়া বিশ্লেষণ" : "Weather Analysis"}
          </h2>
        </div>
        <select 
          value={years}
          onChange={(e) => setYears(Number(e.target.value))}
          className="px-3 py-1.5 bg-slate-800 border border-slate-600 rounded-lg text-sm text-white"
        >
          <option value={1}>{isBn ? "১ বছর" : "1 Year"}</option>
          <option value={2}>{isBn ? "২ বছর" : "2 Years"}</option>
        </select>
      </div>

      {/* Station selector */}
      <div>
        <label className="text-xs text-slate-400 mb-2 block">
          {isBn ? "আবহাওয়া স্টেশন নির্বাচন করুন" : "Select Weather Station"}
        </label>
        <select
          value={selectedStation?.id || ""}
          onChange={(e) => setSelectedStation(WEATHER_STATIONS.find(s => s.id === e.target.value) || null)}
          className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-white"
        >
          <option value="">{isBn ? "স্টেশন নির্বাচন করুন..." : "Select a station..."}</option>
          {majorStations.map(station => (
            <option key={station.id} value={station.id}>
              {isBn ? `${station.nameBn} (${station.regionBn})` : `${station.name} (${station.region})`}
            </option>
          ))}
        </select>
      </div>

      {/* View tabs */}
      <div className="flex gap-2 border-b border-slate-700 pb-2 overflow-x-auto">
        {[
          { key: "overview", label: isBn ? "সারসংক্ষেপ" : "Overview", labelBn: "সারসংক্ষেপ" },
          { key: "monthly", label: isBn ? "মাসিক" : "Monthly", labelBn: "মাসিক" },
          { key: "planting", label: isBn ? "রোপণ" : "Planting", labelBn: "রোপণ" },
          { key: "profit", label: isBn ? "মুনাফা" : "Profit", labelBn: "মুনাফা" },
          { key: "loss", label: isBn ? "ক্ষতির ঝুঁকি" : "Loss Risk", labelBn: "ক্ষতির ঝুঁকি" },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveView(tab.key as any)}
            className={`px-3 py-1.5 text-sm rounded-lg transition-colors whitespace-nowrap ${
              activeView === tab.key 
                ? "bg-blue-600 text-white" 
                : "text-slate-400 hover:text-white hover:bg-slate-800"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {!selectedStation ? (
        <div className="text-center py-8 text-slate-400">
          <Cloud size={40} className="mx-auto mb-2 opacity-30" />
          <p>{isBn ? "আবহাওয়া স্টেশন নির্বাচন করুন" : "Select a weather station to begin analysis"}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Overview View */}
          {activeView === "overview" && climateSummary && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-800 rounded-xl p-3">
                  <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                    <Thermometer size={14} /> {isBn ? "গড় তাপমাত্রা" : "Avg Temperature"}
                  </div>
                  <div className="text-xl font-bold text-white">{climateSummary.avgAnnualTemp}°C</div>
                </div>
                <div className="bg-slate-800 rounded-xl p-3">
                  <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                    <CloudRain size={14} /> {isBn ? "বার্ষিক বৃষ্টি" : "Annual Rainfall"}
                  </div>
                  <div className="text-xl font-bold text-white">{climateSummary.totalAnnualRainfall} mm</div>
                </div>
              </div>

              <div className="bg-slate-800 rounded-xl p-3">
                <h4 className="text-sm font-medium text-slate-300 mb-2">
                  {isBn ? "মৌসুম" : "Seasons"}
                </h4>
                <div className="flex flex-wrap gap-2">
                  {SEASONAL_PROFILES.map((s, i) => (
                    <span key={i} className="px-2 py-1 bg-blue-900/30 border border-blue-500/30 rounded-lg text-xs text-blue-300">
                      {isBn ? s.seasonBn : s.season}
                    </span>
                  ))}
                </div>
              </div>

              {climateSummary.extremeEvents.length > 0 && (
                <div className="bg-slate-800 rounded-xl p-3">
                  <h4 className="text-sm font-medium text-slate-300 mb-2">
                    {isBn ? "চরম আবহাওয়া ঘটনা" : "Extreme Weather Events"}
                  </h4>
                  <div className="space-y-1">
                    {climateSummary.extremeEvents.map((e, i) => (
                      <div key={i} className="flex justify-between text-xs">
                        <span className="text-slate-400">{e.type}</span>
                        <span className="text-white">{e.count} {isBn ? "দিন" : "days"}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Monthly View */}
          {activeView === "monthly" && monthlyStats && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-slate-400 border-b border-slate-700">
                    <th className="text-left py-2">{isBn ? "মাস" : "Month"}</th>
                    <th className="text-right py-2">Max°C</th>
                    <th className="text-right py-2">Min°C</th>
                    <th className="text-right py-2">Hum%</th>
                    <th className="text-right py-2">Rain(mm)</th>
                  </tr>
                </thead>
                <tbody>
                  {monthlyStats.map((stat, i) => (
                    <tr key={i} className="border-b border-slate-800">
                      <td className="py-2 text-slate-300">{isBn ? MONTHS_BN[stat.month - 1] : MONTHS[stat.month - 1]}</td>
                      <td className="text-right text-white">{stat.avgTempMax.toFixed(1)}</td>
                      <td className="text-right text-white">{stat.avgTempMin.toFixed(1)}</td>
                      <td className="text-right text-white">{stat.avgHumidity.toFixed(0)}%</td>
                      <td className="text-right text-white">{stat.totalRainfall.toFixed(0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Planting View */}
          {activeView === "planting" && (
            <div className="space-y-3">
              {plantingRecommendations.slice(0, 6).map((rec, i) => (
                <div key={i} className="bg-slate-800 rounded-xl p-3 border border-slate-700">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-white">{rec.crop}</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      rec.suitability >= 80 ? "bg-green-600 text-white" :
                      rec.suitability >= 60 ? "bg-yellow-600 text-white" :
                      "bg-red-600 text-white"
                    }`}>
                      {rec.suitability}%
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    {isBn ? rec.reasonBn : rec.reason}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Profit View - with Chart */}
          {activeView === "profit" && (
            <div className="space-y-4">
              <div className="bg-green-900/20 border border-green-500/20 rounded-xl p-3">
                <div className="flex items-center gap-2 text-green-300">
                  <TrendingUp size={18} />
                  <span className="font-medium">
                    {isBn ? "সম্ভাব্য মুনাফা (প্রতি বিঘা)" : "Expected Profit (per bigha)"}
                  </span>
                </div>
                <p className="text-xs text-green-200/70 mt-1">
                  {isBn 
                    ? "আবহাওয়া ও বাজার ডেটা বিশ্লেষণ করে গণনা করা হয়েছে"
                    : "Calculated from weather and market data analysis"
                  }
                </p>
              </div>

              {/* Profit Chart */}
              <div className="bg-slate-800 rounded-xl p-3">
                <h4 className="text-sm font-medium text-slate-300 mb-3">
                  {isBn ? "মুনাফা তুলনা" : "Profit Comparison"}
                </h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={profitChartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={10} />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} />
                    <Tooltip 
                      contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
                      labelStyle={{ color: "#fff" }}
                    />
                    <Bar dataKey="profit" radius={[0, 4, 4, 0]}>
                      {profitChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.profit > 50000 ? "#22c55e" : entry.profit > 30000 ? "#eab308" : "#ef4444"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Profit Details */}
              <div className="space-y-2">
                {profitAnalysis.slice(0, 5).map((item, i) => (
                  <div key={i} className={`bg-slate-800 rounded-xl p-3 border ${item.isInSeason ? "border-green-500/30" : "border-slate-700"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{item.icon}</span>
                        <div>
                          <span className="font-medium text-white">{isBn ? item.cropBn : item.crop}</span>
                          {item.isInSeason && (
                            <span className="ml-2 text-xs px-1.5 py-0.5 bg-green-600/30 text-green-300 rounded">
                              {isBn ? "মৌসুমে" : "In Season"}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-green-400">৳{item.expectedProfit.toLocaleString()}</div>
                        <div className="text-xs text-slate-400">{item.profitMargin}% margin</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 mt-2 text-xs">
                      <div className="bg-slate-700/50 rounded p-1.5 text-center">
                        <div className="text-slate-400">{isBn ? "ফলন" : "Yield"}</div>
                        <div className="text-white">{item.yield} kg</div>
                      </div>
                      <div className="bg-slate-700/50 rounded p-1.5 text-center">
                        <div className="text-slate-400">{isBn ? "দাম" : "Price"}</div>
                        <div className="text-white">৳{item.price}/kg</div>
                      </div>
                      <div className="bg-slate-700/50 rounded p-1.5 text-center">
                        <div className="text-slate-400">{isBn ? "খরচ" : "Cost"}</div>
                        <div className="text-white">৳{item.totalCost.toLocaleString()}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Loss Risk View - with Chart */}
          {activeView === "loss" && (
            <div className="space-y-4">
              <div className="bg-red-900/20 border border-red-500/20 rounded-xl p-3">
                <div className="flex items-center gap-2 text-red-300">
                  <TrendingDown size={18} />
                  <span className="font-medium">
                    {isBn ? "ক্ষতির ঝুঁকি বিশ্লেষণ" : "Loss Risk Analysis"}
                  </span>
                </div>
                <p className="text-xs text-red-200/70 mt-1">
                  {isBn 
                    ? "আবহাওয়ার পরিস্থিতি বিশ্লেষণ করে ক্ষতির সম্ভাবনা"
                    : "Risk of loss based on weather conditions"
                  }
                </p>
              </div>

              {/* Loss Risk Chart */}
              <div className="bg-slate-800 rounded-xl p-3">
                <h4 className="text-sm font-medium text-slate-300 mb-3">
                  {isBn ? "ঝুঁকি তুলনা" : "Risk Comparison"}
                </h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={lossChartData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis type="number" stroke="#94a3b8" fontSize={10} domain={[0, 100]} />
                    <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} width={80} />
                    <Tooltip 
                      contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
                      labelStyle={{ color: "#fff" }}
                    />
                    <Bar dataKey="risk" radius={[0, 4, 4, 0]} name={isBn ? "ঝুঁকি" : "Risk"}>
                      {lossChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.risk > 60 ? "#ef4444" : entry.risk > 40 ? "#eab308" : "#22c55e"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Risk Details */}
              <div className="space-y-2">
                {profitAnalysis
                  .sort((a, b) => b.riskScore - a.riskScore)
                  .slice(0, 5).map((item, i) => (
                  <div key={i} className={`bg-slate-800 rounded-xl p-3 border ${
                    item.lossRisk === "High" ? "border-red-500/30" :
                    item.lossRisk === "Medium" ? "border-yellow-500/30" : "border-green-500/30"
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{item.icon}</span>
                        <span className="font-medium text-white">{isBn ? item.cropBn : item.crop}</span>
                      </div>
                      <div className={`text-sm font-bold px-2 py-1 rounded-full ${
                        item.lossRisk === "High" ? "bg-red-600 text-white" :
                        item.lossRisk === "Medium" ? "bg-yellow-600 text-white" : "bg-green-600 text-white"
                      }`}>
                        {isBn 
                          ? (item.lossRisk === "High" ? "বেশি ঝুঁকি" : item.lossRisk === "Medium" ? "মাঝারি ঝুঁকি" : "কম ঝুঁকি")
                          : item.lossRisk
                        }
                      </div>
                    </div>
                    <div className="mt-2">
                      <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>{isBn ? "আবহাওয়া ঝুঁকি স্কোর" : "Weather Risk Score"}</span>
                        <span className={item.riskScore > 60 ? "text-red-400" : item.riskScore > 40 ? "text-yellow-400" : "text-green-400"}>
                          {item.riskScore}%
                        </span>
                      </div>
                      <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${
                            item.riskScore > 60 ? "bg-red-500" :
                            item.riskScore > 40 ? "bg-yellow-500" : "bg-green-500"
                          }`}
                          style={{ width: `${item.riskScore}%` }}
                        />
                      </div>
                    </div>
                    {item.riskScore > 40 && (
                      <div className="mt-2 flex items-center gap-1 text-xs text-red-400">
                        <AlertTriangle size={12} />
                        {isBn ? "সতর্কতা: আবহাওয়া পরিস্থিতি অনুকূল নয়" : "Warning: Weather conditions not favorable"}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
