"use client";

import { useState } from "react";
import { Building2, DollarSign, FileText, Clock, CheckCircle, ExternalLink, Calendar, Heart, Tractor } from "lucide-react";
import { useAppStore } from "@/store/appStore";

interface Scheme {
  id: string;
  name: string;
  nameBn: string;
  nameHi: string;
  description: string;
  descriptionBn: string;
  descriptionHi: string;
  eligibility: string;
  eligibilityBn: string;
  eligibilityHi: string;
  benefit: string;
  benefitBn: string;
  benefitHi: string;
  website: string;
  category: "subsidy" | "loan" | "insurance" | "training";
}

const SCHEMES: Scheme[] = [
  {
    id: "1",
    name: "Krishak Card Scheme",
    nameBn: "কৃষক কার্ড স্কিম",
    nameHi: "कृषक कार्ड योजना",
    description: "ID cards for farmers to get benefits from government schemes",
    descriptionBn: "সরকারি সুবিধা পেতে কৃষকদের জন্য পরিচয়পত্র",
    descriptionHi: "सरकारी योजनाओं से लाभ पाने के लिए किसानों के लिए पहचान पत्र",
    eligibility: "All registered farmers with land",
    eligibilityBn: "জমি সহ নিবন্ধিত সকল কৃষক",
    eligibilityHi: "जमीन वाले सभी पंजीकृत किसान",
    benefit: "Priority access to subsidies, loans, and agricultural services",
    benefitBn: "ভর্তুকি, ঋণ এবং কৃষি সেবায় অগ্রাধিকার",
    benefitHi: "उर्वरक, ऋण और कृषि सेवाओं तक प्राथमिकता",
    website: "https://dae.gov.bd",
    category: "subsidy",
  },
  {
    id: "2",
    name: "Agricultural Rehabilitation Loan",
    nameBn: "কৃষি পুনর্গঠন ঋণ",
    nameHi: "कृषि पुनर्गठन ऋण",
    description: "Low-interest loans for farmers affected by natural disasters",
    descriptionBn: "প্রাকৃতিক দুর্যোগে ক্ষতিগ্রস্ত কৃষকদের জন্য কম সুদের ঋণ",
    descriptionHi: "प्राकृतिक आपदा से प्रभावित किसानों के लिए कम ब्याज ऋण",
    eligibility: "Farmers with crop damage over 50%",
    eligibilityBn: "৫০% এর বেশি ফসল ক্ষতিগ্রস্ত কৃষক",
    eligibilityHi: "50% से अधिक फसल नुकसान वाले किसान",
    benefit: "3-5% interest rate, up to 3 lakh BDT",
    benefitBn: "৩-৫% সুদের হার, ৩ লক্ষ টাকা পর্যন্ত",
    benefitHi: "3-5% ब्याज दर, 3 लाख तक",
    website: "https://bracbank.com",
    category: "loan",
  },
  {
    id: "3",
    name: "Crop Insurance Program",
    nameBn: "ফসল বীমা কর্মসূচি",
    nameHi: "फसल बीमा कार्यक्रम",
    description: "Insurance against crop loss due to flood, drought, pests",
    descriptionBn: "বন্যা, খরা, পোকামাকড়ে ফসল হারানোর বিপরীতে বীমা",
    descriptionHi: "बाढ़, सूखा, कीटों के कारण फसल हानि के विरुद्ध बीमा",
    eligibility: "All registered farmers",
    eligibilityBn: "সকল নিবন্ধিত কৃষক",
    eligibilityHi: "सभी पंजीकृत किसान",
    benefit: "Up to 75% of crop value covered",
    benefitBn: "ফসলের মূল্যের ৭৫% পর্যন্ত কভার",
    benefitHi: "फसल मूल्य का 75% तक कवर",
    website: "https://bida.gov.bd",
    category: "insurance",
  },
  {
    id: "4",
    name: "Farmers Training Program",
    nameBn: "কৃষক প্রশিক্ষণ কর্মসূচি",
    nameHi: "किसान प्रशिक्षण कार्यक्रम",
    description: "Free training on modern farming techniques",
    descriptionBn: "আধুনিক চাষ পদ্ধতির বিনামূল্যে প্রশিক্ষণ",
    descriptionHi: "आधुनिक खेती तकनीकों पर मुफ्त प्रशिक्षण",
    eligibility: "All farmers",
    eligibilityBn: "সকল কৃষক",
    eligibilityHi: "सभी किसान",
    benefit: "Free training, certificates, and input support",
    benefitBn: "বিনামূল্যে প্রশিক্ষণ, সার্টিফিকেট এবং ইনপুট সাপোর্ট",
    benefitHi: "मुफ्त प्रशिक्षण, प्रमाण पत्र और इनपुट सहायता",
    website: "https://dae.gov.bd",
    category: "training",
  },
  {
    id: "5",
    name: "Fertilizer Subsidy Program",
    nameBn: "ভর্তুকি কর্মসূচি",
    nameHi: "उर्वरक सब्सिडी कार्यक्रम",
    description: "Government subsidy on urea and other fertilizers",
    descriptionBn: "ইউরিয়া এবং অন্যান্য সারে সরকারি ভর্তুকি",
    descriptionHi: "यूरिया और अन्य उर्वरक पर सरकारी सब्सिडी",
    eligibility: "Krishak Card holders",
    eligibilityBn: "কৃষক কার্ডধারী",
    eligibilityHi: "कृषक कार्ड धारक",
    benefit: "30-50% subsidy on fertilizers",
    benefitBn: "সারে ৩০-৫০% ভর্তুকি",
    benefitHi: "उर्वरक पर 30-50% सब्सिडी",
    website: "https://dagri.gov.bd",
    category: "subsidy",
  },
  {
    id: "6",
    name: "Agricultural Equipment Loan",
    nameBn: "কৃষি সরঞ্জাম ঋণ",
    nameHi: "कृषि उपकरण ऋण",
    description: "Loans for purchasing tractors, pumps, threshers",
    descriptionBn: "ট্রাক্টর, পাম্প, থ্রেশার কেনার জন্য ঋণ",
    descriptionHi: "ट्रैक्टर, पंप, थ्रेशर खरीदने के लिए ऋण",
    eligibility: "Farmers with minimum 2 bigha land",
    eligibilityBn: "কমপক্ষে ২ বিঘা জমি সহ কৃষক",
    eligibilityHi: "न्यूनतम 2 बीघा जमीन वाले किसान",
    benefit: "7% interest rate, up to 10 lakh BDT",
    benefitBn: "৭% সুদের হার, ১০ লক্ষ টাকা পর্যন্ত",
    benefitHi: "7% ब्याज दर, 10 लाख तक",
    website: "https://pkbf.gov.bd",
    category: "loan",
  },
];

export function GovernmentSchemes() {
  const { state } = useAppStore();
  const lang = state.settings.language;
  const isEn = lang === "en";
  const isHi = lang === "hi";
  
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);

  const filteredSchemes = selectedCategory === "all" 
    ? SCHEMES 
    : SCHEMES.filter(s => s.category === selectedCategory);

  const categories = [
    { id: "all", label: isEn ? "All" : isHi ? "सभी" : "সব", icon: <Building2 size={14} /> },
    { id: "subsidy", label: isEn ? "Subsidy" : isHi ? "सब्सिडी" : "ভর্তুকি", icon: <DollarSign size={14} /> },
    { id: "loan", label: isEn ? "Loans" : isHi ? "ऋण" : "ঋণ", icon: <Tractor size={14} /> },
    { id: "insurance", label: isEn ? "Insurance" : isHi ? "बीमा" : "বীমা", icon: <Heart size={14} /> },
    { id: "training", label: isEn ? "Training" : isHi ? "प्रशिक्षण" : "প্রশিক্ষণ", icon: <Calendar size={14} /> },
  ];

  const categoryColors: Record<string, string> = {
    subsidy: "bg-green-900/30 border-green-500/30 text-green-300",
    loan: "bg-blue-900/30 border-blue-500/30 text-blue-300",
    insurance: "bg-red-900/30 border-red-500/30 text-red-300",
    training: "bg-purple-900/30 border-purple-500/30 text-purple-300",
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-slate-700">
        <div className="flex items-center gap-2 mb-3">
          <Building2 size={20} className="text-yellow-400" />
          <h3 className="font-bold text-slate-100">
            {isEn ? "Government Schemes" : isHi ? "सरकारी योजनाएं" : "সরকারি প্রকল্প"}
          </h3>
        </div>
        
        {/* Category Tabs */}
        <div className="flex gap-1 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedCategory === cat.id
                  ? "bg-yellow-600 text-white"
                  : "bg-slate-800 text-slate-400 hover:text-white"
              }`}
            >
              {cat.icon}
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Schemes List */}
      <div className="max-h-[500px] overflow-y-auto divide-y divide-slate-800">
        {filteredSchemes.map(scheme => (
          <button
            key={scheme.id}
            onClick={() => setSelectedScheme(scheme)}
            className="w-full p-4 text-left hover:bg-slate-800/50 transition"
          >
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-white">
                    {isEn ? scheme.name : isHi ? scheme.nameHi : scheme.nameBn}
                  </h4>
                  <span className={`text-xs px-2 py-0.5 rounded-full border ${categoryColors[scheme.category]}`}>
                    {scheme.category}
                  </span>
                </div>
                <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                  {isEn ? scheme.description : isHi ? scheme.descriptionHi : scheme.descriptionBn}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Scheme Detail Modal */}
      {selectedScheme && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-xl text-white">
                  {isEn ? selectedScheme.name : isHi ? selectedScheme.nameHi : selectedScheme.nameBn}
                </h3>
                <button
                  onClick={() => setSelectedScheme(null)}
                  className="text-slate-400 hover:text-white text-2xl"
                >
                  ×
                </button>
              </div>

              <span className={`inline-block px-2.5 py-1 rounded-full text-xs font-medium border ${categoryColors[selectedScheme.category]}`}>
                {selectedScheme.category}
              </span>

              <div className="space-y-3">
                <div className="bg-slate-800 rounded-lg p-3">
                  <div className="text-xs text-slate-400 mb-1">
                    {isEn ? "Description" : isHi ? "विवरण" : "বিবরণ"}
                  </div>
                  <p className="text-white text-sm">
                    {isEn ? selectedScheme.description : isHi ? selectedScheme.descriptionHi : selectedScheme.descriptionBn}
                  </p>
                </div>

                <div className="bg-slate-800 rounded-lg p-3">
                  <div className="text-xs text-slate-400 mb-1">
                    {isEn ? "Eligibility" : isHi ? "पात्रता" : "যোগ্যতা"}
                  </div>
                  <p className="text-white text-sm">
                    {isEn ? selectedScheme.eligibility : isHi ? selectedScheme.eligibilityHi : selectedScheme.eligibilityBn}
                  </p>
                </div>

                <div className="bg-green-900/20 border border-green-500/30 rounded-lg p-3">
                  <div className="text-xs text-green-400 mb-1">
                    {isEn ? "Benefits" : isHi ? "लाभ" : "সুবিধা"}
                  </div>
                  <p className="text-white text-sm">
                    {isEn ? selectedScheme.benefit : isHi ? selectedScheme.benefitHi : selectedScheme.benefitBn}
                  </p>
                </div>
              </div>

              <a
                href={selectedScheme.website}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition"
              >
                <ExternalLink size={16} />
                {isEn ? "Learn More" : isHi ? "और जानें" : "আরও জানুন"}
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
