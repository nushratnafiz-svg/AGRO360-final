"use client";

import { useEffect } from "react";
import { CheckCircle, AlertTriangle, XCircle, Info, X } from "lucide-react";
import { useAppStore } from "@/store/appStore";

const icons = {
  success: <CheckCircle size={16} className="text-green-400" />,
  warning: <AlertTriangle size={16} className="text-yellow-400" />,
  error: <XCircle size={16} className="text-red-400" />,
  info: <Info size={16} className="text-blue-400" />,
};

const colors = {
  success: "border-green-500/30 bg-green-900/20",
  warning: "border-yellow-500/30 bg-yellow-900/20",
  error: "border-red-500/30 bg-red-900/20",
  info: "border-blue-500/30 bg-blue-900/20",
};

export function NotificationToast() {
  const { state, dispatch } = useAppStore();

  useEffect(() => {
    if (state.notifications.length === 0) return;
    const last = state.notifications[state.notifications.length - 1];
    const timer = setTimeout(() => {
      dispatch({ type: "REMOVE_NOTIFICATION", payload: last.id });
    }, 4000);
    return () => clearTimeout(timer);
  }, [state.notifications, dispatch]);

  if (state.notifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 max-w-xs">
      {state.notifications.map(n => (
        <div
          key={n.id}
          className={`flex items-start gap-2 px-4 py-3 rounded-xl border shadow-xl backdrop-blur-sm ${colors[n.type]}`}
          style={{ animation: "slideIn 0.2s ease" }}
        >
          {icons[n.type]}
          <p className="text-sm text-white flex-1">{n.message}</p>
          <button
            onClick={() => dispatch({ type: "REMOVE_NOTIFICATION", payload: n.id })}
            className="text-slate-400 hover:text-white transition"
          >
            <X size={14} />
          </button>
        </div>
      ))}
      <style>{`@keyframes slideIn { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }`}</style>
    </div>
  );
}
