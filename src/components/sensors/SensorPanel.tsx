"use client";

import { useEffect, useCallback, useState, useMemo } from "react";
import { Thermometer, Droplets, FlaskConical, Zap, Sun, Activity, RefreshCw, WifiOff } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import type { SensorData } from "@/types";
import { GaugeChart } from "@/components/ui/GaugeChart";
import {
  LineChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis
} from "recharts";

interface SensorCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  unit: string;
  color: string;
  min?: number;
  max?: number;
  status?: "good" | "warning" | "danger";
  showGauge?: boolean;
}

function SensorCard({ icon, label, value, unit, color, min = 0, max = 100, status = "good", showGauge }: SensorCardProps) {
  const statusColors = { good: "border-green-500/30", warning: "border-yellow-500/30", danger: "border-red-500/30" };
  const numVal = typeof value === "number" ? value : parseFloat(String(value));

  return (
    <div className={`bg-slate-900 border rounded-xl p-4 flex flex-col gap-2 ${statusColors[status]} hover:border-blue-500/50 transition-all`}
         style={{ borderColor: status === "good" ? `${color}40` : undefined }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg" style={{ background: `${color}20` }}>
            <div style={{ color }}>{icon}</div>
          </div>
          <span className="text-slate-400 text-sm font-medium">{label}</span>
        </div>
        <div className={`w-2 h-2 rounded-full ${status === "good" ? "bg-green-400" : status === "warning" ? "bg-yellow-400" : "bg-red-400"} pulse-dot`} />
      </div>
      {showGauge ? (
        <GaugeChart value={numVal} min={min} max={max} unit={unit} color={color} size={100} />
      ) : (
        <div className="flex items-end gap-1 mt-1">
          <span className="text-3xl font-bold text-white tabular-nums">
            {typeof value === "number" ? value.toFixed(1) : value}
          </span>
          <span className="text-slate-400 text-sm pb-1">{unit}</span>
        </div>
      )}
    </div>
  );
}

function getSensorStatus(key: string, value: number): "good" | "warning" | "danger" {
  const ranges: Record<string, { warn: [number, number]; danger: [number, number] }> = {
    temperature: { warn: [15, 38], danger: [5, 45] },
    humidity: { warn: [30, 85], danger: [10, 95] },
    soilMoisturePercent: { warn: [20, 80], danger: [5, 90] },
    ph: { warn: [5.5, 7.5], danger: [4.5, 8.5] },
  };
  const r = ranges[key];
  if (!r) return "good";
  if (value < r.danger[0] || value > r.danger[1]) return "danger";
  if (value < r.warn[0] || value > r.warn[1]) return "warning";
  return "good";
}

export function SensorPanel() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const sensor = state.sensorData;
  const history = state.sensorHistory;
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastSync, setLastSync] = useState<Date | null>(null);

  // Simulated sensor data generator
  const generateSensorData = useCallback((): SensorData => {
    const now = Date.now();
    const hour = new Date().getHours();
    const baseTemp = 25 + Math.sin((hour - 6) * Math.PI / 12) * 8;
    const baseHumid = 70 - Math.abs(hour - 14) * 3;
    
    return {
      temperature: parseFloat((baseTemp + (Math.random() - 0.5) * 4).toFixed(1)),
      humidity: parseFloat(Math.max(30, Math.min(95, baseHumid + (Math.random() - 0.5) * 10)).toFixed(1)),
      soilMoisture: Math.floor(400 + Math.random() * 200),
      soilMoisturePercent: parseFloat((50 + Math.random() * 30).toFixed(1)),
      ph: parseFloat((6.2 + Math.random() * 0.8).toFixed(2)),
      nitrogen: parseFloat((25 + Math.random() * 30).toFixed(1)),
      phosphorus: parseFloat((15 + Math.random() * 25).toFixed(1)),
      potassium: Math.floor(150 + Math.random() * 150),
      light: Math.floor(10000 + Math.random() * 60000),
      timestamp: new Date(),
    };
  }, []);

  const fetchSensorData = useCallback(async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const data = generateSensorData();
    dispatch({ type: "SET_SENSOR_DATA", payload: data });
    setLastSync(new Date());
    setIsRefreshing(false);
  }, [dispatch, isRefreshing, generateSensorData]);

  // Initial fetch and auto-refresh
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSensorData();
    }, 0);
    const intervalMs = Math.max(5000, (state.settings.autoRefreshInterval ?? 5) * 1000);
    const interval = setInterval(() => { fetchSensorData(); }, intervalMs);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [fetchSensorData, state.settings.autoRefreshInterval]);

  const chartData = history.slice(-20).map((s, i) => ({
    i,
    temp: s.temperature,
    hum: s.humidity,
    moisture: s.soilMoisturePercent,
  }));

  if (!sensor) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="skeleton h-32 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Sync status bar */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className={`w-2 h-2 rounded-full ${sensor ? "bg-green-400" : "bg-yellow-400"} pulse-dot`} />
          <span>{t("sensors", lang)} — {sensor ? new Date(sensor.timestamp).toLocaleTimeString() : t("loading", lang)}</span>
          {lastSync && (
            <span className="text-xs text-slate-500 ml-2">
              (Synced: {lastSync.toLocaleTimeString()})
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { void fetchSensorData(); }}
            disabled={isRefreshing}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs text-slate-300 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={14} className={isRefreshing ? "animate-spin" : ""} />
            {isRefreshing ? "Syncing..." : "Sync Now"}
          </button>
        </div>
      </div>

      {/* Sensor grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-3">
        <SensorCard
          icon={<Thermometer size={18} />} label={t("temperature", lang)}
          value={sensor.temperature} unit={t("celsius", lang)}
          color="#f97316" min={-10} max={50}
          status={getSensorStatus("temperature", sensor.temperature)}
        />
        <SensorCard
          icon={<Droplets size={18} />} label={t("humidity", lang)}
          value={sensor.humidity} unit={t("percent", lang)}
          color="#06b6d4" min={0} max={100}
          status={getSensorStatus("humidity", sensor.humidity)}
        />
        <SensorCard
          icon={<Droplets size={18} />} label={t("soilMoisture", lang)}
          value={sensor.soilMoisturePercent} unit={t("percent", lang)}
          color="#3b82f6" min={0} max={100}
          status={getSensorStatus("soilMoisturePercent", sensor.soilMoisturePercent)}
          showGauge
        />
        <SensorCard
          icon={<FlaskConical size={18} />} label={t("soilPH", lang)}
          value={sensor.ph} unit="pH"
          color="#a855f7" min={0} max={14}
          status={getSensorStatus("ph", sensor.ph)}
        />
        <SensorCard
          icon={<Activity size={18} />} label={t("nitrogen", lang)}
          value={sensor.nitrogen} unit={t("ppm", lang)}
          color="#22c55e" min={0} max={100}
          status={sensor.nitrogen < 20 ? "warning" : "good"}
        />
        <SensorCard
          icon={<Activity size={18} />} label={t("phosphorus", lang)}
          value={sensor.phosphorus} unit={t("ppm", lang)}
          color="#eab308" min={0} max={80}
          status={sensor.phosphorus < 15 ? "warning" : "good"}
        />
        <SensorCard
          icon={<Zap size={18} />} label={t("potassium", lang)}
          value={sensor.potassium} unit={t("ppm", lang)}
          color="#f97316" min={0} max={400}
          status={sensor.potassium < 100 ? "warning" : "good"}
        />
        <SensorCard
          icon={<Sun size={18} />} label={t("light", lang)}
          value={Math.round(sensor.light)} unit={t("lux", lang)}
          color="#fbbf24" min={0} max={100000}
          status="good"
        />
      </div>

      {/* History chart */}
      {chartData.length > 1 && (
        <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-slate-300 mb-3">Sensor History (Last 20 readings)</h3>
          <ResponsiveContainer width="100%" height={120}>
            <LineChart data={chartData}>
              <XAxis dataKey="i" hide />
              <Tooltip
                contentStyle={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 8 }}
                labelStyle={{ color: "#94a3b8" }}
              />
              <Line dataKey="temp" stroke="#f97316" dot={false} strokeWidth={2} name="Temp °C" />
              <Line dataKey="hum" stroke="#06b6d4" dot={false} strokeWidth={2} name="Humidity %" />
              <Line dataKey="moisture" stroke="#3b82f6" dot={false} strokeWidth={2} name="Soil Moisture %" />
            </LineChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            {[{ c: "#f97316", l: "Temperature" }, { c: "#06b6d4", l: "Humidity" }, { c: "#3b82f6", l: "Soil Moisture" }].map(({ c, l }) => (
              <div key={l} className="flex items-center gap-1 text-xs text-slate-400">
                <span className="w-3 h-0.5 inline-block rounded" style={{ background: c }} />
                {l}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
