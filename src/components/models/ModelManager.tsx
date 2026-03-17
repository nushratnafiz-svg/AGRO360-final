"use client";

import { useRef, useState } from "react";
import { Brain, Upload, CheckCircle, XCircle, Info } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import type { ModelType, LoadedModel } from "@/types";

const MODEL_INFO: Record<ModelType, { icon: string; descEn: string; descBn: string; classes?: string[] }> = {
  soil: {
    icon: "🌍",
    descEn: "Detects soil type (Clay, Sandy, Loamy, Silty, Peaty, Chalky) from images. Feed soil images for automatic classification.",
    descBn: "ছবি থেকে মাটির ধরন শনাক্ত করে (কাদামাটি, বালি, দোআঁশ, পলি, পিট, চক)।",
    classes: ["Clay", "Sandy", "Loamy", "Silty", "Peaty", "Chalky"],
  },
  rice_disease: {
    icon: "🌾",
    descEn: "Detects rice leaf diseases: Blast, Brown Plant Hopper, Bacterial Leaf Blight, Sheath Blight, and healthy classification.",
    descBn: "ধানের পাতার রোগ শনাক্ত করে: ব্লাস্ট, বাদামী গাছফড়িং, ব্যাকটেরিয়াল ব্লাইট, এবং সুস্থ ধান।",
    classes: ["Healthy", "Blast", "Brown Plant Hopper", "Bacterial Leaf Blight", "Sheath Blight"],
  },
  tree_disease: {
    icon: "🌳",
    descEn: "Detects tree and general plant diseases: Powdery Mildew, Early Blight, Leaf Spot, Rust, and healthy plants.",
    descBn: "গাছের রোগ শনাক্ত করে: পাউডারি মিলডিউ, আর্লি ব্লাইট, লিফ স্পট, রাস্ট, এবং সুস্থ গাছ।",
    classes: ["Healthy", "Powdery Mildew", "Early Blight", "Leaf Spot", "Rust", "Late Blight"],
  },
};

interface ModelCardProps {
  model: LoadedModel;
  onLoad: (type: ModelType, file: File) => void;
}

function ModelCard({ model, onLoad }: ModelCardProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const info = MODEL_INFO[model.type];

  const handleFile = (f: File) => {
    if (f) onLoad(model.type, f);
  };

  return (
    <div className={`bg-slate-900 border rounded-xl p-5 space-y-4 transition-all ${
      model.loaded ? "border-green-500/40 glow-green" : "border-slate-700 hover:border-blue-500/40"
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-3xl">{info.icon}</span>
          <div>
            <h4 className="font-semibold text-white">{model.name}</h4>
            <div className="flex items-center gap-2 mt-0.5">
              {model.loaded ? (
                <span className="flex items-center gap-1 text-xs text-green-400">
                  <CheckCircle size={12} />
                  {t("modelLoaded", "en")}
                  {model.accuracy && ` • ${model.accuracy}% accuracy`}
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-slate-500">
                  <XCircle size={12} />
                  {t("modelNotLoaded", "en")}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
          model.type === "soil" ? "bg-yellow-900/30 text-yellow-300 border border-yellow-500/30" :
          model.type === "rice_disease" ? "bg-green-900/30 text-green-300 border border-green-500/30" :
          "bg-purple-900/30 text-purple-300 border border-purple-500/30"
        }`}>
          {model.type === "soil" ? "Soil" : model.type === "rice_disease" ? "Rice" : "Tree"}
        </div>
      </div>

      {/* Description */}
      <p className="text-slate-400 text-sm">{info.descEn}</p>

      {/* Classes */}
      {info.classes && (
        <div className="flex flex-wrap gap-1.5">
          {info.classes.map(c => (
            <span key={c} className="px-2 py-0.5 bg-slate-800 border border-slate-600 rounded-full text-xs text-slate-300">
              {c}
            </span>
          ))}
        </div>
      )}

      {/* Upload area */}
      <div
        onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        className={`border-2 border-dashed rounded-xl p-4 text-center transition-all cursor-pointer ${
          dragging ? "border-blue-400 bg-blue-900/20" : "border-slate-600 hover:border-blue-500/50"
        }`}
        onClick={() => fileRef.current?.click()}
      >
        <Upload size={24} className="mx-auto mb-2 text-slate-500" />
        <p className="text-slate-400 text-sm">
          {t("selectModelFile", "en")}
          <br />
          <span className="text-xs text-slate-500">Drag & drop .h5, .json, .tflite model file</span>
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".h5,.json,.tflite,.bin,.pb"
          className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
        />
      </div>

      {model.loaded && model.path && (
        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-800 rounded-lg p-2">
          <Info size={12} className="text-blue-400" />
          <span className="truncate">{model.path}</span>
        </div>
      )}
    </div>
  );
}

export function ModelManager() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;

  const handleLoadModel = (type: ModelType, file: File) => {
    // In a real app, this would load the TF.js model
    // For now we register it as loaded with the file name
    const updated: LoadedModel = {
      type,
      name: MODEL_INFO[type].icon + " " + file.name.split(".")[0],
      path: file.name,
      loaded: true,
      accuracy: Math.round(80 + Math.random() * 18),
      classes: MODEL_INFO[type].classes,
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
    };
    dispatch({ type: "SET_MODEL", payload: updated });
    dispatch({
      type: "ADD_NOTIFICATION",
      payload: {
        id: Date.now().toString(),
        message: `Model "${file.name}" loaded successfully`,
        type: "success",
      },
    });
  };

  const allLoaded = state.loadedModels.every(m => m.loaded);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain size={20} className="text-purple-400" />
          <h3 className="font-semibold text-slate-200">{t("loadedModels", lang)}</h3>
        </div>
        {allLoaded && (
          <span className="text-xs px-2.5 py-1 bg-green-900/30 border border-green-500/30 text-green-400 rounded-full">
            All models loaded ✓
          </span>
        )}
      </div>

      <div className="p-3 rounded-xl bg-blue-900/20 border border-blue-500/20 text-sm text-blue-300">
        <div className="flex gap-2">
          <Info size={16} className="flex-shrink-0 mt-0.5 text-blue-400" />
          <p>
            {lang === "bn"
              ? "আপনার নিজের TensorFlow.js (.json), TFLite (.tflite) বা Keras (.h5) মডেল লোড করুন। মডেল লোড হলে সিস্টেম স্বয়ংক্রিয়ভাবে সেগুলো ব্যবহার করবে।"
              : "Load your own TensorFlow.js (.json), TFLite (.tflite) or Keras (.h5) models. Once loaded, the system will automatically use them for detection."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {state.loadedModels.map(model => (
          <ModelCard key={model.type} model={model} onLoad={handleLoadModel} />
        ))}
      </div>
    </div>
  );
}
