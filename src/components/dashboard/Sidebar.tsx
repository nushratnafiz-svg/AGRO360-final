"use client";

import {
  LayoutDashboard, Cpu, Camera, Microscope, Sprout,
  Stethoscope, Calculator, MessageSquare, Settings, Brain,
  ChevronLeft, ChevronRight, Leaf, Activity, TrendingUp, Cloud
} from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";

const NAV_ITEMS = [
  { id: "dashboard",  iconEl: <LayoutDashboard size={20} />, key: "dashboard" as const },
  { id: "sensors",    iconEl: <Activity size={20} />,        key: "sensors" as const },
  { id: "camera",     iconEl: <Camera size={20} />,          key: "camera" as const },
  { id: "soil",       iconEl: <Microscope size={20} />,      key: "soilAnalysis" as const },
  { id: "weather",    iconEl: <Cloud size={20} />,           key: "weatherAnalysis" as const },
  { id: "market",     iconEl: <TrendingUp size={20} />,      key: "market" as const },
  { id: "plants",     iconEl: <Sprout size={20} />,          key: "plantAdvice" as const },
  { id: "disease",    iconEl: <Stethoscope size={20} />,     key: "diseaseDetection" as const },
  { id: "fertilizer", iconEl: <Calculator size={20} />,      key: "fertilizer" as const },
  { id: "chat",       iconEl: <MessageSquare size={20} />,   key: "aiChat" as const },
  { id: "models",     iconEl: <Brain size={20} />,          key: "models" as const },
  { id: "settings",   iconEl: <Settings size={20} />,        key: "settings" as const },
];

const NAV_COLORS: Record<string, string> = {
  dashboard: "#3b82f6",
  sensors: "#06b6d4",
  camera: "#8b5cf6",
  soil: "#f59e0b",
  weather: "#0ea5e9",
  market: "#22c55e",
  plants: "#22c55e",
  disease: "#ef4444",
  fertilizer: "#f97316",
  chat: "#6366f1",
  models: "#a855f7",
  settings: "#64748b",
};

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;

  return (
    <aside className={`flex flex-col bg-slate-950 border-r border-slate-800 transition-all duration-300 ${
      collapsed ? "w-16" : "w-56"
    } min-h-screen sticky top-0 flex-shrink-0`}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-slate-800">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-green-500 to-blue-600 flex items-center justify-center flex-shrink-0">
          <Leaf size={16} className="text-white" />
        </div>
        {!collapsed && (
          <div>
            <div className="font-bold text-white text-sm leading-tight">AgriAI</div>
            <div className="text-slate-500 text-xs">Smart Farming</div>
          </div>
        )}
      </div>

      {/* Status indicators */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-slate-800 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Arduino</span>
            <span className={state.isArduinoConnected ? "text-green-400" : "text-slate-600"}>
              {state.isArduinoConnected ? "● Connected" : "○ Offline"}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Camera</span>
            <span className={state.isCameraActive ? "text-red-400" : "text-slate-600"}>
              {state.isCameraActive ? "● Live" : "○ Off"}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-500">Models</span>
            <span className="text-purple-400">{state.loadedModels.filter(m => m.loaded).length}/3</span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 py-3 space-y-1 px-2">
        {NAV_ITEMS.map(({ id, iconEl, key }) => {
          const isActive = state.activeTab === id;
          const color = NAV_COLORS[id];
          return (
            <button
              key={id}
              onClick={() => dispatch({ type: "SET_ACTIVE_TAB", payload: id })}
              className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-xl transition-all text-left ${
                isActive
                  ? "text-white"
                  : "text-slate-500 hover:text-slate-300"
              }`}
              style={isActive ? { background: `${color}20`, border: `1px solid ${color}40` } : {}}
              title={collapsed ? t(key, lang) : undefined}
            >
              <div style={{ color: isActive ? color : undefined }}>{iconEl}</div>
              {!collapsed && (
                <span className="text-sm font-medium truncate">{t(key, lang)}</span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="flex items-center justify-center p-3 border-t border-slate-800 text-slate-500 hover:text-white hover:bg-slate-800 transition"
      >
        {collapsed ? <ChevronRight size={18} /> : <><ChevronLeft size={16} /><span className="ml-1 text-xs">Collapse</span></>}
      </button>
    </aside>
  );
}
