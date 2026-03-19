"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { Mic, MicOff, Volume2, VolumeX, Bot, Languages, Sparkles, MessageCircle, Loader2, Brain, Settings, Globe } from "lucide-react";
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

const BANGLA_VOICE_COMMANDS: Record<string, { question: string[], answer: string }> = {
  weather: {
    question: ['আবহাওয়া', 'আবহাওয়া কেমন', 'বৃষ্টি হবে', 'তাপমাত্রা', 'আজ কেমন আবহাওয়া'],
    answer: 'আবহাওয়া সম্পর্কে জানাচ্ছি।'
  },
  soil: {
    question: ['মাটি', 'মাটির অবস্থা', 'মাটিতে কি আছে', 'মাটি পরীক্ষা'],
    answer: 'মাটির অবস্থা জানাচ্ছি।'
  },
  fertilizer: {
    question: ['সার', 'সার দেওয়া', 'কি সার দেব', 'ইউরিয়া', 'ডিএপি'],
    answer: 'সার সম্পর্কে জানাচ্ছি।'
  },
  irrigation: {
    question: ['সেচ', 'পানি', 'জল দেওয়া', 'সেচ দেওয়া', 'আর্দ্রতা'],
    answer: 'সেচ সম্পর্কে জানাচ্ছি।'
  },
  disease: {
    question: ['রোগ', 'পোকা', 'অসুস্থ', 'সমস্যা', 'disease'],
    answer: 'রোগ সম্পর্কে জানাচ্ছি।'
  },
  harvest: {
    question: ['ফসল কাটা', 'কখন কাটব', 'হারভেস্ট', 'পাকা'],
    answer: 'ফসল সম্পর্কে জানাচ্ছি।'
  },
  market: {
    question: ['বাজার', 'দাম', 'কত টাকা', 'কিমা', 'market price'],
    answer: 'বাজার দাম জানাচ্ছি।'
  },
  scheme: {
    question: ['সরকারি', 'প্রকল্প', 'সাহায্য', 'ভর্তুকি', 'scheme'],
    answer: 'সরকারি প্রকল্প সম্পর্কে জানাচ্ছি।'
  },
  pest: {
    question: ['পোকা', 'কীট', 'পোকামাকড়', 'pest'],
    answer: 'পোকা সম্পর্কে জানাচ্ছি।'
  },
  crop: {
    question: ['ফসল', 'চাষ', 'কি লাগাব', 'cultivation'],
    answer: 'ফসল সম্পর্কে জানাচ্ছি।'
  },
  npk: {
    question: ['এনপিকে', 'নাইট্রোজেন', 'ফসফরাস', 'পটাশিয়াম'],
    answer: 'এনপিকে স্তর জানাচ্ছি।'
  },
  temperature: {
    question: ['তাপমাত্রা', 'কত গরম', 'কত ঠান্ডা'],
    answer: 'তাপমাত্রা জানাচ্ছি।'
  },
  humidity: {
    question: ['আর্দ্রতা', 'কত আর্দ্র', 'আর্দ্র'],
    answer: 'আর্দ্রতা জানাচ্ছি।'
  },
  ph: {
    question: ['পিএইচ', 'পিএইচ লেভেল', 'ph level'],
    answer: 'পিএইচ স্তর জানাচ্ছি।'
  },
  light: {
    question: ['আলো', 'সূর্য', 'light'],
    answer: 'আলোর অবস্থা জানাচ্ছি।'
  },
  camera: {
    question: ['ক্যামেরা', 'ছবি', 'রোগ দেখ', 'camera'],
    answer: 'ক্যামেরা খুলছি।'
  },
  chat: {
    question: ['চ্যাট', 'কথা বল', 'ai', 'এআই'],
    answer: 'চ্যাট খুলছি।'
  },
  help: {
    question: ['সাহায্য', 'কি করতে পার', 'কমান্ড', 'help'],
    answer: 'আমি আপনাকে সাহায্য করতে পারি।'
  },
  dashboard: {
    question: ['ড্যাশবোর্ড', 'হোম', 'মূল পেজ', 'dashboard'],
    answer: 'ড্যাশবোর্ড খুলছি।'
  },
  settings: {
    question: ['সেটিংস', 'সেটিং', 'কনফিগার'],
    answer: 'সেটিংস খুলছি।'
  }
};

const ENGLISH_VOICE_COMMANDS: Record<string, { question: string[], answer: string }> = {
  weather: {
    question: ['weather', 'temperature', 'forecast', 'rain', 'hot', 'cold', 'humidity'],
    answer: 'Let me check the weather for you.'
  },
  soil: {
    question: ['soil', 'ground', 'land', 'earth'],
    answer: 'Let me check the soil conditions.'
  },
  fertilizer: {
    question: ['fertilizer', 'urea', 'dap', 'compost', 'nutrient'],
    answer: 'Let me check fertilizer recommendations.'
  },
  irrigation: {
    question: ['irrigation', 'water', 'moisture', 'drink', 'watering'],
    answer: 'Let me check irrigation needs.'
  },
  disease: {
    question: ['disease', 'sick', 'pest', 'insect', 'problem', 'healthy'],
    answer: 'Let me check for any diseases.'
  },
  harvest: {
    question: ['harvest', 'ready', 'when to harvest', 'crop'],
    answer: 'Let me check harvest predictions.'
  },
  market: {
    question: ['market', 'price', 'cost', 'bdt', 'taka'],
    answer: 'Let me check market prices.'
  },
  scheme: {
    question: ['scheme', 'government', 'subsidy', 'loan', 'credit'],
    answer: 'Let me check government schemes.'
  },
  pest: {
    question: ['pest', 'bugs', 'insects'],
    answer: 'Let me check pest information.'
  },
  crop: {
    question: ['crop', 'plant', 'cultivation', 'grow'],
    answer: 'Let me check crop advice.'
  },
  npk: {
    question: ['npk', 'nitrogen', 'phosphorus', 'potassium'],
    answer: 'Let me check NPK levels.'
  },
  light: {
    question: ['light', 'sun', 'sunlight', 'lux'],
    answer: 'Let me check light levels.'
  },
  ph: {
    question: ['ph', 'acidity', 'alkaline'],
    answer: 'Let me check pH levels.'
  },
  camera: {
    question: ['camera', 'photo', 'picture', 'detect'],
    answer: 'Opening camera for you.'
  },
  chat: {
    question: ['chat', 'talk', 'ai', 'assistant'],
    answer: 'Opening AI chat for you.'
  },
  help: {
    question: ['help', 'what can you do', 'commands'],
    answer: 'I can help you with many things.'
  },
  dashboard: {
    question: ['dashboard', 'home', 'main'],
    answer: 'Opening dashboard for you.'
  },
  settings: {
    question: ['settings', 'configure', 'preferences'],
    answer: 'Opening settings for you.'
  }
};

export function VoiceAssistant() {
  const { state, dispatch } = useAppStore();
  const lang = state.settings.language;
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  const [conversation, setConversation] = useState<{role: 'user' | 'assistant', text: string, lang: string}[]>([]);
  const [detectedLang, setDetectedLang] = useState<string>('en');
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);
  const [silenceTimer, setSilenceTimer] = useState<NodeJS.Timeout | null>(null);
  const [lastInterimResult, setLastInterimResult] = useState("");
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
    return () => { 
      if (silenceTimer) clearTimeout(silenceTimer);
      recognitionRef.current?.stop(); 
    };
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

  const getSmartAnswer = useCallback((question: string): { answer: string, lang: string } => {
    const q = question.toLowerCase().trim();
    const detected = detectLanguage(question);
    const l = detected || lang;
    const isBangla = l === 'bn';
    
    let answer = isBangla ? "আমি আপনার প্রশ্ন বুঝতে পেরেছি।" : "I understood your question.";
    
    const getSensorValue = (key: string): string => {
      const value = state.sensorData?.[key as keyof typeof state.sensorData];
      if (value === undefined || value === null) return isBangla ? "তথ্য পাওয়া যায়নি" : "No data available";
      return isBangla ? `${value}` : `${value}`;
    };

    if (q.includes('temperature') || q.includes('তাপমাত্রা') || q.includes('গরম')) {
      const temp = getSensorValue('temperature');
      answer = isBangla 
        ? `বর্তমান তাপমাত্রা হলো ${temp} ডিগ্রি সেলসিয়াস। ${parseFloat(temp) > 35 ? 'আজকের তাপমাত্রা একটু বেশি।' : 'তাপমাত্রা স্বাভাবিক আছে।'}`
        : `Current temperature is ${temp} degrees Celsius. ${parseFloat(temp) > 35 ? 'Temperature is a bit high today.' : 'Temperature is normal.'}`;
    } else if (q.includes('humidity') || q.includes('আর্দ্রতা')) {
      const hum = getSensorValue('humidity');
      answer = isBangla 
        ? `বর্তমান আর্দ্রতা হলো ${hum} শতাংশ। ${parseFloat(hum) < 40 ? 'আর্দ্রতা কম।' : parseFloat(hum) > 80 ? 'আর্দ্রতা বেশি।' : 'আর্দ্রতা স্বাভাবিক।'}`
        : `Current humidity is ${hum} percent. ${parseFloat(hum) < 40 ? 'Humidity is low.' : parseFloat(hum) > 80 ? 'Humidity is high.' : 'Humidity is normal.'}`;
    } else if (q.includes('soil') || q.includes('moisture') || q.includes('মাটি') || q.includes('আর্দ্রতা') || q.includes('সেচ')) {
      const moisture = getSensorValue('soilMoisturePercent');
      const needsWater = parseFloat(moisture) < 30;
      answer = isBangla 
        ? `মাটির আর্দ্রতা হলো ${moisture} শতাংশ। ${needsWater ? 'অবিলম্বে সেচ দেওয়া প্রয়োজন!' : 'মাটিতে পর্যাপ্ত আর্দ্রতা আছে।'}`
        : `Soil moisture is ${moisture} percent. ${needsWater ? 'Immediate irrigation is recommended!' : 'Soil has adequate moisture.'}`;
    } else if (q.includes('light') || q.includes('আলো') || q.includes('সূর্য')) {
      const light = getSensorValue('light');
      answer = isBangla ? `আলোর স্তর হলো ${(parseFloat(light)/1000).toFixed(1)} হাজার লাক্স।` : `Light level is ${(parseFloat(light)/1000).toFixed(1)}k lux.`;
    } else if (q.includes('ph') || q.includes('পিএইচ')) {
      const ph = getSensorValue('ph');
      answer = isBangla ? `মাটির পিএইচ স্তর হলো ${ph}।` : `Soil pH level is ${ph}.`;
    } else if (q.includes('npk') || q.includes('নাইট্রোজেন') || q.includes('ফসফরাস') || q.includes('পটাশিয়াম')) {
      const n = getSensorValue('nitrogen');
      const p = getSensorValue('phosphorus');
      const k = getSensorValue('potassium');
      answer = isBangla 
        ? `এনপিকে স্তর হলো: নাইট্রোজেন ${n}, ফসফরাস ${p}, পটাশিয়াম ${k}।`
        : `NPK levels are: Nitrogen ${n}, Phosphorus ${p}, Potassium ${k}.`;
    } else if (q.includes('weather') || q.includes('আবহাওয়া') || q.includes('বৃষ্টি')) {
      const temp = getSensorValue('temperature');
      const hum = getSensorValue('humidity');
      answer = isBangla 
        ? `আবহাওয়া সম্পর্কে জানাচ্ছি। তাপমাত্রা ${temp} ডিগ্রি এবং আর্দ্রতা ${hum} শতাংশ। আজ আবহাওয়া ${parseFloat(hum) > 70 ? 'কিছুটা আর্দ্র' : 'পরিষ্কার'} থাকবে।`
        : `Weather update: Temperature ${temp}°C and humidity ${hum}%. Today will be ${parseFloat(hum) > 70 ? 'humid' : 'clear'}.`;
    } else if (q.includes('fertilizer') || q.includes('সার') || q.includes('ইউরিয়া')) {
      answer = isBangla 
        ? `আপনার ১ বিঘা ধানের জমির জন্য সারের সুপারিশ: ইউরিয়া ১২০ কেজি, ডিএপি ৫০ কেজি, এমওপি ৪০ কেজি, কম্পোস্ট ২০০০ কেজি। মোট খরচ প্রায় ৮০০০ টাকা।`
        : `For 1 bigha rice field: Urea 120kg, DAP 50kg, MOP 40kg, Compost 2000kg. Total cost approx 8000 BDT.`;
    } else if (q.includes('disease') || q.includes('রোগ') || q.includes('পোকা')) {
      const hasDisease = state.diseaseDetection?.detected;
      answer = isBangla 
        ? hasDisease ? `সতর্কতা! ${state.diseaseDetection?.diseases?.length || 0}টি রোগ শনাক্ত হয়েছে। ক্যামেরা খুলে রোগ পরীক্ষা করুন।` : `ভালো খবর! আপনার ফসলে কোনো রোগ শনাক্ত হয়নি।`
        : hasDisease ? `Warning! ${state.diseaseDetection?.diseases?.length || 0} disease(s) detected. Open camera to check.` : `Good news! No diseases detected in your crops.`;
    } else if (q.includes('market') || q.includes('বাজার') || q.includes('দাম') || q.includes('price')) {
      answer = isBangla 
        ? `বর্তমান বাজার দাম: ধান ৫০ টাকা কেজি, গম ৩৫ টাকা, ভুট্টা ৩০ টাকা, আলু ২৫ টাকা, সবজি ৪০-৬০ টাকা কেজি।`
        : `Current market prices: Rice 50 BDT/kg, Wheat 35, Corn 30, Potato 25, Vegetables 40-60 BDT/kg.`;
    } else if (q.includes('scheme') || q.includes('প্রকল্প') || q.includes('সরকারি')) {
      answer = isBangla 
        ? `কৃষকদের জন্য সরকারি প্রকল্প: কৃষি ইনপুট ভর্তুকি, কৃষি যান্ত্রিকীকরণ, ফসল বীমা, এবং কৃষি ঋণ কর্মসূচি। বিস্তারিতের জন্য স্কিম ট্যাব দেখুন।`
        : `Government schemes for farmers: Agricultural input subsidy, Farm mechanization, Crop insurance, Agricultural credit. Check Schemes tab for details.`;
    } else if (q.includes('harvest') || q.includes('ফসল কাটা') || q.includes('কখন')) {
      answer = isBangla 
        ? `আপনার ফসল সুস্থ আছে। ফসলের ধরনের উপর নির্ভর করে ৩০-৪৫ দিনের মধ্যে ফসল কাটা যাবে।`
        : `Your crops are healthy. Depending on crop type, harvest is expected in 30-45 days.`;
    } else if (q.includes('crop') || q.includes('ফসল') || q.includes('চাষ')) {
      answer = isBangla 
        ? `এই মৌসুমের সেরা ফসল: ধান, গম, ভুট্টা, সবজি, আলু, পেঁয়াজ, রসুন, মরিচ।`
        : `Best crops this season: Rice, Wheat, Corn, Vegetables, Potato, Onion, Garlic, Chili.`;
    } else if (q.includes('pest') || q.includes('পোকা') || q.includes('কীট')) {
      answer = isBangla 
        ? `এই মৌসুমের সাধারণ পোকা: ধানের কাটুই পোকা, সবজির এফিড। পেস্টিসাইড ডাটাবেসে সমাধান দেখুন।`
        : `Common pests this season: Stem borer for rice, Aphids for vegetables. Check Pesticide Database.`;
    } else if (q.includes('open') || q.includes('খোল')) {
      if (q.includes('dashboard') || q.includes('home') || q.includes('ড্যাশবোর্ড') || q.includes('হোম')) {
        dispatch({ type: "SET_ACTIVE_TAB", payload: "dashboard" });
        answer = isBangla ? "ড্যাশবোর্ড খুলছি..." : "Opening dashboard...";
      } else if (q.includes('weather') || q.includes('আবহাওয়া')) {
        dispatch({ type: "SET_ACTIVE_TAB", payload: "weather" });
        answer = isBangla ? "আবহাওয়া ট্যাব খুলছি..." : "Opening weather tab...";
      } else if (q.includes('camera') || q.includes('ক্যামেরা')) {
        dispatch({ type: "SET_ACTIVE_TAB", payload: "camera" });
        answer = isBangla ? "ক্যামেরা খুলছি..." : "Opening camera...";
      } else if (q.includes('fertilizer') || q.includes('সার')) {
        dispatch({ type: "SET_ACTIVE_TAB", payload: "fertilizer" });
        answer = isBangla ? "ফার্টিলাইজার ক্যালকুলেটর খুলছি..." : "Opening fertilizer calculator...";
      } else if (q.includes('soil') || q.includes('মাটি')) {
        dispatch({ type: "SET_ACTIVE_TAB", payload: "soil" });
        answer = isBangla ? "মাটি বিশ্লেষণ খুলছি..." : "Opening soil analysis...";
      } else if (q.includes('market') || q.includes('বাজার')) {
        dispatch({ type: "SET_ACTIVE_TAB", payload: "market" });
        answer = isBangla ? "মার্কেট খুলছি..." : "Opening market...";
      } else if (q.includes('scheme') || q.includes('প্রকল্প')) {
        dispatch({ type: "SET_ACTIVE_TAB", payload: "schemes" });
        answer = isBangla ? "সরকারি প্রকল্প খুলছি..." : "Opening government schemes...";
      } else if (q.includes('chat') || q.includes('চ্যাট')) {
        dispatch({ type: "SET_ACTIVE_TAB", payload: "chat" });
        answer = isBangla ? "এআই চ্যাট খুলছি..." : "Opening AI chat...";
      } else if (q.includes('setting') || q.includes('সেটিংস')) {
        dispatch({ type: "SET_ACTIVE_TAB", payload: "settings" });
        answer = isBangla ? "সেটিংস খুলছি..." : "Opening settings...";
      } else {
        answer = isBangla ? "আমি বুঝতে পারিনি কোন ট্যাব খুলতে হবে।" : "I couldn't understand which tab to open.";
      }
    } else if (q.includes('hello') || q.includes('hi') || q.includes('হ্যালো') || q.includes('নমস্কার')) {
      answer = isBangla 
        ? `হ্যালো! আমি Agri360 ভয়েস অ্যাসিস্ট্যান্ট। আমি আপনাকে চাষাবাদ সম্পর্কে যেকোনো তথ্য দিতে পারি। জিজ্ঞাসা করুন!`
        : `Hello! I'm Agri360 Voice Assistant. I can provide you with farming information. Ask me anything!`;
    } else if (q.includes('thank') || q.includes('ধন্যবাদ')) {
      answer = isBangla ? "আপনাকে স্বাগতম! আর কিছু জানতে চাইলে বলুন।" : "You're welcome! Ask me anything else.";
    } else if (q.includes('bye') || q.includes('বিদায়') || q.includes('যাওয়া')) {
      answer = isBangla ? "বিদায়! কৃষি কাজে সফলতা কামনা করছি!" : "Goodbye! Happy farming!";
    } else if (q.includes('help') || q.includes('সাহায্য') || q.includes('কি করতে পার')) {
      answer = isBangla 
        ? `আমি আপনাকে এই বিষয়গুলোতে সাহায্য করতে পারি: আবহাওয়া, সেন্সর রিডিং, মাটির অবস্থা, সারের পরামর্শ, সেচের প্রয়োজনীয়তা, রোগ শনাক্তকরণ, ফসল কাটার সময়, বাজার দাম, সরকারি প্রকল্প, এবং আরও অনেক কিছু। এছাড়াও ক্যামেরা, চ্যাট, সেটিংস খুলতে বলতে পারেন।`
        : `I can help you with: Weather, Sensor readings, Soil conditions, Fertilizer recommendations, Irrigation needs, Disease detection, Harvest time, Market prices, Government schemes, and more. You can also ask me to open camera, chat, or settings.`;
    } else {
      answer = isBangla 
        ? `আমি আপনার প্রশ্ন বুঝতে পেরেছি। আপনি আবহাওয়া, সেন্সর, মাটি, সার, সেচ, রোগ, বাজার দাম বা সরকারি প্রকল্প সম্পর্কে জানতে পারেন।`
        : `I understood your question. You can ask about weather, sensors, soil, fertilizer, irrigation, disease, market prices, or government schemes.`;
    }

    return { answer, lang: l };
  }, [lang, state, dispatch]);

  const processVoiceInput = useCallback((text: string) => {
    if (!text.trim()) return;
    
    const detected = detectLanguage(text);
    setDetectedLang(detected);
    
    const { answer, lang: answerLang } = getSmartAnswer(text);
    setResponse(answer);
    
    setConversation(prev => [
      ...prev, 
      { role: 'user', text, lang: detected }, 
      { role: 'assistant', text: answer, lang: answerLang }
    ]);
    
    speak(answer, answerLang);
  }, [getSmartAnswer, speak]);

  const resetSilenceTimer = useCallback(() => {
    if (silenceTimer) clearTimeout(silenceTimer);
    
    const timer = setTimeout(() => {
      if (isListening && lastInterimResult.trim()) {
        setIsListening(false);
        setIsProcessing(true);
        processVoiceInput(lastInterimResult);
        setTimeout(() => setIsProcessing(false), 500);
      }
    }, 1500);
    
    setSilenceTimer(timer);
  }, [isListening, lastInterimResult, processVoiceInput]);

  const startListening = useCallback(() => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      setResponse("Voice recognition not supported. Please use Chrome or Edge.");
      return;
    }
    
    if (silenceTimer) clearTimeout(silenceTimer);
    setTranscript("");
    setLastInterimResult("");
    
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang === 'bn' ? 'bn-BD' : 'en-US';

    recognition.onstart = () => { 
      setIsListening(true); 
      setTranscript(""); 
      setLastInterimResult("");
    };

    recognition.onresult = (event: any) => {
      let finalTranscript = "";
      let interimTranscript = "";
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }
      
      if (finalTranscript) {
        setTranscript(finalTranscript);
        setLastInterimResult(finalTranscript);
        resetSilenceTimer();
      } else if (interimTranscript) {
        setTranscript(interimTranscript);
        setLastInterimResult(interimTranscript);
        resetSilenceTimer();
      }
    };

    recognition.onerror = (e: any) => { 
      console.error('Speech error:', e.error);
      setIsListening(false); 
      if (e.error === 'not-allowed') {
        setResponse("Microphone access denied. Please allow microphone access.");
      }
    };

    recognition.onend = () => {
      if (lastInterimResult.trim()) {
        setIsProcessing(true);
        processVoiceInput(lastInterimResult);
        setTimeout(() => setIsProcessing(false), 500);
      }
      setIsListening(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
  }, [lang, lastInterimResult, processVoiceInput, resetSilenceTimer, silenceTimer]);

  const stopListening = useCallback(() => {
    if (silenceTimer) clearTimeout(silenceTimer);
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    
    if (lastInterimResult.trim()) {
      setIsProcessing(true);
      processVoiceInput(lastInterimResult);
      setTimeout(() => setIsProcessing(false), 500);
    }
  }, [lastInterimResult, processVoiceInput, silenceTimer]);

  const toggleVoice = useCallback(() => { 
    isSpeaking ? stopSpeaking() : response && speak(response, detectedLang); 
  }, [isSpeaking, response, detectedLang, speak, stopSpeaking]);

  return (
    <div className="bg-gradient-to-br from-slate-800 via-slate-900 to-slate-950 border border-slate-600/50 rounded-3xl p-6 shadow-2xl shadow-green-500/10">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg shadow-green-500/30">
            <Bot size={28} className="text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white text-lg flex items-center gap-2">
              <Sparkles size={16} className="text-yellow-400" />
              Agri360 AI
            </h3>
            <p className="text-xs text-slate-400">
              {isProcessing ? '⚡ Processing...' : isListening ? '🎤 Listening...' : isSpeaking ? '🔊 Speaking...' : 'Tap to speak'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowHistory(!showHistory)} 
            className={`p-2.5 rounded-xl transition-all ${showHistory ? 'bg-green-500/20 text-green-400' : 'bg-slate-700 hover:bg-slate-600'}`}
          >
            <MessageCircle size={18} />
          </button>
          <button 
            onClick={() => setVoiceEnabled(!voiceEnabled)} 
            className={`p-2.5 rounded-xl transition-all ${voiceEnabled ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}
          >
            {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </div>

      {/* Microphone Button */}
      <div className="flex items-center justify-center py-8">
        <button 
          onClick={isListening ? stopListening : startListening} 
          disabled={isProcessing}
          className={`w-24 h-24 rounded-full flex items-center justify-center transition-all transform hover:scale-105 disabled:opacity-50 ${
            isListening 
              ? 'bg-red-500 animate-pulse shadow-lg shadow-red-500/50' 
              : isProcessing
              ? 'bg-yellow-500 animate-pulse shadow-lg shadow-yellow-500/50'
              : 'bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 hover:from-green-300 hover:via-emerald-400 hover:to-teal-500 shadow-lg shadow-green-500/40'
          }`}
        >
          {isProcessing ? (
            <Loader2 size={36} className="text-white animate-spin" />
          ) : isListening ? (
            <div className="flex gap-1.5">
              {[0, 1, 2].map(i => (
                <div 
                  key={i} 
                  className="w-3 h-3 bg-white rounded-full animate-bounce" 
                  style={{ animationDelay: `${i * 100}ms` }} 
                />
              ))}
            </div>
          ) : (
            <Mic size={36} className="text-white drop-shadow-lg" />
          )}
        </button>
      </div>

      {/* Status Text */}
      <div className="text-center mb-4">
        {isListening ? (
          <p className="text-green-400 text-sm animate-pulse">Speak now... I'll listen for 1.5 seconds after you stop</p>
        ) : isProcessing ? (
          <p className="text-yellow-400 text-sm">Processing your request...</p>
        ) : (
          <p className="text-slate-500 text-sm">Tap the microphone and speak in English or Bangla</p>
        )}
      </div>

      {/* Language Indicator */}
      <div className="flex justify-center mb-4">
        <div className="flex items-center gap-2 bg-slate-800/50 px-4 py-2 rounded-full">
          <Globe size={14} className="text-slate-400" />
          <span className="text-xs text-slate-400">
            {detectedLang === 'bn' ? '🇧🇩 বাংলা' : '🇬🇧 English'} mode
          </span>
        </div>
      </div>

      {/* Status Messages */}
      {transcript && (
        <div className="bg-slate-800/50 rounded-2xl p-4 mb-4 border border-slate-700/50">
          <div className="flex items-center gap-2 mb-2">
            <Languages size={14} className="text-blue-400" />
            <span className="text-xs text-slate-400">
              {detectedLang === 'bn' ? 'Bangla detected' : 'English detected'}
            </span>
          </div>
          <p className="text-white font-medium">{transcript}</p>
        </div>
      )}

      {response && (
        <div className="bg-gradient-to-r from-green-500/10 via-emerald-500/10 to-teal-500/10 border border-green-500/30 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Bot size={14} className="text-green-400" />
            <span className="text-xs text-green-400">Agri360 AI</span>
          </div>
          <p className="text-white">{response}</p>
        </div>
      )}

      {/* Quick Commands */}
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button onClick={() => { setTranscript('weather'); processVoiceInput('weather'); }} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 px-3 rounded-lg transition-colors">
          🌤️ Weather
        </button>
        <button onClick={() => { setTranscript('soil moisture'); processVoiceInput('soil moisture'); }} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 px-3 rounded-lg transition-colors">
          🌱 Soil
        </button>
        <button onClick={() => { setTranscript('fertilizer'); processVoiceInput('fertilizer'); }} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 px-3 rounded-lg transition-colors">
          🧪 Fertilizer
        </button>
        <button onClick={() => { setTranscript('market price'); processVoiceInput('market price'); }} className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 py-2 px-3 rounded-lg transition-colors">
          💰 Market
        </button>
      </div>

      {/* Conversation History */}
      {showHistory && conversation.length > 0 && (
        <div className="mt-4 bg-slate-900/50 border border-slate-700/50 rounded-2xl p-4 max-h-48 overflow-auto">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-white text-sm">Conversation History</h4>
            <button 
              onClick={() => setConversation([])} 
              className="text-xs text-slate-400 hover:text-white transition-colors"
            >
              Clear
            </button>
          </div>
          <div className="space-y-2">
            {conversation.slice(-10).map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-xl px-3 py-2 ${
                  m.role === 'user' 
                    ? 'bg-blue-600 text-white' 
                    : 'bg-slate-800 text-white border border-slate-700'
                }`}>
                  <p className="text-sm">{m.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
