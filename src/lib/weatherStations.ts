// ============================
// AgriAI - Bangladesh Weather Stations
// Major weather stations across Bangladesh
// ============================

export interface WeatherStation {
  id: string;
  name: string;
  nameBn: string;
  lat: number;
  lng: number;
  region: string;
  regionBn: string;
  type: "capital" | "divisional" | "district";
}

export const WEATHER_STATIONS: WeatherStation[] = [
  // Capital & Major
  { id: "dhaka", name: "Dhaka", nameBn: "ঢাকা", lat: 23.8103, lng: 90.4125, region: "Central", regionBn: "মধ্যাঞ্চল", type: "capital" },
  { id: "chattogram", name: "Chattogram", nameBn: "চট্টগ্রাম", lat: 22.3569, lng: 91.7832, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "divisional" },
  { id: "khulna", name: "Khulna", nameBn: "খুলনা", lat: 22.8456, lng: 89.5403, region: "South-West", regionBn: "দক্ষিণ-পশ্চিম", type: "divisional" },
  { id: "rajshahi", name: "Rajshahi", nameBn: "রাজশাহী", lat: 24.3636, lng: 88.6241, region: "North-West", regionBn: "উত্তর-পশ্চিম", type: "divisional" },
  { id: "sylhet", name: "Sylhet", nameBn: "সিলেট", lat: 24.8990, lng: 91.8719, region: "North-East", regionBn: "উত্তর-পূর্ব", type: "divisional" },
  { id: "barishal", name: "Barishal", nameBn: "বরিশাল", lat: 22.7010, lng: 90.3502, region: "South", regionBn: "দক্ষিণ", type: "divisional" },
  { id: "rangpur", name: "Rangpur", nameBn: "রংপুর", lat: 25.7439, lng: 89.2752, region: "North", regionBn: "উত্তর", type: "divisional" },
  { id: "mymensingh", name: "Mymensingh", nameBn: "ময়মনসিংহ", lat: 24.9822, lng: 90.4117, region: "Central-North", regionBn: "মধ্য-উত্তর", type: "divisional" },
  
  // District stations
  { id: "tangail", name: "Tangail", nameBn: "টাঙ্গাইল", lat: 24.2513, lng: 89.9167, region: "Central", regionBn: "মধ্যাঞ্চল", type: "district" },
  { id: "bogura", name: "Bogura", nameBn: "বগুড়া", lat: 24.8461, lng: 89.3773, region: "North-West", regionBn: "উত্তর-পশ্চিম", type: "district" },
  { id: "kushtia", name: "Kushtia", nameBn: "কুষ্টিয়া", lat: 23.9015, lng: 89.1201, region: "South-West", regionBn: "দক্ষিণ-পশ্চিম", type: "district" },
  { id: "jessore", name: "Jessore", nameBn: "যশোর", lat: 23.1667, lng: 89.2167, region: "South-West", regionBn: "দক্ষিণ-পশ্চিম", type: "district" },
  { id: "sathkhira", name: "Satkhira", nameBn: "সাতক্ষীরা", lat: 22.3156, lng: 89.1104, region: "South-West", regionBn: "দক্ষিণ-পশ্চিম", type: "district" },
  { id: "faridpur", name: "Faridpur", nameBn: "ফরিদপুর", lat: 23.5421, lng: 89.8406, region: "Central", regionBn: "মধ্যাঞ্চল", type: "district" },
  { id: "gopalganj", name: "Gopalganj", nameBn: "গোপালগঞ্জ", lat: 23.0051, lng: 89.8266, region: "Central", regionBn: "মধ্যাঞ্চল", type: "district" },
  { id: "madрирur", name: "Madaripur", nameBn: "মাদারীপুর", lat: 23.1641, lng: 90.1890, region: "Central", regionBn: "মধ্যাঞ্চল", type: "district" },
  { id: "shariatpur", name: "Shariatpur", nameBn: "শরীয়তপুর", lat: 23.2333, lng: 90.3500, region: "Central", regionBn: "মধ্যাঞ্চল", type: "district" },
  { id: "naryanganj", name: "Narayanganj", nameBn: "নারায়ণগঞ্জ", lat: 23.6186, lng: 90.5075, region: "Central", regionBn: "মধ্যাঞ্চল", type: "district" },
  { id: "gazipur", name: "Gazipur", nameBn: "গাজীপুর", lat: 23.9896, lng: 90.4023, region: "Central", regionBn: "মধ্যাঞ্চল", type: "district" },
  { id: "cumilla", name: "Cumilla", nameBn: "কুমিল্লা", lat: 23.4607, lng: 91.1809, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "district" },
  { id: "noakhali", name: "Noakhali", nameBn: "নোয়াখালী", lat: 22.8695, lng: 91.0999, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "district" },
  { id: "feni", name: "Feni", nameBn: "ফেনী", lat: 23.0141, lng: 91.3976, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "district" },
  { id: "laksmipur", name: "Lakshmipur", nameBn: "লক্ষ্মীপুর", lat: 22.9425, lng: 90.8294, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "district" },
  { id: "chandpur", name: "Chandpur", nameBn: "চাঁদপুর", lat: 23.2333, lng: 90.6500, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "district" },
  { id: "brahmanbaria", name: "Brahmanbaria", nameBn: "ব্রাহ্মণবাড়িয়া", lat: 23.9573, lng: 91.1119, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "district" },
  { id: "habiganj", name: "Habiganj", nameBn: "হবিগঞ্জ", lat: 24.3745, lng: 91.4155, region: "North-East", regionBn: "উত্তর-পূর্ব", type: "district" },
  { id: "moulvibazar", name: "Moulvibazar", nameBn: "মৌলভীবাজার", lat: 24.3091, lng: 91.7164, region: "North-East", regionBn: "উত্তর-পূর্ব", type: "district" },
  { id: "sunamganj", name: "Sunamganj", nameBn: "সুনামগঞ্জ", lat: 25.0658, lng: 91.3959, region: "North-East", regionBn: "উত্তর-পূর্ব", type: "district" },
  { id: "netrokona", name: "Netrokona", nameBn: "নেত্রকোণা", lat: 24.9333, lng: 90.7333, region: "Central-North", regionBn: "মধ্য-উত্তর", type: "district" },
  { id: "sherpur", name: "Sherpur", nameBn: "শেরপুর", lat: 25.0208, lng: 90.0166, region: "Central-North", regionBn: "মধ্য-উত্তর", type: "district" },
  { id: "jamalpur", name: "Jamalpur", nameBn: "জামালপুর", lat: 24.9375, lng: 89.9239, region: "Central-North", regionBn: "মধ্য-উত্তর", type: "district" },
  { id: "dinajpur", name: "Dinajpur", nameBn: "দিনাজপুর", lat: 25.6279, lng: 88.6362, region: "North", regionBn: "উত্তর", type: "district" },
  { id: "thakurgaon", name: "Thakurgaon", nameBn: "ঠাকুরগাঁও", lat: 26.0167, lng: 88.4500, region: "North", regionBn: "উত্তর", type: "district" },
  { id: "panchagar", name: "Panchagarh", nameBn: "পঞ্চগড়", lat: 26.3411, lng: 88.5247, region: "North", regionBn: "উত্তর", type: "district" },
  { id: "nilphamari", name: "Nilphamari", nameBn: "নীলফামারী", lat: 25.9497, lng: 88.8528, region: "North", regionBn: "উত্তর", type: "district" },
  { id: "lalmonirhat", name: "Lalmonirhat", nameBn: "লালমনিরহাট", lat: 25.9922, lng: 89.2853, region: "North", regionBn: "উত্তর", type: "district" },
  { id: "gaibandha", name: "Gaibandha", nameBn: "গাইবান্ধা", lat: 25.3297, lng: 89.5281, region: "North", regionBn: "উত্তর", type: "district" },
  { id: "kurigram", name: "Kurigram", nameBn: "কুড়িগ্রাম", lat: 25.8072, lng: 89.6294, region: "North", regionBn: "উত্তর", type: "district" },
  { id: "pabna", name: "Pabna", nameBn: "পাবনা", lat: 23.9985, lng: 89.2367, region: "North-West", regionBn: "উত্তর-পশ্চিম", type: "district" },
  { id: "siraiganj", name: "Sirajganj", nameBn: "সিরাজগঞ্জ", lat: 24.4625, lng: 89.7969, region: "North-West", regionBn: "উত্তর-পশ্চিম", type: "district" },
  { id: "joypurhat", name: "Joypurhat", nameBn: "জয়পুরহাট", lat: 25.0833, lng: 89.0333, region: "North-West", regionBn: "উত্তর-পশ্চিম", type: "district" },
  { id: "naogaon", name: "Naogaon", nameBn: "নওগাঁ", lat: 24.7967, lng: 88.9428, region: "North-West", regionBn: "উত্তর-পশ্চিম", type: "district" },
  { id: "natore", name: "Natore", nameBn: "নাটোর", lat: 24.4199, lng: 88.9875, region: "North-West", regionBn: "উত্তর-পশ্চিম", type: "district" },
  { id: "chuadanga", name: "Chuadanga", nameBn: "চুয়াডাঙ্গা", lat: 23.6400, lng: 88.8500, region: "South-West", regionBn: "দক্ষিণ-পশ্চিম", type: "district" },
  { id: "meherpur", name: "Meherpur", nameBn: "মেহেরপুর", lat: 23.7622, lng: 88.6319, region: "South-West", regionBn: "দক্ষিণ-পশ্চিম", type: "district" },
  { id: "narail", name: "Narail", nameBn: "নড়াইল", lat: 23.1667, lng: 89.5000, region: "South-West", regionBn: "দক্ষিণ-পশ্চিম", type: "district" },
  { id: "magura", name: "Magura", nameBn: "মাগুরা", lat: 23.4833, lng: 89.4167, region: "South-West", regionBn: "দক্ষিণ-পশ্চিম", type: "district" },
  { id: "khagrachari", name: "Khagrachari", nameBn: "খাগড়াছড়ি", lat: 23.1325, lng: 91.9836, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "district" },
  { id: "rangamati", name: "Rangamati", nameBn: "রাঙ্গামাটি", lat: 22.6556, lng: 92.1984, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "district" },
  { id: "bandarban", name: "Bandarban", nameBn: "বান্দরবান", lat: 22.1953, lng: 92.1503, region: "South-East", regionBn: "দক্ষিণ-পূর্ব", type: "district" },
  { id: "patuakhali", name: "Patuakhali", nameBn: "পটুয়াখালী", lat: 22.3592, lng: 90.3297, region: "South", regionBn: "দক্ষিণ", type: "district" },
  { id: "piepbra", name: "Piepbra", nameBn: "পিরোব্রা", lat: 22.4500, lng: 90.2167, region: "South", regionBn: "দক্ষিণ", type: "district" },
  { id: "bhola", name: "Bhola", nameBn: "ভোলা", lat: 22.6833, lng: 90.6500, region: "South", regionBn: "দক্ষিণ", type: "district" },
  { id: "laxmipur", name: "Laxmipur", nameBn: "লক্ষ্মীপুর", lat: 22.9425, lng: 90.8294, region: "South", regionBn: "দক্ষিণ", type: "district" },
];

export function getStationById(id: string): WeatherStation | undefined {
  return WEATHER_STATIONS.find(s => s.id === id);
}

export function getStationsByRegion(region: string): WeatherStation[] {
  return WEATHER_STATIONS.filter(s => s.region === region);
}

export function getMajorStations(): WeatherStation[] {
  return WEATHER_STATIONS.filter(s => s.type === "capital" || s.type === "divisional");
}
