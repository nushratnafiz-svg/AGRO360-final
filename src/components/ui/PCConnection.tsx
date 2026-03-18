"use client";

import { useState, useEffect, useCallback } from "react";
import { Wifi, WifiOff, RefreshCw, Server, Key, Smartphone, CheckCircle, XCircle, QrCode } from "lucide-react";
import { useAppStore } from "@/store/appStore";

interface PCConnectionProps {
  compact?: boolean;
}

export function PCConnection({ compact = false }: PCConnectionProps) {
  const { state, dispatch } = useAppStore();
  const [hubId, setHubId] = useState("");
  const [password, setPassword] = useState("");
  const [customIP, setCustomIP] = useState("");
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hubName, setHubName] = useState("PC Hub");

  const lang = state.settings.language;
  const isEn = lang === "en";
  const isBn = lang === "bn";
  const isHi = lang === "hi";

  const connectToHub = useCallback((ip: string, pwd: string) => {
    if (!ip || !pwd) return;
    
    setConnecting(true);
    setError(null);

    const wsUrl = `ws://${ip}/ws`;
    console.log("Connecting to Hub:", wsUrl);

    const wsConn = new WebSocket(wsUrl);

    wsConn.onopen = () => {
      console.log("Connected to Hub!");
    };

    wsConn.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        
        if (msg.type === 'hello') {
          wsConn.send(JSON.stringify({ type: 'auth', password: pwd, name: "Mobile" }));
        }
        
        if (msg.type === 'auth_success') {
          setConnected(true);
          setConnecting(false);
          setWs(wsConn);
          setHubName(msg.hubName || "PC Hub");
          localStorage.setItem("agriai_hub_ip", ip);
          localStorage.setItem("agriai_hub_pwd", pwd);
        }
        
        if (msg.type === 'auth_failed') {
          setError(msg.message || "Authentication failed");
          setConnecting(false);
          wsConn.close();
        }
        
        if (msg.type === 'sensor') {
          const data = msg.data;
          dispatch({
            type: "SET_SENSOR_DATA",
            payload: {
              temperature: data.temperature || 0,
              humidity: data.humidity || 0,
              soilMoisture: data.soilMoisture || 0,
              soilMoisturePercent: data.soilMoisture || 0,
              ph: data.ph || 7,
              nitrogen: data.nitrogen || 0,
              phosphorus: data.phosphorus || 0,
              potassium: data.potassium || 0,
              light: data.light || 0,
              timestamp: data.timestamp || Date.now(),
            },
          });
          setLastSync(new Date());
        }
      } catch (e) {}
    };

    wsConn.onerror = () => {
      setError("Connection failed");
      setConnecting(false);
    };

    wsConn.onclose = () => {
      setConnected(false);
      setConnecting(false);
      setWs(null);
    };

    setTimeout(() => {
      if (wsConn.readyState === WebSocket.CONNECTING) {
        setError("Connection timeout");
        setConnecting(false);
        wsConn.close();
      }
    }, 10000);
  }, [dispatch]);

  const disconnect = () => {
    if (ws) {
      ws.close();
      setWs(null);
    }
    setConnected(false);
  };

  const handleConnect = () => {
    const ip = customIP || "192.168.1.100:8765";
    connectToHub(ip, password);
  };

  useEffect(() => {
    const savedIP = localStorage.getItem("agriai_hub_ip");
    const savedPwd = localStorage.getItem("agriai_hub_pwd");
    
    if (savedIP && savedPwd) {
      setCustomIP(savedIP);
      setPassword(savedPwd);
      connectToHub(savedIP, savedPwd);
    } else {
      // Set default port
      setCustomIP("192.168.1.100:8765");
    }
  }, []);

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        {connected ? (
          <div className="flex items-center gap-2 text-green-400">
            <Server size={16} />
            <span className="text-xs">{hubName}</span>
            <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          </div>
        ) : (
          <div className="flex items-center gap-2 text-slate-500">
            <WifiOff size={16} />
            <span className="text-xs">{isEn ? "Offline" : isHi ? "ऑफ़लाइन" : "অফলাইন"}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {connected ? (
            <Wifi size={18} className="text-green-400" />
          ) : (
            <Smartphone size={18} className="text-slate-400" />
          )}
          <h3 className="font-bold text-slate-100">
            {isEn ? "Connect to PC Hub" : isHi ? "PC हब से कनेक्ट करें" : "PC হাবে সংযুক্ত করুন"}
          </h3>
        </div>
        
        {connected && (
          <div className="flex items-center gap-2">
            <CheckCircle size={14} className="text-green-400" />
            <span className="text-xs text-green-400">{hubName}</span>
          </div>
        )}
      </div>

      <div className="p-5 space-y-4">
        {error && (
          <div className="bg-red-900/30 border border-red-500/50 text-red-300 px-3 py-2 rounded-lg text-sm flex items-center gap-2">
            <XCircle size={16} />
            {error}
          </div>
        )}

        {connected ? (
          <div className="space-y-4">
            <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-4 text-center">
              <CheckCircle size={32} className="mx-auto mb-2 text-green-400" />
              <p className="font-medium text-green-400">
                {isEn ? "Connected to PC Hub!" : isHi ? "PC हब से कनेक्ट!" : "PC হাবে সংযুক্ত!"}
              </p>
              <p className="text-sm text-slate-400 mt-1">
                {lastSync ? `${isEn ? "Last sync:" : isHi ? "अंतिम सिंक:" : "শেষ সিঙ্ক:"} ${lastSync.toLocaleTimeString()}` : ""}
              </p>
            </div>
            <button
              onClick={disconnect}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2"
            >
              <WifiOff size={18} />
              {isEn ? "Disconnect" : isHi ? "डिस्कनेक्ट" : "বিচ্ছিন্ন করুন"}
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-3">
              <div>
                <label className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                  <Smartphone size={14} />
                  {isEn ? "PC Hub IP Address" : isHi ? "PC हब आईपी" : "PC হাব IP ঠিকানা"}
                </label>
                <input
                  type="text"
                  value={customIP}
                  onChange={(e) => setCustomIP(e.target.value)}
                  placeholder={isEn ? "192.168.1.100:8080" : isHi ? "192.168.1.100:8080" : "192.168.1.100:8080"}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm"
                />
              </div>
              
              <div>
                <label className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                  <Key size={14} />
                  {isEn ? "Hub Password" : isHi ? "हब पासवर्ड" : "হাব পাসওয়ার্ড"}
                </label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isEn ? "Enter hub password (e.g., ABC123)" : isHi ? "पासवर्ड दर्ज करें" : "পাসওয়ার্ড লিখুন"}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm font-mono uppercase"
                />
              </div>
            </div>

            <button
              onClick={handleConnect}
              disabled={connecting || !password || !customIP}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-slate-600 text-white py-3 px-4 rounded-xl font-medium flex items-center justify-center gap-2"
            >
              {connecting ? (
                <>
                  <RefreshCw size={18} className="animate-spin" />
                  {isEn ? "Connecting..." : isHi ? "कनेक्ट हो रहा है..." : "সংযুক্ত হচ্ছে..."}
                </>
              ) : (
                <>
                  <Wifi size={18} />
                  {isEn ? "Connect to Hub" : isHi ? "हब से कनेक्ट करें" : "হাবে সংযুক্ত করুন"}
                </>
              )}
            </button>

            <div className="bg-slate-800 rounded-xl p-4 text-xs text-slate-400 space-y-2">
              <strong className="text-slate-300 flex items-center gap-2">
                <QrCode size={14} />
                {isEn ? "How to connect:" : isHi ? "कनेक्ट कैसे करें:" : "কীভাবে সংযুক্ত করবেন:"}
              </strong>
              <ol className="list-decimal list-inside mt-2 space-y-1.5">
                <li>{isEn ? "Run PC Hub on your computer" : isHi ? "कंप्यूटर पर PC Hub चलाएं" : "কম্পিউটারে PC Hub চালান"}</li>
                <li>{isEn ? "Enter IP Address shown on PC Hub" : isHi ? "PC Hub पर दिखा IP दर्ज करें" : "PC Hub-এ দেখানো IP লিখুন"}</li>
                <li>{isEn ? "Enter Password shown on PC Hub" : isHi ? "PC Hub पर दिखा पासवर्ड दर्ज करें" : "PC Hub-এ দেখানো পাসওয়ার্ড লিখুন"}</li>
                <li>{isEn ? "Both devices on same WiFi" : isHi ? "दोनों एक ही WiFi पर" : "দুটি একই WiFi-তে"}</li>
              </ol>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PCConnection;
