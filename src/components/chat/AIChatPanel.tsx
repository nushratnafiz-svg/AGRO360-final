"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Bot, User, Trash2, Lightbulb } from "lucide-react";
import { useAppStore } from "@/store/appStore";
import { t } from "@/lib/translations";
import { getSuggestedQuestions, generateAIResponse } from "@/lib/aiEngine";
import type { ChatMessage } from "@/types";

export function AIChatPanel() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const suggestions = getSuggestedQuestions(lang);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [state.chatMessages]);

  const sendMessage = useCallback(async (msg?: string) => {
    const text = (msg ?? input).trim();
    if (!text) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
      timestamp: new Date(),
    };
    dispatch({ type: "ADD_CHAT_MESSAGE", payload: userMsg });
    setInput("");
    setIsTyping(true);

    // Simulate thinking delay
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 700));

    try {
      // Use local AI engine (works offline)
      const response = generateAIResponse(text, {
        soilType: state.soilAnalysis?.type,
        sensorData: state.sensorData ?? undefined,
        language: lang,
        systemMode: state.systemMode,
        weather: state.weather ? { description: state.weather.description } : undefined,
        activeCropName: state.activeCropName || undefined,
      });

      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response,
        timestamp: new Date(),
      };
      dispatch({ type: "ADD_CHAT_MESSAGE", payload: aiMsg });
    } catch {
      const errMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: lang === "bn" ? "দুঃখিত, একটি সমস্যা হয়েছে। আবার চেষ্টা করুন।" : "Sorry, something went wrong. Please try again.",
        timestamp: new Date(),
      };
      dispatch({ type: "ADD_CHAT_MESSAGE", payload: errMsg });
    } finally {
      setIsTyping(false);
    }
  }, [input, lang, state.soilAnalysis, state.sensorData, state.systemMode, state.weather, state.activeCropName, dispatch]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl flex flex-col h-full min-h-[500px]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-700 flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-green-600/30 border border-green-500/40 flex items-center justify-center">
            <Bot size={16} className="text-green-400" />
          </div>
          <div>
            <div className="font-semibold text-slate-200 text-sm">{t("aiAdvisor", lang)}</div>
            <div className="text-xs text-green-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" />
              {lang === "bn" ? "অনলাইন" : "Online"}
            </div>
          </div>
        </div>
        <button
          onClick={() => dispatch({ type: "CLEAR_CHAT" })}
          className="text-slate-500 hover:text-red-400 transition p-1.5 rounded-lg hover:bg-red-900/20"
          title={t("clearChat", lang)}
        >
          <Trash2 size={16} />
        </button>
      </div>

      {/* Suggested questions */}
      {state.chatMessages.length === 0 && (
        <div className="p-4 border-b border-slate-700/50 flex-shrink-0">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 mb-2">
            <Lightbulb size={12} className="text-yellow-400" />
            {t("suggestedQuestions", lang)}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {suggestions.slice(0, 4).map((q, i) => (
              <button
                key={i}
                onClick={() => void sendMessage(q)}
                className="px-3 py-1.5 bg-slate-800 border border-slate-600 hover:border-blue-500/50 rounded-full text-xs text-slate-300 hover:text-white transition"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {state.chatMessages.length === 0 && (
          <div className="text-center py-8">
            <Bot size={48} className="mx-auto mb-3 text-slate-600" />
            <p className="text-slate-500 text-sm">
              {lang === "bn"
                ? "আমি আপনার কৃষি এআই পরামর্শদাতা। মাটি, ফসল, সার বা রোগ সম্পর্কে যেকোনো প্রশ্ন করুন!"
                : "I'm your agricultural AI advisor. Ask me anything about soil, crops, fertilizers, or plant diseases!"}
            </p>
          </div>
        )}

        {state.chatMessages.map(msg => (
          <div
            key={msg.id}
            className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.role === "assistant" && (
              <div className="w-7 h-7 rounded-full bg-green-600/30 border border-green-500/40 flex items-center justify-center flex-shrink-0 mt-1">
                <Bot size={14} className="text-green-400" />
              </div>
            )}
            <div className={`px-4 py-3 text-sm leading-relaxed ${
              msg.role === "user" ? "chat-user text-white" : "chat-ai text-slate-200"
            }`}>
              <div className="whitespace-pre-wrap" dangerouslySetInnerHTML={{ __html:
                msg.content
                  .replace(/\*\*(.*?)\*\*/g, "<strong class='text-white'>$1</strong>")
                  .replace(/\n/g, "<br/>")
              }} />
              <div className="text-xs opacity-50 mt-1">
                {new Date(msg.timestamp).toLocaleTimeString()}
              </div>
            </div>
            {msg.role === "user" && (
              <div className="w-7 h-7 rounded-full bg-blue-600/30 border border-blue-500/40 flex items-center justify-center flex-shrink-0 mt-1">
                <User size={14} className="text-blue-400" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-2 justify-start">
            <div className="w-7 h-7 rounded-full bg-green-600/30 border border-green-500/40 flex items-center justify-center">
              <Bot size={14} className="text-green-400" />
            </div>
            <div className="chat-ai px-4 py-3">
              <div className="flex gap-1">
                <span className="w-2 h-2 rounded-full bg-green-400 pulse-dot" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 rounded-full bg-green-400 pulse-dot" style={{ animationDelay: "200ms" }} />
                <span className="w-2 h-2 rounded-full bg-green-400 pulse-dot" style={{ animationDelay: "400ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-700 flex-shrink-0">
        <div className="flex gap-2 items-end">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t("typeMessage", lang)}
            rows={1}
            className="flex-1 bg-slate-800 border border-slate-600 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:border-blue-500 focus:outline-none resize-none"
            style={{ minHeight: 46, maxHeight: 120 }}
          />
          <button
            onClick={() => void sendMessage()}
            disabled={!input.trim() || isTyping}
            className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center hover:bg-blue-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0"
          >
            <Send size={18} />
          </button>
        </div>
        <p className="text-xs text-slate-600 mt-1.5">
          {lang === "bn" ? "Enter চাপুন পাঠাতে" : "Press Enter to send"} · {lang === "bn" ? "Shift+Enter নতুন লাইন" : "Shift+Enter for new line"}
        </p>
      </div>
    </div>
  );
}
