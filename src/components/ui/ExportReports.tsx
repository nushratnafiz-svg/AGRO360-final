"use client";

import { useState } from "react";
import { FileText, Download, Calendar, Activity, Droplets, Leaf, AlertTriangle, CheckCircle, Loader2 } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";

interface ReportData {
  sensorData: any;
  weatherData: any;
  soilAnalysis: any;
  diseaseDetection: any;
  fertilizerCalc: any;
  marketData: any;
}

export function ExportReports() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const isEn = lang === "en";
  const isHi = lang === "hi";
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [reportType, setReportType] = useState<"csv" | "json">("csv");
  const [includeSections, setIncludeSections] = useState({
    sensors: true,
    weather: true,
    soil: true,
    disease: true,
    fertilizer: true,
    market: true,
  });

  const generateCSV = () => {
    const rows: string[] = [];
    
    // Header
    rows.push("AgriAI Export Report");
    rows.push(`Generated: ${new Date().toISOString()}`);
    rows.push("");
    
    // Sensor Data
    if (includeSections.sensors && state.sensorData) {
      rows.push("=== SENSOR DATA ===");
      const s = state.sensorData;
      rows.push(`Temperature,${s.temperature}°C`);
      rows.push(`Humidity,${s.humidity}%`);
      rows.push(`Soil Moisture,${s.soilMoisturePercent}%`);
      rows.push(`pH,${s.ph}`);
      rows.push(`Nitrogen,${s.nitrogen}ppm`);
      rows.push(`Phosphorus,${s.phosphorus}ppm`);
      rows.push(`Potassium,${s.potassium}ppm`);
      rows.push(`Light,${s.light} lux`);
      rows.push(`Timestamp,${new Date(s.timestamp).toISOString()}`);
      rows.push("");
    }
    
    // Weather Data
    if (includeSections.weather && state.weather) {
      rows.push("=== WEATHER DATA ===");
      const w = state.weather;
      rows.push(`Location,${w.location}`);
      rows.push(`Temperature,${w.temperature}°C`);
      rows.push(`Humidity,${w.humidity}%`);
      rows.push(`Description,${w.description}`);
      rows.push(`Wind Speed,${w.windSpeed} km/h`);
      rows.push(`Pressure,${w.pressure} hPa`);
      rows.push(`UV Index,${w.uvIndex}`);
      rows.push("");
    }
    
    // Soil Analysis
    if (includeSections.soil && state.soilAnalysis) {
      rows.push("=== SOIL ANALYSIS ===");
      const soil = state.soilAnalysis;
      rows.push(`Soil Type,${soil.type}`);
      rows.push(`Confidence,${soil.confidence}%`);
      rows.push("");
    }
    
    // Disease Detection
    if (includeSections.disease && state.diseaseDetection) {
      rows.push("=== DISEASE DETECTION ===");
      const d = state.diseaseDetection;
      rows.push(`Healthy,${d.healthyPercentage}%`);
      rows.push(`Detected,${d.detected}`);
      if (d.diseases.length > 0) {
        d.diseases.forEach((disease: any, i: number) => {
          rows.push(`Disease ${i + 1},${disease.name}`);
          rows.push(`Severity,${disease.severity}`);
          rows.push(`Confidence,${disease.confidence}%`);
        });
      }
      rows.push("");
    }
    
    // Market Data
    if (includeSections.market && state.marketAnalysis) {
      rows.push("=== MARKET DATA ===");
      state.marketAnalysis.slice(0, 10).forEach((m: any) => {
        rows.push(`${m.crop?.name || "Unknown"},${m.netProfitBDT || 0} BDT`);
      });
      rows.push("");
    }
    
    return rows.join("\n");
  };

  const generateJSON = () => {
    const data: ReportData = {
      sensorData: includeSections.sensors ? state.sensorData : null,
      weatherData: includeSections.weather ? state.weather : null,
      soilAnalysis: includeSections.soil ? state.soilAnalysis : null,
      diseaseDetection: includeSections.disease ? state.diseaseDetection : null,
      fertilizerCalc: includeSections.fertilizer ? state.fertilizerAdvice : null,
      marketData: includeSections.market ? state.marketAnalysis : null,
    };
    
    return JSON.stringify(data, null, 2);
  };

  const downloadReport = async () => {
    setIsGenerating(true);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const content = reportType === "csv" ? generateCSV() : generateJSON();
    const blob = new Blob([content], { type: reportType === "csv" ? "text/csv" : "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = `AgriAI_Report_${new Date().toISOString().split("T")[0]}.${reportType}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    setIsGenerating(false);
  };

  const sections = [
    { key: "sensors", label: isEn ? "Sensor Data" : isHi ? "सेंसर डेटा" : "সেন্সর ডেটা", icon: <Activity size={16} /> },
    { key: "weather", label: isEn ? "Weather Data" : isHi ? "मौसम डेटा" : "আবহাওয়া ডেটা", icon: <Droplets size={16} /> },
    { key: "soil", label: isEn ? "Soil Analysis" : isHi ? "मिट्टी विश्लेषण" : "মাটি বিশ্লেষণ", icon: <Leaf size={16} /> },
    { key: "disease", label: isEn ? "Disease Detection" : isHi ? "रोग पहचान" : "রোগ শনাক্তকরণ", icon: <AlertTriangle size={16} /> },
    { key: "market", label: isEn ? "Market Data" : isHi ? "बाजार डेटা" : "বাজার ডেটা", icon: <CheckCircle size={16} /> },
  ];

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-5">
      {/* Header */}
      <div className="flex items-center gap-2">
        <FileText size={20} className="text-blue-400" />
        <h3 className="font-semibold text-white">
          {isEn ? "Export Reports" : isHi ? "रिपोर्ट निर्यात करें" : "রিপোর্ট রপ্তানি"}
        </h3>
      </div>

      {/* Report Type */}
      <div className="space-y-2">
        <label className="text-sm text-slate-400">
          {isEn ? "Export Format" : isHi ? "निर्यात प्रारूप" : "রপ্তানি ফরম্যাট"}
        </label>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setReportType("csv")}
            className={`py-2.5 rounded-lg border text-sm font-medium transition-all ${
              reportType === "csv"
                ? "bg-blue-600/30 border-blue-500 text-blue-300"
                : "bg-slate-800 border-slate-600 text-slate-400 hover:border-blue-500/50"
            }`}
          >
            📄 CSV
          </button>
          <button
            onClick={() => setReportType("json")}
            className={`py-2.5 rounded-lg border text-sm font-medium transition-all ${
              reportType === "json"
                ? "bg-blue-600/30 border-blue-500 text-blue-300"
                : "bg-slate-800 border-slate-600 text-slate-400 hover:border-blue-500/50"
            }`}
          >
            📋 JSON
          </button>
        </div>
      </div>

      {/* Include Sections */}
      <div className="space-y-2">
        <label className="text-sm text-slate-400">
          {isEn ? "Include Sections" : isHi ? "शामिल करें" : "অন্তর্ভুক্ত করুন"}
        </label>
        <div className="space-y-2">
          {sections.map(section => (
            <label
              key={section.key}
              className="flex items-center gap-3 p-3 bg-slate-800 rounded-lg cursor-pointer hover:bg-slate-700/50 transition"
            >
              <input
                type="checkbox"
                checked={includeSections[section.key as keyof typeof includeSections]}
                onChange={e => setIncludeSections(s => ({ ...s, [section.key]: e.target.checked }))}
                className="w-4 h-4 rounded border-slate-600 bg-slate-700 text-blue-500 focus:ring-blue-500"
              />
              <span className="text-slate-300 flex items-center gap-2">
                {section.icon}
                {section.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Download Button */}
      <button
        onClick={downloadReport}
        disabled={isGenerating}
        className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-500 hover:to-indigo-500 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {isGenerating ? (
          <>
            <Loader2 size={20} className="animate-spin" />
            {isEn ? "Generating..." : isHi ? "जनरेट हो रहा है..." : "তৈরি হচ্ছে..."}
          </>
        ) : (
          <>
            <Download size={20} />
            {isEn ? "Download Report" : isHi ? "रिपोर्ट डाउनलोड करें" : "রিপোর্ট ডাউনলোড"}
          </>
        )}
      </button>

      {/* Info */}
      <div className="text-xs text-slate-500 text-center">
        {isEn 
          ? `Report includes data from: ${Object.values(includeSections).filter(Boolean).length} sections`
          : isHi
          ? `रिपोर्ट में शामिल: ${Object.values(includeSections).filter(Boolean).length} सेक्शन`
          : `রিপোর্টে অন্তর্ভুক্ত: ${Object.values(includeSections).filter(Boolean).length}টি সেকশন`
        }
      </div>
    </div>
  );
}
