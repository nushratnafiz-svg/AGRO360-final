"use client";

import { useState, useCallback } from "react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { BookOpen, Plus, Trash2, Calendar, Thermometer, Droplets, FlaskConical } from "lucide-react";
import type { CropDiaryEntry } from "@/types";

const CROP_STAGES = ["Seedling", "Vegetative", "Flowering", "Fruiting", "Ready to Harvest"];
const CROP_STAGES_BN = ["চারা", "বৃদ্ধি", "ফুল ফোটা", "ফল ধরা", "কাটার সময়"];

export function FarmDiary() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const diary = state.cropDiary;
  const sensor = state.sensorData;
  const [isAdding, setIsAdding] = useState(false);
  const [notifCounter, setNotifCounter] = useState(0);
  const [newEntry, setNewEntry] = useState({ cropName: "", stage: CROP_STAGES[0], notes: "" });

  const addEntry = () => {
    if (!newEntry.cropName.trim()) return;
    
    const entry: CropDiaryEntry = {
      id: Date.now().toString(),
      date: new Date(),
      cropName: newEntry.cropName,
      stage: newEntry.stage,
      notes: newEntry.notes,
      sensorSnapshot: sensor ? {
        temperature: sensor.temperature,
        humidity: sensor.humidity,
        soilMoisturePercent: sensor.soilMoisturePercent,
        ph: sensor.ph,
      } : undefined,
    };
    
    dispatch({ type: "ADD_CROP_DIARY", payload: entry });
    setNewEntry({ cropName: "", stage: CROP_STAGES[0], notes: "" });
    setIsAdding(false);
  };

  const deleteEntry = useCallback((id: string) => {
    dispatch({ type: "DELETE_CROP_DIARY", payload: id });
    setNotifCounter(c => c + 1);
    dispatch({ type: "ADD_NOTIFICATION", payload: { id: `notif-${notifCounter + 1}`, message: "Entry deleted", type: "success" }});
  }, [dispatch, notifCounter]);

  return (
    <div className="bg-slate-900/80 backdrop-blur border border-slate-700/50 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <BookOpen className="text-green-400" size={20} />
          <h2 className="text-lg font-semibold text-white">{lang === "bn" ? "কৃষি ডায়রি" : "Farm Diary"}</h2>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-500 rounded-lg text-sm text-white transition-colors"
        >
          <Plus size={16} />
          {lang === "bn" ? "নতুন এন্ট্রি" : "Add Entry"}
        </button>
      </div>

      {/* Add new entry form */}
      {isAdding && (
        <div className="bg-slate-800 rounded-xl p-4 mb-4 space-y-3">
          <input
            type="text"
            placeholder={lang === "bn" ? "ফসলের নাম" : "Crop name"}
            value={newEntry.cropName}
            onChange={(e) => setNewEntry({ ...newEntry, cropName: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400"
          />
          <select
            value={newEntry.stage}
            onChange={(e) => setNewEntry({ ...newEntry, stage: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
          >
            {CROP_STAGES.map((stage, i) => (
              <option key={stage} value={stage}>
                {lang === "bn" ? CROP_STAGES_BN[i] : stage}
              </option>
            ))}
          </select>
          <textarea
            placeholder={lang === "bn" ? "নোটস" : "Notes"}
            value={newEntry.notes}
            onChange={(e) => setNewEntry({ ...newEntry, notes: e.target.value })}
            className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-400 h-20 resize-none"
          />
          <div className="flex gap-2">
            <button
              onClick={addEntry}
              className="flex-1 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-white font-medium"
            >
              {lang === "bn" ? "সংরক্ষণ" : "Save"}
            </button>
            <button
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 bg-slate-600 hover:bg-slate-500 rounded-lg text-white"
            >
              {lang === "bn" ? "বাতিল" : "Cancel"}
            </button>
          </div>
        </div>
      )}

      {/* Diary entries */}
      <div className="space-y-3 max-h-80 overflow-y-auto">
        {diary.length === 0 ? (
          <div className="text-center py-8 text-slate-400">
            <BookOpen size={40} className="mx-auto mb-2 opacity-50" />
            <p>{lang === "bn" ? "কোনো এন্ট্রি নেই" : "No entries yet"}</p>
            <p className="text-sm">{lang === "bn" ? "প্রথম এন্ট্রি যোগ করুন" : "Add your first entry"}</p>
          </div>
        ) : (
          diary.slice().reverse().map((entry) => (
            <div key={entry.id} className="bg-slate-800/50 rounded-xl p-3 border border-slate-700/30 hover:border-green-500/30 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-white">{entry.cropName}</span>
                    <span className="px-2 py-0.5 bg-blue-600/30 text-blue-300 text-xs rounded-full">
                      {lang === "bn" ? CROP_STAGES_BN[CROP_STAGES.indexOf(entry.stage)] : entry.stage}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400">{entry.notes}</p>
                  <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {new Date(entry.date).toLocaleDateString()}
                    </span>
                    {entry.sensorSnapshot && (
                      <>
                        <span className="flex items-center gap-1">
                          <Thermometer size={12} />
                          {entry.sensorSnapshot.temperature.toFixed(1)}°C
                        </span>
                        <span className="flex items-center gap-1">
                          <Droplets size={12} />
                          {entry.sensorSnapshot.soilMoisturePercent.toFixed(0)}%
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => deleteEntry(entry.id)}
                  className="p-1.5 text-slate-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
