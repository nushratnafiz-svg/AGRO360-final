"use client";

import { useState, useEffect, useCallback } from "react";
import { Wifi, WifiOff, RefreshCw, Server, Key, Smartphone, CheckCircle, XCircle, Radio, Globe, Home } from "lucide-react";
import { useAppStore } from "@/store/appStore";

interface PCConnectionProps {
  compact?: boolean;
}

export function PCConnection({ compact = false }: PCConnectionProps) {
  const { state, dispatch } = useAppStore();
  const [mode, setMode] = useState<"host" | "connect">("connect");
  const [hubId, setHubId] = useState("");
  const [password, setPassword] = useState("");
  const [customIP, setCustomIP] = useState("");
  const [cloudIP, setCloudIP] = useState("");
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hubName, setHubName] = useState("Agri360");
  const [availableHubs, setAvailableHubs] = useState<any[]>([]);

  const lang = state.settings.language;
  const isEn = lang === "en";
  const isBn = lang === "bn";
  const isHi = lang === "hi";

  const connectToHub = useCallback((url: string, pwd: string, isCloud: boolean = false) => {
    if (!url || !pwd) return;
    
    setConnecting(true);
    setError(null);

    const wsUrl = isCloud ? `ws://${cloudIP}/ws` : `ws://${url}/ws`;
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
          setHubName(msg.hubName || "Agri360");
          localStorage.setItem("agriai_hub_ip", url);
          localStorage.setItem("agriai_hub_pwd", pwd);
          localStorage.setItem("agriai_cloud_ip", cloudIP);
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
        
        if (msg.type === 'hub_list') {
          setAvailableHubs(msg.hubs || []);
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
  }, [dispatch, cloudIP]);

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

  const handleCloudConnect = () => {
    if (!cloudIP || !password) return;
    connectToHub("", password, true);
  };

  useEffect(() => {
    const savedIP = localStorage.getItem("agriai_hub_ip");
    const savedPwd = localStorage.getItem("agriai_hub_pwd");
    const savedCloud = localStorage.getItem("agriai_cloud_ip");
    
    if (savedIP && savedPwd) {
      setCustomIP(savedIP);
      setPassword(savedPwd);
    }
    if (savedCloud) {
      setCloudIP(savedCloud);
    } else {
      setCloudIP("localhost:10000");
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
      <div className="px-5 py-4 border-b border-slate-700">
        <h3 className="font-bold text-slate-100 flex items-center gap-2">
          <Radio className="text-green-400" size={20} />
          {isEn ? "Agri360 Connection" : isHi ? "Agri360 कनेक्शन" : "Agri360 সংযোগ"}
        </h3>
      </div>

      {/* Mode Selection */}
      <div className="px-5 py-3 border-b border-slate-700 flex gap-2">
        <button
          onClick={() => setMode("connect")}
          className={`flex-1 py-2 px-4 rounded-lg font-medium flex items-center justify-center gap-2 ${
            mode === "connect" 
              ? "bg-green-600 text-white" 
              : "bg-slate-800 text-slate-400"
          }`}
        >
          <Globe size={18} />
          {isEn ? "Connect" : isHi ? "कनेक्ट" : "সংযুক্ত"}
        </button>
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
                {isEn ? "Connected to Agri360!" : isHi ? "Agri360 से कनेक्ट!" : "Agri360-এ সংযুক্ত!"}
              </p>
              <p className="text-sm text-slate-400 mt-1">{hubName}</p>
              <p className="text-xs text-slate-500 mt-1">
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
            {/* Cloud/Internet Connection */}
            <div className="bg-purple-900/20 border border-purple-500/30 rounded-xl p-4">
              <h4 className="font-medium text-purple-400 mb-3 flex items-center gap-2">
                <Globe size={16} />
                {isEn ? "🌐 Internet/Cloud Connection" : isHi ? "🌐 इंटरनेट/क्लाउड" : "🌐 ইন্টারনেট/ক্লাউড"}
              </h4>
              <div className="space-y-2">
                <input
                  type="text"
                  value={cloudIP}
                  onChange={(e) => setCloudIP(e.target.value)}
                  placeholder={isEn ? "Cloud Server IP (e.g., your-server:10000)" : "ক্লাউড সার্ভার IP"}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm"
                />
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isEn ? "Hub Password" : "হাব পাসওয়ার্ড"}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm font-mono uppercase"
                />
                <button
                  onClick={handleCloudConnect}
                  disabled={connecting || !password || !cloudIP}
                  className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-slate-600 text-white py-2.5 px-4 rounded-lg font-medium flex items-center justify-center gap-2"
                >
                  {connecting ? <RefreshCw size={18} className="animate-spin" /> : <Globe size={18} />}
                  {isEn ? "Connect via Cloud" : isHi ? "क्लाउड से कनेक्ट" : "ক্লাউডে সংযুক্ত করুন"}
                </button>
              </div>
            </div>

            {/* Local WiFi Connection */}
            <div className="bg-blue-900/20 border border-blue-500/30 rounded-xl p-4">
              <h4 className="font-medium text-blue-400 mb-3 flex items-center gap-2">
                <Wifi size={16} />
                {isEn ? "📶 Local WiFi Connection" : isHi ? "📶 लोकल वाईफाई" : "📶 স্থানীয় WiFi"}
              </h4>
              <div className="space-y-2">
                <input
                  type="text"
                  value={customIP}
                  onChange={(e) => setCustomIP(e.target.value)}
                  placeholder={isEn ? "PC IP Address (e.g., 192.168.1.100:8765)" : "PC IP ঠিকানা"}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm"
                />
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isEn ? "Hub Password" : "হাব পাসওয়ার্ড"}
                  className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2.5 text-white text-sm font-mono uppercase"
                />
                <button
                  onClick={handleConnect}
                  disabled={connecting || !password || !customIP}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-600 text-white py-2.5 px-4 rounded-lg font-medium flex items-center justify-center gap-2"
                >
                  {connecting ? <RefreshCw size={18} className="animate-spin" /> : <Wifi size={18} />}
                  {isEn ? "Connect via WiFi" : isHi ? "वाईफाई से कनेक्ट" : "WiFi-এ সংযুক্ত করুন"}
                </button>
              </div>
            </div>

            <div className="bg-slate-800 rounded-xl p-4 text-xs text-slate-400">
              <strong className="text-slate-300">{isEn ? "How to connect:" : isHi ? "कनेक्ट कैसे करें:" : "কীভাবে সংযুক্ত করবেন:"}</strong>
              <ol className="list-decimal list-inside mt-2 space-y-1">
                <li>{isEn ? "Run Agri360 on PC with Arduino" : isHi ? "PC पर Agri360 चलाएं" : "PC-তে Agri360 চালান"}</li>
                <li>{isEn ? "Use Cloud for internet (anywhere)" : isHi ? "इंटरनेट के लिए क्लाउड का उपयोग करें" : "ইন্টারনেটের জন্য ক্লাউড ব্যবহার করুন"}</li>
                <li>{isEn ? "Use WiFi for same network" : isHi ? "same network के लिए WiFi का उপयोग करें" : "একই নেটওয়ার্কের জন্য WiFi ব্যবহার করুন"}</li>
              </ol>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default PCConnection;
