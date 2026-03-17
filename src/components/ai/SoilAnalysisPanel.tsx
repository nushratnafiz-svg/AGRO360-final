"use client";

import { useState, useCallback, useRef } from "react";
import { Microscope, Upload, Brain, ChevronDown, ChevronUp } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { SOIL_PROFILES } from "@/lib/soilKnowledge";
import type { SoilType, SoilAnalysis } from "@/types";

const SOIL_TYPES: SoilType[] = ["Clay", "Sandy", "Loamy", "Silty", "Peaty", "Chalky"];

const SOIL_COLORS: Record<SoilType, string> = {
  Clay:    "#8B4513",
  Sandy:   "#F4A460",
  Loamy:   "#8B6914",
  Silty:   "#A0522D",
  Peaty:   "#3D2B1F",
  Chalky:  "#F5F5DC",
  Unknown: "#64748b",
};

export function SoilAnalysisPanel() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const soilModel = state.loadedModels.find(m => m.type === "soil");
  const [analyzing, setAnalyzing] = useState(false);
  const [manualSoil, setManualSoil] = useState<SoilType | "">("");
  const [showDetails, setShowDetails] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const runAnalysis = useCallback(async (soilTypeOverride?: SoilType) => {
    const sensor = state.sensorData;
    setAnalyzing(true);

    // Determine soil type
    let detectedType: SoilType = soilTypeOverride ?? "Unknown";
    let confidence = 85;

    if (!soilTypeOverride) {
      if (soilModel?.loaded) {
        // If model is loaded, use it (placeholder - real TF.js inference)
        detectedType = "Loamy"; confidence = 87;
      } else if (sensor) {
        // Heuristic detection from sensors
        if (sensor.soilMoisturePercent > 70 && sensor.ph > 6.5) detectedType = "Clay";
        else if (sensor.soilMoisturePercent < 30) detectedType = "Sandy";
        else if (sensor.ph < 5.5) detectedType = "Peaty";
        else if (sensor.ph > 7.5) detectedType = "Chalky";
        else detectedType = "Loamy";
        confidence = 72;
      }
    }

    const profile = SOIL_PROFILES[detectedType];
    const result: SoilAnalysis = {
      type: detectedType,
      confidence,
      ph: sensor?.ph ?? 6.5,
      nutrients: {
        nitrogen: (sensor?.nitrogen ?? 30) < 20 ? "Low" : (sensor?.nitrogen ?? 30) > 60 ? "High" : "Medium",
        phosphorus: (sensor?.phosphorus ?? 20) < 15 ? "Low" : (sensor?.phosphorus ?? 20) > 45 ? "High" : "Medium",
        potassium: (sensor?.potassium ?? 150) < 100 ? "Low" : (sensor?.potassium ?? 150) > 300 ? "High" : "Medium",
      },
      characteristics: profile.characteristics,
      imageSource: "combined",
      timestamp: new Date(),
    };

    dispatch({ type: "SET_SOIL_ANALYSIS", payload: result });
    setAnalyzing(false);
  }, [state.sensorData, soilModel, dispatch]);

  const analysis = state.soilAnalysis;
  const profile = analysis ? SOIL_PROFILES[analysis.type] : null;

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-slate-200 flex items-center gap-2">
          <Microscope size={18} className="text-green-400" />
          {t("soilAnalysis", lang)}
        </h3>
        {analysis && (
          <span className="text-xs text-slate-400">
            {new Date(analysis.timestamp).toLocaleTimeString()}
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => void runAnalysis()}
          disabled={analyzing}
          className="flex items-center gap-1.5 px-4 py-2 bg-green-600/20 border border-green-500/40 text-green-400 rounded-lg text-sm font-medium hover:bg-green-600/30 transition disabled:opacity-50"
        >
          <Brain size={14} />
          {analyzing ? t("analyzing", lang) : t("analyzeNow", lang)}
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="flex items-center gap-1.5 px-4 py-2 bg-blue-600/20 border border-blue-500/40 text-blue-400 rounded-lg text-sm font-medium hover:bg-blue-600/30 transition"
        >
          <Upload size={14} />
          {lang === "bn" ? "ছবি আপলোড" : "Upload Image"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden"
          onChange={() => void runAnalysis()} />
      </div>

      {/* Manual override */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-xs text-slate-400">{lang === "bn" ? "ম্যানুয়াল মাটির ধরন:" : "Manual soil type:"}</span>
        {SOIL_TYPES.map(s => (
          <button
            key={s}
            onClick={() => { setManualSoil(s); void runAnalysis(s); }}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
              manualSoil === s
                ? "bg-blue-600 border-blue-500 text-white"
                : "bg-slate-800 border-slate-600 text-slate-300 hover:border-blue-500"
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Result */}
      {analysis && profile && (
        <div className="space-y-3">
          {/* Main result */}
          <div className="flex items-center gap-4 p-4 rounded-xl border border-slate-600 bg-slate-800">
            <div className="w-14 h-14 rounded-full border-4 border-slate-600 flex-shrink-0"
                 style={{ background: SOIL_COLORS[analysis.type] }} />
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-xl font-bold text-white">{analysis.type} Soil</h4>
                <span className="text-xs px-2 py-0.5 rounded-full bg-green-900/40 border border-green-500/30 text-green-300">
                  {analysis.confidence.toFixed(0)}% {t("confidence", lang)}
                </span>
              </div>
              <p className="text-slate-400 text-sm mt-1">
                {lang === "bn" ? profile.descriptionBn : profile.description}
              </p>
              <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                pH range: {profile.phRange[0]} - {profile.phRange[1]}
              </div>
            </div>
          </div>

          {/* Nutrient status */}
          <div className="grid grid-cols-3 gap-2">
            {[
              { label: "N", nameBn: "নাইট্রোজেন", val: analysis.nutrients.nitrogen },
              { label: "P", nameBn: "ফসফরাস", val: analysis.nutrients.phosphorus },
              { label: "K", nameBn: "পটাশিয়াম", val: analysis.nutrients.potassium },
            ].map(({ label, nameBn, val }) => (
              <div key={label} className={`rounded-lg p-3 text-center border ${
                val === "Low" ? "bg-red-900/20 border-red-500/30" :
                val === "High" ? "bg-blue-900/20 border-blue-500/30" :
                "bg-green-900/20 border-green-500/30"
              }`}>
                <div className="text-lg font-bold text-white">{label}</div>
                <div className="text-xs text-slate-400">{lang === "bn" ? nameBn : label === "N" ? "Nitrogen" : label === "P" ? "Phosphorus" : "Potassium"}</div>
                <div className={`text-sm font-semibold mt-1 ${
                  val === "Low" ? "text-red-400" : val === "High" ? "text-blue-400" : "text-green-400"
                }`}>{lang === "bn" ? (val === "Low" ? "কম" : val === "High" ? "বেশি" : "মাঝারি") : val}</div>
              </div>
            ))}
          </div>

          {/* Characteristics toggle */}
          <button
            onClick={() => setShowDetails(d => !d)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 text-sm hover:border-blue-500/50 transition"
          >
            <span>{t("soilCharacteristics", lang)}</span>
            {showDetails ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
          {showDetails && (
            <div className="grid grid-cols-1 gap-1 pl-2">
              {(lang === "bn" ? profile.characteristicsBn : profile.characteristics).map((c, i) => (
                <div key={i} className="flex gap-2 text-sm text-slate-300">
                  <span className="text-green-400 mt-0.5">•</span>{c}
                </div>
              ))}
            </div>
          )}

          {/* Recommended plants for this soil */}
          <div>
            <p className="text-xs text-slate-400 mb-2">{lang === "bn" ? "এই মাটিতে ভালো ফসল:" : "Good crops for this soil:"}</p>
            <div className="flex flex-wrap gap-1.5">
              {profile.defaultPlants.map(p => (
                <span key={p} className="px-2.5 py-1 bg-green-900/30 border border-green-500/30 rounded-full text-green-300 text-xs font-medium">
                  {p}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {!analysis && !analyzing && (
        <div className="text-center py-8 text-slate-500">
          <Microscope size={40} className="mx-auto mb-2 opacity-30" />
          <p className="text-sm">{lang === "bn" ? "মাটি বিশ্লেষণ শুরু করতে বোতামে ক্লিক করুন" : "Click Analyze Now to start soil detection"}</p>
        </div>
      )}
    </div>
  );
}
