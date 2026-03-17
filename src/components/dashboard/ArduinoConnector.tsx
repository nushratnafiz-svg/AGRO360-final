"use client";

import { useState, useCallback } from "react";
import { Cpu, Wifi, WifiOff, RefreshCw, AlertCircle } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";

const BAUD_RATES = [9600, 19200, 38400, 57600, 115200];

export function ArduinoConnector() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const [port, setPort] = useState(state.settings.arduinoPort);
  const [baud, setBaud] = useState(state.settings.arduinoBaudRate);
  const [ports, setPorts] = useState<string[]>(["COM3", "COM4", "COM5", "/dev/ttyUSB0", "/dev/ttyACM0"]);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshPorts = useCallback(async () => {
    // Web Serial API to list available ports
    if ("serial" in navigator) {
      try {
        const available = await (navigator.serial as { getPorts(): Promise<{ getInfo(): { usbProductId?: number; usbVendorId?: number } }[]> }).getPorts();
        if (available.length > 0) {
          setPorts(available.map((_, i) => `Port ${i + 1}`));
        }
      } catch {
        console.log("Serial API not fully supported");
      }
    }
  }, []);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      // Try Web Serial API if available
      if ("serial" in navigator) {
        const serial = navigator.serial as {
          requestPort(options?: { filters?: { usbProductId?: number; usbVendorId?: number }[] }): Promise<{
            open(opts: { baudRate: number }): Promise<void>;
            readable: ReadableStream;
          }>;
        };
        const serialPort = await serial.requestPort();
        await serialPort.open({ baudRate: baud });
        dispatch({ type: "SET_ARDUINO_CONNECTED", payload: { connected: true, port: "Web Serial" } });
        dispatch({ type: "ADD_NOTIFICATION", payload: { id: Date.now().toString(), message: "Arduino connected via Web Serial!", type: "success" } });
      } else {
        // Fallback: simulate connection
        await new Promise(r => setTimeout(r, 1000));
        dispatch({ type: "SET_ARDUINO_CONNECTED", payload: { connected: true, port } });
        dispatch({ type: "ADD_NOTIFICATION", payload: { id: Date.now().toString(), message: `Connected to ${port} (Demo mode)`, type: "info" } });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Connection failed";
      setError(msg);
      dispatch({ type: "SET_ARDUINO_CONNECTED", payload: { connected: false, port: "" } });
    } finally {
      setConnecting(false);
    }
  }, [baud, port, dispatch]);

  const disconnect = useCallback(() => {
    dispatch({ type: "SET_ARDUINO_CONNECTED", payload: { connected: false, port: "" } });
    setError(null);
  }, [dispatch]);

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu size={18} className={state.isArduinoConnected ? "text-green-400" : "text-slate-500"} />
          <span className="font-semibold text-slate-200 text-sm">{t("arduinoConnection", lang)}</span>
        </div>
        <div className={`flex items-center gap-1.5 text-xs font-semibold ${
          state.isArduinoConnected ? "text-green-400" : "text-slate-500"
        }`}>
          {state.isArduinoConnected ? <Wifi size={14} /> : <WifiOff size={14} />}
          {state.isArduinoConnected ? `${t("connected", lang)} — ${state.arduinoPort}` : t("disconnected", lang)}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-xs text-slate-400 mb-1 block">{t("selectPort", lang)}</label>
          <div className="flex gap-1">
            <select
              value={port}
              onChange={e => setPort(e.target.value)}
              disabled={state.isArduinoConnected}
              className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-xs focus:border-blue-500 focus:outline-none disabled:opacity-50"
            >
              {ports.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <button
              onClick={() => void refreshPorts()}
              className="p-1.5 bg-slate-800 border border-slate-600 rounded-lg text-slate-400 hover:text-white hover:border-blue-500 transition"
              title={t("refreshPorts", lang)}
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>
        <div>
          <label className="text-xs text-slate-400 mb-1 block">{t("baudRate", lang)}</label>
          <select
            value={baud}
            onChange={e => setBaud(parseInt(e.target.value))}
            disabled={state.isArduinoConnected}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-2 py-1.5 text-white text-xs focus:border-blue-500 focus:outline-none disabled:opacity-50"
          >
            {BAUD_RATES.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 text-xs text-red-400 bg-red-900/20 border border-red-500/30 rounded-lg p-2">
          <AlertCircle size={12} />
          {error}
        </div>
      )}

      <div className="flex gap-2">
        {!state.isArduinoConnected ? (
          <button
            onClick={() => void connect()}
            disabled={connecting}
            className="flex-1 py-2 bg-green-600/20 border border-green-500/40 text-green-400 rounded-lg text-sm font-medium hover:bg-green-600/30 transition disabled:opacity-50 flex items-center justify-center gap-1.5"
          >
            <Wifi size={14} />
            {connecting ? (lang === "bn" ? "সংযুক্ত হচ্ছে..." : "Connecting...") : t("connect", lang)}
          </button>
        ) : (
          <button
            onClick={disconnect}
            className="flex-1 py-2 bg-red-600/20 border border-red-500/40 text-red-400 rounded-lg text-sm font-medium hover:bg-red-600/30 transition flex items-center justify-center gap-1.5"
          >
            <WifiOff size={14} />
            {t("disconnect", lang)}
          </button>
        )}
      </div>

      {/* Arduino code hint */}
      <details className="group">
        <summary className="cursor-pointer text-xs text-slate-500 hover:text-slate-300 transition">
          {lang === "bn" ? "আর্ডুইনো কোড দেখুন ▼" : "Show Arduino sketch ▼"}
        </summary>
        <pre className="mt-2 p-3 bg-slate-950 rounded-lg text-xs text-slate-400 overflow-x-auto border border-slate-700">
{`#include <DHT.h>
#define DHT_PIN 2
#define SOIL_PIN A0
DHT dht(DHT_PIN, DHT11);

void setup() {
  Serial.begin(9600);
  dht.begin();
}

void loop() {
  float temp = dht.readTemperature();
  float hum = dht.readHumidity();
  int soil = analogRead(SOIL_PIN);
  
  Serial.print("T:");  Serial.print(temp);
  Serial.print(",H:"); Serial.print(hum);
  Serial.print(",S:"); Serial.println(soil);
  delay(2000);
}`}
        </pre>
      </details>
    </div>
  );
}
