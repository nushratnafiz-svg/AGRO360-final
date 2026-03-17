"use client";

import { useState } from "react";
import { MapPin, Plus, Trash2, Edit2, CheckCircle, Wheat, Droplets, Thermometer, Leaf, AlertTriangle } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";

interface Farm {
  id: string;
  name: string;
  location: string;
  areaBigha: number;
  soilType: string;
  currentCrop: string;
  plantingDate: string;
  status: "active" | "fallow" | "preparing";
}

const FARM_STATUS_COLORS = {
  active: "bg-green-900/30 border-green-500/30 text-green-300",
  fallow: "bg-yellow-900/30 border-yellow-500/30 text-yellow-300",
  preparing: "bg-blue-900/30 border-blue-500/30 text-blue-300",
};

export function MultiFarmManager() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const isEn = lang === "en";
  const isHi = lang === "hi";
  
  const [farms, setFarms] = useState<Farm[]>(() => {
    const saved = localStorage.getItem("agriai_farms");
    if (saved) return JSON.parse(saved);
    return [
      {
        id: "1",
        name: "Main Field",
        location: "Dhaka, Bangladesh",
        areaBigha: 5,
        soilType: "Loamy",
        currentCrop: "Boro Rice",
        plantingDate: "2024-01-15",
        status: "active",
      },
    ];
  });
  
  const [selectedFarm, setSelectedFarm] = useState<string | null>(farms[0]?.id || null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFarm, setNewFarm] = useState<Partial<Farm>>({
    name: "",
    location: "",
    areaBigha: 1,
    soilType: "Loamy",
    currentCrop: "",
    status: "active",
  });

  const saveFarms = (updated: Farm[]) => {
    setFarms(updated);
    localStorage.setItem("agriai_farms", JSON.stringify(updated));
  };

  const addFarm = () => {
    if (!newFarm.name || !newFarm.areaBigha) return;
    
    const farm: Farm = {
      id: Date.now().toString(),
      name: newFarm.name,
      location: newFarm.location || "Unknown",
      areaBigha: newFarm.areaBigha || 1,
      soilType: newFarm.soilType || "Loamy",
      currentCrop: newFarm.currentCrop || "None",
      plantingDate: new Date().toISOString().split("T")[0],
      status: newFarm.status || "active",
    };
    
    saveFarms([...farms, farm]);
    setNewFarm({ name: "", location: "", areaBigha: 1, soilType: "Loamy", currentCrop: "", status: "active" });
    setShowAddForm(false);
  };

  const deleteFarm = (id: string) => {
    if (confirm(isEn ? "Delete this farm?" : isHi ? "इस खेत को हटाएं?" : "এই খামার মুছবেন?")) {
      const updated = farms.filter(f => f.id !== id);
      saveFarms(updated);
      if (selectedFarm === id) setSelectedFarm(updated[0]?.id || null);
    }
  };

  const currentFarm = farms.find(f => f.id === selectedFarm);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MapPin size={18} className="text-green-400" />
          <h3 className="font-bold text-slate-100">
            {isEn ? "My Farms" : isHi ? "मेरे खेत" : "আমার খামার"}
          </h3>
          <span className="bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded-full">
            {farms.length}
          </span>
        </div>
        
        <button
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-500 text-white text-sm rounded-lg transition"
        >
          <Plus size={14} />
          {isEn ? "Add Farm" : isHi ? "खेत जोड़ें" : "খামার যোগ করুন"}
        </button>
      </div>

      {/* Farm Tabs */}
      <div className="flex gap-1 p-2 overflow-x-auto border-b border-slate-700">
        {farms.map(farm => (
          <button
            key={farm.id}
            onClick={() => setSelectedFarm(farm.id)}
            className={`flex-shrink-0 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
              selectedFarm === farm.id
                ? "bg-green-600 text-white"
                : "bg-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            {farm.name}
          </button>
        ))}
      </div>

      {/* Farm Details */}
      {currentFarm ? (
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-semibold text-lg text-white">{currentFarm.name}</h4>
            <button
              onClick={() => deleteFarm(currentFarm.id)}
              className="p-1.5 text-red-400 hover:bg-red-900/30 rounded-lg transition"
            >
              <Trash2 size={14} />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-800 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">
                {isEn ? "Location" : isHi ? "स्थान" : "অবস্থান"}
              </div>
              <div className="text-white flex items-center gap-1">
                <MapPin size={12} />
                {currentFarm.location}
              </div>
            </div>
            
            <div className="bg-slate-800 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">
                {isEn ? "Area" : isHi ? "क्षेत्रफल" : "জমির পরিমাণ"}
              </div>
              <div className="text-white">
                {currentFarm.areaBigha} {isEn ? "Bigha" : isHi ? "बीघा" : "বিঘা"}
              </div>
            </div>
            
            <div className="bg-slate-800 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">
                {isEn ? "Soil Type" : isHi ? "मिट्टी का प्रकार" : "মাটির ধরন"}
              </div>
              <div className="text-white flex items-center gap-1">
                <Leaf size={12} />
                {currentFarm.soilType}
              </div>
            </div>
            
            <div className="bg-slate-800 rounded-lg p-3">
              <div className="text-xs text-slate-400 mb-1">
                {isEn ? "Current Crop" : isHi ? "वर्तमान फसल" : "বর্তমান ফসল"}
              </div>
              <div className="text-white flex items-center gap-1">
                <Wheat size={12} />
                {currentFarm.currentCrop}
              </div>
            </div>
          </div>

          <div className={`p-3 rounded-lg border ${FARM_STATUS_COLORS[currentFarm.status]}`}>
            <span className="text-sm font-medium">
              {currentFarm.status === "active" 
                ? (isEn ? "🌾 Active Growing" : isHi ? "🌾 सक्रिय विकास" : "🌾 সক্রিয় চাষ")
                : currentFarm.status === "fallow"
                ? (isEn ? "💤 Fallow" : isHi ? "💤 परती" : "💤 পতিত")
                : (isEn ? "🔄 Preparing" : isHi ? "🔄 तैयारी" : "🔄 প্রস্তুতি")
              }
            </span>
          </div>
        </div>
      ) : (
        <div className="p-8 text-center text-slate-500">
          <MapPin size={32} className="mx-auto mb-2 opacity-50" />
          <p>{isEn ? "No farms added" : isHi ? "कोई खेत नहीं जोड़ा" : "কোনো খামার যোগ করা হয়নি"}</p>
        </div>
      )}

      {/* Add Farm Form */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-md w-full p-5 space-y-4">
            <h3 className="font-bold text-lg text-white">
              {isEn ? "Add New Farm" : isHi ? "नया खेत जोड़ें" : "নতুন খামার যোগ করুন"}
            </h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400">
                  {isEn ? "Farm Name *" : isHi ? "खेत का नाम *" : "খামারের নাম *"}
                </label>
                <input
                  type="text"
                  value={newFarm.name}
                  onChange={e => setNewFarm(f => ({ ...f, name: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                  placeholder={isEn ? "e.g., North Field" : isHi ? "उत्तर खेत" : "উত্তর জমি"}
                />
              </div>
              
              <div>
                <label className="text-xs text-slate-400">
                  {isEn ? "Location" : isHi ? "स्थान" : "অবস্থান"}
                </label>
                <input
                  type="text"
                  value={newFarm.location}
                  onChange={e => setNewFarm(f => ({ ...f, location: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-400">
                    {isEn ? "Area (Bigha)" : isHi ? "क्षेत्र (बीघा)" : "জমি (বিঘা)"}
                  </label>
                  <input
                    type="number"
                    value={newFarm.areaBigha}
                    onChange={e => setNewFarm(f => ({ ...f, areaBigha: parseFloat(e.target.value) }))}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                  />
                </div>
                
                <div>
                  <label className="text-xs text-slate-400">
                    {isEn ? "Soil Type" : isHi ? "मिट्टी" : "মাটি"}
                  </label>
                  <select
                    value={newFarm.soilType}
                    onChange={e => setNewFarm(f => ({ ...f, soilType: e.target.value }))}
                    className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                  >
                    <option value="Loamy">{isEn ? "Loamy" : isHi ? "दोमट" : "লোয়ামি"}</option>
                    <option value="Clay">{isEn ? "Clay" : isHi ? "मिट्टी" : "কাদা"}</option>
                    <option value="Sandy">{isEn ? "Sandy" : isHi ? "बालू" : "বালি"}</option>
                    <option value="Silty">{isEn ? "Silty" : isHi ? "गाद" : "সিল্টি"}</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="text-xs text-slate-400">
                  {isEn ? "Current Crop" : isHi ? "वर्तमान फसल" : "বর্তমান ফসল"}
                </label>
                <input
                  type="text"
                  value={newFarm.currentCrop}
                  onChange={e => setNewFarm(f => ({ ...f, currentCrop: e.target.value }))}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white text-sm"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setShowAddForm(false)}
                className="flex-1 py-2.5 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition"
              >
                {isEn ? "Cancel" : isHi ? "रद्द" : "বাতিল"}
              </button>
              <button
                onClick={addFarm}
                className="flex-1 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-500 transition"
              >
                {isEn ? "Add Farm" : isHi ? "जोड़ें" : "যোগ করুন"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
