"use client";

import { useState } from "react";
import { Bug, Search, AlertTriangle, CheckCircle, Leaf, Droplets, Sun, Clock, Info } from "lucide-react";
import { useAppStore } from "@/store/appStore";

interface Pest {
  name: string;
  nameHi: string;
  affects: string;
  affectsHi: string;
  symptoms: string;
  symptomsHi: string;
  treatment: string;
  treatmentHi: string;
  prevention: string;
  preventionHi: string;
  pesticide: string;
  pesticideHi: string;
  organic: string;
  organicHi: string;
  severity: "low" | "medium" | "high";
}

const PEST_DATABASE: Pest[] = [
  {
    name: "Rice Blast",
    nameHi: "चावल का प्रकोप",
    affects: "Rice, Wheat, Barley",
    affectsHi: "चावल, गेहूं, जौ",
    symptoms: "Diamond-shaped lesions on leaves, neck rot, empty grains",
    symptomsHi: "पत्तियों पर हीरे के आकार के घाव, गर्दन सड़न, खाली दाने",
    treatment: "Apply Tricyclazole or Isoprothiolane fungicide",
    treatmentHi: "ट्राइसाइक्लाज़ोल या आइसोप्रथिओलीन फफूंदनाशक लगाएं",
    prevention: "Use resistant varieties, avoid excess nitrogen, maintain proper spacing",
    preventionHi: "प्रतिरोधी किस्मों का उपयोग करें, अधिक नाइट्रोजन से बचें, उचित दूरी रखें",
    pesticide: "Tricyclazole 75% WP - 300g/acre",
    pesticideHi: "ट्राइसाइक्लाज़ोल 75% डब्ल्यूपी - 300 ग्राम/एकड़",
    organic: "Neem oil spray, Trichoderma bio-agent",
    organicHi: "नीम तेल स्प्रे, ट्राइकोडर्मा जैव-एजेंट",
    severity: "high",
  },
  {
    name: "Brown Planthopper",
    nameHi: "भूरा प्लांटहॉपर",
    affects: "Rice",
    affectsHi: "चावल",
    symptoms: "Yellowing leaves, hopper burn, stunted growth",
    symptomsHi: "पत्तियों का पीलापन, हॉपर जलन, रुकी हुई वृद्धि",
    treatment: "Apply Imidacloprid or Thiamethoxam",
    treatmentHi: "इमिडाक्लोप्रिड या थायामेथोक्सम लगाएं",
    prevention: "Use resistant varieties, avoid excessive nitrogen, proper water management",
    preventionHi: "प्रतिरोधी किस्मों का उपयोग, अधिक नाइट्रोजन से बचें, उचित जल प्रबंधन",
    pesticide: "Imidacloprid 17.8% SL - 100ml/acre",
    pesticideHi: "इमिडाक्लोप्रिड 17.8% एसएल - 100 मिली/एकड़",
    organic: "Neem cake, golden snail control",
    organicHi: "नीम खली, सुनहरी घोंघा नियंत्रण",
    severity: "high",
  },
  {
    name: "Aphids",
    nameHi: "एफिड्स",
    affects: "Most vegetables, pulses",
    affectsHi: "अधिकांश सब्जियां, दालें",
    symptoms: "Curled leaves, sticky honeydew, sooty mold",
    symptomsHi: "मुड़ी हुई पत्तियां, चिपचिपा रस, काला फफूंद",
    treatment: "Apply Pyriproxyfen or Spinosad",
    treatmentHi: "पाइरिपॉक्सीफेन या स्पिनोसैड लगाएं",
    prevention: "Companion planting, beneficial insects, row covers",
    preventionHi: "साथी पौधे, लाभकारी कीड़े, पंक्ति आवरण",
    pesticide: "Pyriproxyfen 10% EC - 200ml/acre",
    pesticideHi: "पाइरिपॉक्सीफेन 10% ईसी - 200 मिली/एकड़",
    organic: "Neem oil, soap spray, ladybugs release",
    organicHi: "नीम तेल, साबुन स्प्रे, लेडीबग छोड़ना",
    severity: "medium",
  },
  {
    name: "Fruit Borers",
    nameHi: "फल छेदक",
    affects: "Tomato, Brinjal, Okra, Fruits",
    affectsHi: "टमाटर, बैंगन, भिंडी, फल",
    symptoms: "Holes in fruits, fruit drop, rotting",
    symptomsHi: "फलों में छेद, फल झड़ना, सड़न",
    treatment: "Apply Chlorantraniliprole or Spinosad",
    treatmentHi: "क्लोरेंट्रानिलिप्रोल या स्पिनोसैड लगाएं",
    prevention: "Remove affected fruits, pheromone traps, bagging",
    preventionHi: "प्रभावित फल हटाएं, फेरोमोन जाल, थैलीबंदी",
    pesticide: "Chlorantraniliprole 18.5% SC - 80ml/acre",
    pesticideHi: "क्लोरेंट्रानिलिप्रोल 18.5% एससी - 80 मिली/एकड़",
    organic: "Bt spray, Trichogramma cards, neem extract",
    organicHi: "बीटी स्प्रे, ट्राइकोग्रामा कार्ड, नीम अर्क",
    severity: "high",
  },
  {
    name: "Powdery Mildew",
    nameHi: "चूर्णिल आसिता",
    affects: "Cucurbits, Grapes, Roses, Wheat",
    affectsHi: "कद्दू, अंगूर, गुलाब, गेहूं",
    symptoms: "White powdery coating on leaves, stunted growth",
    symptomsHi: "पत्तियों पर सफेद चूर्णिल लेप, रुकी हुई वृद्धि",
    treatment: "Apply Sulfur or Carbendazim",
    treatmentHi: "सल्फर या कार्बेंडाज़िम लगाएं",
    prevention: "Good air circulation, resistant varieties, avoid overhead irrigation",
    preventionHi: "अच्छा वायु संचार, प्रतिरोधी किस्में, ऊपर से सिंचाई से बचें",
    pesticide: "Sulfur 80% WDG - 2kg/acre",
    pesticideHi: "सल्फर 80% डब्ल्यूडीजी - 2 किलो/एकड़",
    organic: "Baking soda spray, milk spray, neem oil",
    organicHi: "बेकिंग सोडा स्प्रे, दूध स्प्रे, नीम तेल",
    severity: "medium",
  },
  {
    name: "Root Rot",
    nameHi: "जड़ सड़न",
    affects: "All crops",
    affectsHi: "सभी फसलें",
    symptoms: "Wilting, yellowing, root discoloration, plant death",
    symptomsHi: "मुरझाना, पीलापन, जड़ का रंग बदलना, पौधे की मृत्यु",
    treatment: "Apply Copper Oxychloride or Metalaxyl",
    treatmentHi: "कॉपर ऑक्सीक्लोराइड या मेटैलैक्सील लगाएं",
    prevention: "Proper drainage, crop rotation, soil solarization",
    preventionHi: "उचित जल निकासी, फसल चक्र, मिट्टी सोलराइज़ेशन",
    pesticide: "Copper Oxychloride 50% WP - 2kg/acre",
    pesticideHi: "कॉपर ऑक्सीक्लोराइड 50% डब्ल्यूपी - 2 किलो/एकड़",
    organic: "Trichoderma, Pseudomonas biofertilizer",
    organicHi: "ट्राइकोडर्मा, स्यूडोमोनास जैव उर्वरक",
    severity: "high",
  },
];

export function PesticideDatabase() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const isEn = lang === "en";
  const isHi = lang === "hi";
  
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPest, setSelectedPest] = useState<Pest | null>(null);

  const filteredPests = PEST_DATABASE.filter(pest => {
    const search = searchTerm.toLowerCase();
    return (
      pest.name.toLowerCase().includes(search) ||
      pest.nameHi.includes(search) ||
      pest.affects.toLowerCase().includes(search)
    );
  });

  const severityColor = (sev: string) => {
    if (sev === "high") return "bg-red-900/30 border-red-500/30 text-red-300";
    if (sev === "medium") return "bg-yellow-900/30 border-yellow-500/30 text-yellow-300";
    return "bg-green-900/30 border-green-500/30 text-green-300";
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-700">
        <div className="flex items-center gap-2 mb-3">
          <Bug size={20} className="text-red-400" />
          <h3 className="font-bold text-slate-100">
            {isEn ? "Pest & Disease Guide" : isHi ? "कीट और रोग मार्गदर्शिका" : "পোকা ও রোগ নির্দেশিকা"}
          </h3>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder={isEn ? "Search pest or crop..." : isHi ? "कीट या फसल खोजें..." : "পোকা বা ফসল খুঁজুন..."}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg pl-9 pr-3 py-2.5 text-white text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Pest List */}
      <div className="max-h-[500px] overflow-y-auto">
        {filteredPests.length === 0 ? (
          <div className="p-8 text-center text-slate-500">
            <Bug size={32} className="mx-auto mb-2 opacity-50" />
            <p>{isEn ? "No pests found" : isHi ? "कोई कीट नहीं मिला" : "কোনো পোকা পাওয়া যায়নি"}</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filteredPests.map((pest, i) => (
              <button
                key={i}
                onClick={() => setSelectedPest(pest)}
                className={`w-full p-4 text-left hover:bg-slate-800/50 transition ${
                  selectedPest === pest ? "bg-slate-800" : ""
                }`}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <div className="font-medium text-white">{isEn ? pest.name : pest.nameHi}</div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {isEn ? "Affects: " + pest.affects : "प्रभावित: " + pest.affectsHi}
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full border ${severityColor(pest.severity)}`}>
                    {pest.severity.toUpperCase()}
                  </span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedPest && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xl text-white">
                  {isEn ? selectedPest.name : selectedPest.nameHi}
                </h3>
                <button
                  onClick={() => setSelectedPest(null)}
                  className="text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-3">
                <div className="bg-slate-800 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-slate-400 text-xs mb-1">
                    <Leaf size={12} />
                    {isEn ? "AFFECTS" : "प्रभावित"}
                  </div>
                  <p className="text-white">{isEn ? selectedPest.affects : selectedPest.affectsHi}</p>
                </div>

                <div className="bg-slate-800 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-yellow-400 text-xs mb-1">
                    <AlertTriangle size={12} />
                    {isEn ? "SYMPTOMS" : "लक्षण"}
                  </div>
                  <p className="text-white text-sm">{isEn ? selectedPest.symptoms : selectedPest.symptomsHi}</p>
                </div>

                <div className="bg-slate-800 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-green-400 text-xs mb-1">
                    <CheckCircle size={12} />
                    {isEn ? "TREATMENT" : "उपचार"}
                  </div>
                  <p className="text-white text-sm">{isEn ? selectedPest.treatment : selectedPest.treatmentHi}</p>
                </div>

                <div className="bg-red-900/20 border border-red-500/30 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-red-400 text-xs mb-1">
                    <Bug size={12} />
                    {isEn ? "PESTICIDE" : "कीटनाशक"}
                  </div>
                  <p className="text-white text-sm">{isEn ? selectedPest.pesticide : selectedPest.pesticideHi}</p>
                </div>

                <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-green-400 text-xs mb-1">
                    <Leaf size={12} />
                    {isEn ? "ORGANIC SOLUTION" : "जैविक समाधान"}
                  </div>
                  <p className="text-white text-sm">{isEn ? selectedPest.organic : selectedPest.organicHi}</p>
                </div>

                <div className="bg-slate-800 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-blue-400 text-xs mb-1">
                    <Info size={12} />
                    {isEn ? "PREVENTION" : "रोकथाम"}
                  </div>
                  <p className="text-white text-sm">{isEn ? selectedPest.prevention : selectedPest.preventionHi}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
