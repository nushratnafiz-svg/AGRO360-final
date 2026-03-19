"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Mic, MicOff, Volume2, VolumeX, Bot, MessageCircle, Languages, Sparkles } from "lucide-react";
import { useAppStore } from "@/store/appStore";

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: { resultIndex: number; results: { isFinal: boolean; 0: { transcript: string } }[] }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceAssistantProps {
  compact?: boolean;
}

export function VoiceAssistant({ compact = false }: VoiceAssistantProps) {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [conversation, setConversation] = useState<{role: 'user' | 'assistant', text: string, lang: string}[]>([]);
  const [detectedLang, setDetectedLang] = useState<string>('en');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = speechSynthesis.getVoices();
      setVoices(availableVoices);
      const bnVoice = availableVoices.find(v => v.lang.includes('bn'));
      const enVoice = availableVoices.find(v => v.lang.includes('en') && v.lang.includes('US'));
      setSelectedVoice(bnVoice || enVoice || availableVoices[0] || null);
    };
    loadVoices();
    speechSynthesis.onvoiceschanged = loadVoices;
    return () => { recognitionRef.current?.stop(); };
  }, []);

  const speak = useCallback((text: string, targetLang: string = 'en') => {
    if (!voiceEnabled || !text) return;
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(v => targetLang === 'bn' ? v.lang.includes('bn') : v.lang.includes('en')) || selectedVoice;
    if (voice) { utterance.voice = voice; }
    utterance.rate = 0.9; utterance.pitch = 1; utterance.volume = 1;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    speechSynthesis.speak(utterance);
  }, [voiceEnabled, selectedVoice, voices]);

  const stopSpeaking = useCallback(() => { speechSynthesis.cancel(); setIsSpeaking(false); }, []);

  const detectLanguage = (text: string): string => {
    const bengaliChars = /[\u0980-\u09FF]/;
    return bengaliChars.test(text) ? 'bn' : 'en';
  };

  const getAnswer = useCallback((question: string): { answer: string, lang: string } => {
    const q = question.toLowerCase().trim();
    const detected = detectLanguage(question);
    const l = detected || lang;
    
    const responses: Record<string, { en: string, bn: string }> = {
      greeting: { en: "Hello! I'm Agri360 Voice Assistant. I can help you with farming, weather, sensors, fertilizers, crops, and more. Just ask me anything!", bn: "হ্যালো! আমি Agri360 ভয়েস অ্যাসিস্ট্যান্ট। আমি চাষাবাদ, আবহাওয়া, সেন্সর, সার, ফসল এবং আরও অনেক কিছুতে সাহায্য করতে পারি। যা জানতে চান বলুন!" },
      weather: { en: `Current weather: Temperature ${state.sensorData?.temperature?.toFixed(1) || '28'}°C, Humidity ${state.sensorData?.humidity?.toFixed(0) || '65'}%. Weather is clear today.`, bn: `বর্তমান আবহাওয়া: তাপমাত্রা ${state.sensorData?.temperature?.toFixed(1) || '২৮'}°C, আর্দ্রতা ${state.sensorData?.humidity?.toFixed(0) || '৬৫'}%। আজ আবহাওয়া পরিষ্কার।` },
      temperature: { en: `Current temperature is ${state.sensorData?.temperature?.toFixed(1) || '28'} degrees Celsius.`, bn: `বর্তমান তাপমাত্রা ${state.sensorData?.temperature?.toFixed(1) || '২৮'} ডিগ্রি সেলসিয়াস।` },
      humidity: { en: `Current humidity is ${state.sensorData?.humidity?.toFixed(0) || '65'} percent.`, bn: `বর্তমান আর্দ্রতা ${state.sensorData?.humidity?.toFixed(0) || '৬৫'} শতাংশ।` },
      soil: { en: `Soil moisture is ${state.sensorData?.soilMoisturePercent?.toFixed(0) || '45'} percent. Soil type is ${state.soilAnalysis?.type || 'Loamy'}.`, bn: `মাটির আর্দ্রতা ${state.sensorData?.soilMoisturePercent?.toFixed(0) || '৪৫'} শতাংশ। মাটির ধরন ${state.soilAnalysis?.type || 'লোমি'}।` },
      moisture: { en: `Soil moisture is ${state.sensorData?.soilMoisturePercent?.toFixed(0) || '45'} percent. ${(state.sensorData?.soilMoisturePercent || 45) < 30 ? 'Irrigation needed!' : 'Moisture is good.'}`, bn: `মাটির আর্দ্রতা ${state.sensorData?.soilMoisturePercent?.toFixed(0) || '৪৫'} শতাংশ। ${(state.sensorData?.soilMoisturePercent || 45) < 30 ? 'সেচ প্রয়োজন!' : 'আর্দ্রতা ভালো আছে।'}` },
      fertilizer: { en: "For 1 bigha rice field: Urea 120kg, DAP 50kg, MOP 40kg, Compost 2000kg. Total cost around 8000 BDT.", bn: "১ বিঘা ধানের জন্য: ইউরিয়া ১২০কেজি, ডিএপি ৫০কেজি, এমওপি ৪০কেজি, কম্পোস্ট ২০০০কেজি। মোট খরচ ৮০০০ টাকা।" },
      irrigation: { en: (state.sensorData?.soilMoisturePercent || 45) < 30 ? "Irrigation is recommended! Soil moisture is low." : "No irrigation needed now. Soil moisture is adequate.", bn: (state.sensorData?.soilMoisturePercent || 45) < 30 ? "সেচের পরামর্শ! মাটির আর্দ্রতা কম।" : "এখন সেচের প্রয়োজন নেই। মাটিতে পর্যাপ্ত আর্দ্রতা আছে।" },
      disease: { en: state.diseaseDetection?.detected ? `Warning! ${state.diseaseDetection.diseases.length} disease(s) detected. Check camera for details.` : "No diseases detected. Your crops look healthy!", bn: state.diseaseDetection?.detected ? `সতর্কতা! ${state.diseaseDetection.diseases.length}টি রোগ শনাক্ত হয়েছে।` : "কোনো রোগ শনাক্ত হয়নি। আপনার ফসল সুস্থ দেখাচ্ছে!" },
      harvest: { en: "Your crops are healthy. Expected harvest in 30-45 days depending on crop type.", bn: "আপনার ফসল সুস্থ আছে। ফসলের ধরনের উপর নির্ভর করে ৩০-৪৫ দিনের মধ্যে ফসল কাটা যাবে।" },
      crop_health: { en: `Crop health is ${state.diseaseDetection?.healthyPercentage?.toFixed(0) || '100'} percent healthy.`, bn: `ফসলের স্বাস্থ্য ${state.diseaseDetection?.healthyPercentage?.toFixed(0) || '১০০'} শতাংশ সুস্থ।` },
      npk: { en: `NPK Levels - Nitrogen: ${state.sensorData?.nitrogen?.toFixed(0) || '50'}, Phosphorus: ${state.sensorData?.phosphorus?.toFixed(0) || '40'}, Potassium: ${state.sensorData?.potassium?.toFixed(0) || '60'}`, bn: `NPK স্তর - নাইট্রোজেন: ${state.sensorData?.nitrogen?.toFixed(0) || '৫০'}, ফসফরাস: ${state.sensorData?.phosphorus?.toFixed(0) || '৪০'}, পটাশিয়াম: ${state.sensorData?.potassium?.toFixed(0) || '৬০'}` },
      light: { en: `Light level is ${((state.sensorData?.light || 0) / 1000).toFixed(1)}k lux.`, bn: `আলোর স্তর হলো ${((state.sensorData?.light || 0) / 1000).toFixed(1)}k লাক্স।` },
      ph: { en: `Soil pH level is ${state.sensorData?.ph?.toFixed(1) || '7.0'}.`, bn: `মাটির pH স্তর হলো ${state.sensorData?.ph?.toFixed(1) || '৭.০'}।` },
      market: { en: "Market prices: Rice 50 BDT/kg, Wheat 35, Corn 30, Potato 25, Vegetables 40-60 BDT/kg.", bn: "বাজার দাম: ধান ৫০ টাকা/কেজি, গম ৩৫, ভুট্টা ৩০, আলু ২৫, সবজি ৪০-৬০ টাকা/কেজি।" },
      price: { en: "Current market prices: Rice 50, Wheat 35, Corn 30, Potato 25, Vegetables 40-60 BDT per kg.", bn: "বর্তমান বাজার দাম: ধান ৫০, গম ৩৫, ভুট্টা ৩০, আলু ২৫, সবজি ৪০-৬০ টাকা কেজি।" },
      scheme: { en: "Government schemes: Agricultural input subsidy, Farm mechanization, Crop insurance, Agricultural credit. Check Schemes tab.", bn: "সরকারি প্রকল্প: কৃষি ইনপুট ভর্তুকি, কৃষি যান্ত্রিকীকরণ, ফসল বীমা, কৃষি ঋণ। স্কিম ট্যাব দেখুন।" },
      pest: { en: "Common pests: Stem borer for rice, Aphids for vegetables. Check Pesticide Database for solutions.", bn: "সাধারণ পোকা: ধানের কাটুই, সবজির এফিড। পেস্টিসাইড ডাটাবেসে সমাধান দেখুন।" },
      crop: { en: "Best crops this season: Rice, Wheat, Corn, Vegetables, Potato, Onion, Garlic, Chili.", bn: "এই মৌসুমের সেরা ফসল: ধান, গম, ভুট্টা, সবজি, আলু, পেঁয়াজ, রসুন, মরিচ।" },
      help: { en: "I can answer: Weather, Sensors, Soil, Fertilizer, Irrigation, Disease, Harvest, NPK, Market prices, Government schemes, Pests, Crop advice. What do you want to know?", bn: "আমি উত্তর দিতে পারি: আবহাওয়া, সেন্সর, মাটি, সার, সেচ, রোগ, ফসল কাটা, NPK, বাজার দাম, সরকারি প্রকল্প, পোকা, ফসল পরামর্শ। আপনি কী জানতে চান?" },
      commands: { en: "Voice commands: 'What's the weather?', 'How is my soil?', 'Tell me about fertilizer', 'Do I need irrigation?', 'Any diseases?', 'Market prices?', 'Government schemes?'", bn: "ভয়েস কমান্ড: 'আবহাওয়া কেমন?', 'মাটি কেমন?', 'সার সম্পর্কে বল', 'সেচ লাগবে?', 'কোনো রোগ আছে?', 'বাজার দাম কত?', 'সরকারি প্রকল্প?'" },
      dashboard: { en: "Opening Dashboard... You can see all sensors, weather, and crop health here.", bn: "ড্যাশবোর্ড খুলছি... এখানে সব সেন্সর, আবহাওয়া এবং ফসলের স্বাস্থ্য দেখতে পারবেন।" },
      weather_tab: { en: "Opening Weather tab... Check 7-day forecast and detailed weather information.", bn: "আবহাওয়া ট্যাব খুলছি... ৭ দিনের পূর্বাভাস এবং বিস্তারিত আবহাওয়া তথ্য দেখুন।" },
      sensor: { en: "Opening Sensors tab... View all sensor readings including temperature, humidity, soil moisture, and NPK.", bn: "সেন্সর ট্যাব খুলছি... তাপমাত্রা, আর্দ্রতা, মাটির আর্দ্রতা এবং NPK সহ সব সেন্সর রিডিং দেখুন।" },
      fertilizer_tab: { en: "Opening Fertilizer Calculator... Calculate fertilizer requirements for your field.", bn: "ফার্টিলাইজার ক্যালকুলেটর খুলছি... আপনার জমির জন্য সারের প্রয়োজনীয়তা গণনা করুন।" },
      camera: { en: "Opening Camera... Use camera to detect plant diseases.", bn: "ক্যামেরা খুলছি... গাছের রোগ সনাক্ত করতে ক্যামেরা ব্যবহার করুন।" },
      soil_analysis: { en: "Opening Soil Analysis... Analyze your soil type and nutrients.", bn: "মাটি বিশ্লেষণ খুলছি... আপনার মাটির ধরন এবং পুষ্টি বিশ্লেষণ করুন।" },
      plant_advice: { en: "Opening Plant Advice... Get AI-powered recommendations for your crops.", bn: "প্লান্ট অ্যাডভাইস খুলছি... আপনার ফসলের জন্য AI-পাওয়ারড সুপারিশ পান।" },
      market_tab: { en: "Opening Market... Check latest crop prices and market trends.", bn: "মার্কেট খুলছি... সর্বশেষ ফসলের দাম এবং বাজারের ট্রেন্ড দেখুন।" },
      schemes_tab: { en: "Opening Government Schemes... View available schemes for farmers.", bn: "সরকারি প্রকল্প খুলছি... কৃষকদের জন্য উপলব্ধ প্রকল্পগুলো দেখুন।" },
      chat: { en: "Opening AI Chat... Ask any farming related question.", bn: "এআই চ্যাট খুলছি... যেকোনো চাষাবাদ সম্পর্কে প্রশ্ন করুন।" },
      settings: { en: "Opening Settings... Configure your app preferences.", bn: "সেটিংস খুলছি... আপনার অ্যাপ পছন্দ কনফিগার করুন।" },
      thanks: { en: "You're welcome! Ask me anything else.", bn: "আপনাকে স্বাগতম! আর কিছু জানতে চাইলে বলুন।" },
      goodbye: { en: "Goodbye! Happy farming!", bn: "বিদায়! কৃষি কাজে সফলতা কামনা করছি!" },
      yes: { en: "Great! What would you like to know?", bn: "চমৎকার! আপনি কী জানতে চান?" },
      no: { en: "No problem. Let me know if you need anything else.", bn: "কোনো সমস্যা নেই। অন্য কিছু দরকার হলে বলুন।" },
      ok: { en: "Sure! What would you like to know?", bn: "অবশ্যই! আপনি কী জানতে চান?" },
      default: { en: "I didn't understand that. Say 'help' to see what I can answer, or ask about weather, sensors, soil, fertilizer, irrigation, disease, harvest, market prices, or government schemes.", bn: "আমি বুঝতে পারিনি। 'সাহায্য' বললে দেখতে পারেন আমি কী উত্তর দিতে পারি, অথবা আবহাওয়া, সেন্সর, মাটি, সার, সেচ, রোগ, ফসল কাটা, বাজার দাম বা সরকারি প্রকল্প সম্পর্কে জানতে চান।" }
    };

    let answer = responses.default;

    const keywords: Record<string, string[]> = {
      greeting: ['hello', 'hi', 'hey', 'হ্যালো', 'নমস্কার', 'স্বাগতম'],
      weather: ['weather', 'আবহাওয়া', 'বৃষ্টি', 'rain', 'তাপমাত্রা', 'temperature'],
      temperature: ['temperature', 'তাপমাত্রা', 'গরম', 'hot', 'কত ডিগ্রি'],
      humidity: ['humidity', 'আর্দ্রতা', 'কত শতাংশ'],
      soil: ['soil', 'মাটি', 'জমি', 'ধরন'],
      moisture: ['moisture', 'পানি', 'জল', 'সেচ', 'water', 'আর্দ্রতা'],
      fertilizer: ['fertilizer', 'সার', 'ইউরিয়া', 'dap', 'urea', 'potash'],
      irrigation: ['irrigation', 'সেচ', 'পানি দেওয়া', 'water', 'আর্দ্র'],
      disease: ['disease', 'রোগ', 'পোকা', 'pest', 'insect', 'sick', 'সমস্যা'],
      harvest: ['harvest', 'ফসল', 'কাটা', 'কত দিন', 'মটর', 'কখন'],
      crop_health: ['health', 'স্বাস্থ্য', 'ভালো', 'খারাপ', 'good', 'bad', 'সুস্থ'],
      npk: ['nitrogen', 'npk', 'ফসফরাস', 'পটাশিয়াম', 'পুষ্টি'],
      light: ['light', 'আলো', 'সূর্য', 'lux'],
      ph: ['ph', 'পিএইচ', 'তেতো'],
      market: ['market', 'বাজার', 'দাম', 'price', 'কত টাকা', 'করে'],
      price: ['price', 'দাম', 'কত', 'কিমা'],
      scheme: ['scheme', 'প্রকল্প', 'সরকার', 'সাহায্য', 'ভর্তুকি', 'credit', 'loan'],
      pest: ['pest', 'পোকা', 'কীট', 'কারেনা', 'insect'],
      crop: ['crop', 'ফসল', 'চাষ', 'কি লাগাব', 'ধান', 'গম', 'ভুট্টা'],
      help: ['help', 'সাহায্য', 'কি কর', 'কী করতে পার', 'বলো'],
      commands: ['command', 'কমান্ড', 'কি বলব', 'কিভাবে'],
      dashboard: ['dashboard', 'ড্যাশবোর্ড', 'প্রধান', 'হোম', 'home', 'মূল পেজ'],
      weather_tab: ['weather tab', 'আবহাওয়া ট্যাব', 'আবহাওয়া পেজ'],
      sensor: ['sensor', 'সেন্সর', 'রিডিং', 'data', 'তথ্য'],
      fertilizer_tab: ['fertilizer', 'সার', 'ক্যালকুলেটর', 'calculator'],
      camera: ['camera', 'ক্যামেরা', 'ছবি', 'ফটো', 'photo', 'রোগ দেখ'],
      soil_analysis: ['soil analysis', 'মাটি বিশ্লেষণ', 'মাটি পরীক্ষা'],
      plant_advice: ['plant advice', 'গাছ পরামর্শ', 'ফসল পরামর্শ', 'crop advice'],
      market_tab: ['market', 'বাজার', 'দাম', 'টাকা'],
      schemes_tab: ['scheme', 'প্রকল্প', 'সরকারি', 'সাহায্য'],
      chat: ['chat', 'কথা', 'বলা', 'প্রশ্ন', 'question', 'এআই'],
      settings: ['settings', 'সেটিংস', 'কনফিগার', 'পরিবর্তন'],
      thanks: ['thank', 'ধন্যবাদ', 'thanks', 'appreciate'],
      goodbye: ['bye', 'বিদায়', 'যাওয়া', 'শুভরাত্রি', 'good night'],
      yes: ['yes', 'হ্যাঁ', 'আচ্ছা', 'okay', 'ok'],
      no: ['no', 'না', 'নো']
    };

    for (const [key, words] of Object.entries(keywords)) {
      if (words.some(w => q.includes(w))) {
        answer = responses[key] || responses.default;
        break;
      }
    }

    if (q.includes('open')) {
      if (q.includes('dashboard') || q.includes('home')) { answer = responses.dashboard; dispatch({ type: "SET_ACTIVE_TAB", payload: "dashboard" }); }
      else if (q.includes('weather')) { answer = responses.weather_tab; dispatch({ type: "SET_ACTIVE_TAB", payload: "weather" }); }
      else if (q.includes('sensor')) { answer = responses.sensor; dispatch({ type: "SET_ACTIVE_TAB", payload: "sensors" }); }
      else if (q.includes('fertilizer') || q.includes('calculator')) { answer = responses.fertilizer_tab; dispatch({ type: "SET_ACTIVE_TAB", payload: "fertilizer" }); }
      else if (q.includes('camera')) { answer = responses.camera; dispatch({ type: "SET_ACTIVE_TAB", payload: "camera" }); }
      else if (q.includes('soil')) { answer = responses.soil_analysis; dispatch({ type: "SET_ACTIVE_TAB", payload: "soil" }); }
      else if (q.includes('plant') || q.includes('advice')) { answer = responses.plant_advice; dispatch({ type: "SET_ACTIVE_TAB", payload: "plants" }); }
      else if (q.includes('market') || q.includes('price')) { answer = responses.market_tab; dispatch({ type: "SET_ACTIVE_TAB", payload: "market" }); }
      else if (q.includes('scheme') || q.includes('government')) { answer = responses.schemes_tab; dispatch({ type: "SET_ACTIVE_TAB", payload: "schemes" }); }
      else if (q.includes('chat') || q.includes('ai')) { answer = responses.chat; dispatch({ type: "SET_ACTIVE_TAB", payload: "chat" }); }
      else if (q.includes('setting')) { answer = responses.settings; dispatch({ type: "SET_ACTIVE_TAB", payload: "settings" }); }
    }

    return { answer: answer[l as 'en' | 'bn'] || answer.en, lang: l };
  }, [lang, state, dispatch]);

  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setResponse("Voice recognition not supported. Please use Chrome or Edge.");
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = lang === 'bn' ? 'bn-BD' : 'en-US';

    recognition.onstart = () => { setIsListening(true); setTranscript(""); };
    recognition.onresult = (event: any) => {
      const current = event.resultIndex;
      const text = event.results[current][0].transcript;
      setTranscript(text);
      if (event.results[current].isFinal) {
        const detected = detectLanguage(text);
        setDetectedLang(detected);
        recognition.lang = detected === 'bn' ? 'bn-BD' : 'en-US';
        const { answer, lang: answerLang } = getAnswer(text);
        setResponse(answer);
        setConversation(prev => [...prev, { role: 'user', text, lang: detected }, { role: 'assistant', text: answer, lang: answerLang }]);
        speak(answer, answerLang);
      }
    };
    recognition.onerror = (e: any) => { setIsListening(false); if (e.error === 'not-allowed') setResponse("Microphone access denied."); };
    recognition.onend = () => setIsListening(false);
    recognition.start();
    recognitionRef.current = recognition;
  }, [lang, getAnswer, speak]);

  const stopListening = useCallback(() => { recognitionRef.current?.stop(); setIsListening(false); }, []);

  const toggleVoice = useCallback(() => { isSpeaking ? stopSpeaking() : response && speak(response, detectedLang); }, [isSpeaking, response, detectedLang, speak, stopSpeaking]);

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <button onClick={isListening ? stopListening : startListening} className={`p-3 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-green-600 hover:bg-green-500'}`}>
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        {response && <button onClick={toggleVoice} className={`p-3 rounded-full ${isSpeaking ? 'bg-blue-500' : 'bg-slate-700'}`}>
          {isSpeaking ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700 rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <Bot size={24} className="text-white" />
            </div>
            <div>
              <h3 className="font-bold text-white flex items-center gap-2"><Sparkles size={16} className="text-yellow-400" /> Agri360 Voice Assistant</h3>
              <p className="text-xs text-slate-400">{isListening ? 'Listening...' : isSpeaking ? 'Speaking...' : 'Tap mic to speak'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setVoiceEnabled(!voiceEnabled)} className={`p-2 rounded-lg ${voiceEnabled ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
              {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
            </button>
            <button onClick={() => setShowChat(!showChat)} className={`p-2 rounded-lg ${showChat ? 'bg-blue-500/20 text-blue-400' : 'bg-slate-700'}`}>
              <MessageCircle size={18} />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 py-6">
          <button onClick={isListening ? stopListening : startListening} className={`w-20 h-20 rounded-full flex items-center justify-center transition-all transform hover:scale-105 ${isListening ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/50' : 'bg-gradient-to-br from-green-500 to-emerald-600 hover:from-green-400 hover:to-emerald-500 shadow-lg shadow-green-500/30'}`}>
            {isListening ? <div className="flex gap-1"><div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '0ms' }} /><div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '150ms' }} /><div className="w-2 h-2 bg-white rounded-full animate-bounce" style={{ animationDelay: '300ms' }} /></div> : <Mic size={32} className="text-white" />}
          </button>
        </div>

        {transcript && <div className="bg-slate-800/50 rounded-xl p-4 mb-4"><div className="flex items-center gap-2 mb-2"><Languages size={14} className="text-blue-400" /><span className="text-xs text-slate-400">{detectedLang === 'bn' ? 'Bangla' : 'English'}</span></div><p className="text-white font-medium">{transcript}</p></div>}
        {response && <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-4"><div className="flex items-center gap-2 mb-2"><Bot size={14} className="text-green-400" /><span className="text-xs text-green-400">Agri360</span></div><p className="text-white">{response}</p></div>}
      </div>

      {showChat && <div className="bg-slate-900 border border-slate-700 rounded-2xl p-4 max-h-64 overflow-auto">
        <div className="flex items-center justify-between mb-3"><h4 className="font-semibold text-white">Conversation</h4><button onClick={() => setConversation([])} className="text-xs text-slate-400 hover:text-white">Clear</button></div>
        <div className="space-y-3">{conversation.length === 0 ? <p className="text-slate-500 text-sm text-center py-4">Tap mic and ask something!</p> : conversation.map((m, i) => <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}><div className={`max-w-[80%] rounded-xl px-4 py-2 ${m.role === 'user' ? 'bg-blue-600 text-white' : 'bg-slate-800 text-white'}`}><p className="text-sm">{m.text}</p><span className="text-xs opacity-50">{m.lang === 'bn' ? 'BN' : 'EN'}</span></div></div>)}</div>
      </div>}
    </div>
  );
}
