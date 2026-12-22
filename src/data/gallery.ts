import type { GalleryItem } from "./types";

export const GALLERY_CATEGORIES = [
  "All",
  "Weddings",
  "Birthday Parties",
  "Corporate Events",
  "Stage Decoration",
  "Catering",
  "Cultural Events",
  "Special Celebrations",
];

export const GALLERY_ITEMS: GalleryItem[] = [
  { id: "g1", title: { en: "Royal Ivory Wedding Stage", bn: "রয়্যাল আইভরি বিয়ের স্টেজ" }, category: "Weddings", subtitle: { en: "Banani · 700 guests", bn: "বনানী · ৭০০ অতিথি" }, gradient: "from-[#10243a] via-[#2c3f52] to-[#b47c21]" },
  { id: "g2", title: { en: "Marigold Holud Courtyard", bn: "গাঁদা ফুলের হলুদ মঞ্চ" }, category: "Weddings", subtitle: { en: "Gulshan · 350 guests", bn: "গুলশান · ৩৫০ অতিথি" }, gradient: "from-[#b47c21] via-[#7a5219] to-[#10243a]" },
  { id: "g3", title: { en: "Annual Tech Summit Keynote", bn: "বার্ষিক টেক সামিট" }, category: "Corporate Events", subtitle: { en: "ICCB · 1,400 attendees", bn: "আইসিসিবি · ১,৪০০ অংশগ্রহণকারী" }, gradient: "from-[#10243a] via-[#176b68] to-[#0c1d2e]" },
  { id: "g4", title: { en: "Pastel Rooftop 1st Birthday", bn: "রুফটপ প্রথম জন্মদিন" }, category: "Birthday Parties", subtitle: { en: "Dhanmondi · 90 guests", bn: "ধানমন্ডি · ৯০ অতিথি" }, gradient: "from-[#2d6a67] via-[#10243a] to-[#8a6f3a]" },
  { id: "g5", title: { en: "Floral Mirror Reception Aisle", bn: "ফ্লোরাল রিসেপশন আইল" }, category: "Stage Decoration", subtitle: { en: "Cantonment · 900 guests", bn: "ক্যান্টনমেন্ট · ৯০০ অতিথি" }, gradient: "from-[#1f3b57] via-[#10243a] to-[#d4b475]" },
  { id: "g6", title: { en: "Live Kacchi & Dessert Lounge", bn: "লাইভ কাচ্চি ও ডেজার্ট লাউঞ্জ" }, category: "Catering", subtitle: { en: "Bashundhara · 600 guests", bn: "বসুন্ধরা · ৬০০ অতিথি" }, gradient: "from-[#4a3519] via-[#10243a] to-[#176b68]" },
  { id: "g7", title: { en: "Baishakh Cultural Evening", bn: "বৈশাখী সাংস্কৃতিক সন্ধ্যা" }, category: "Cultural Events", subtitle: { en: "Shahbagh · 500 guests", bn: "শাহবাগ · ৫০০ অতিথি" }, gradient: "from-[#176b68] via-[#4a381d] to-[#10243a]" },
  { id: "g8", title: { en: "25th Silver Anniversary Gala", bn: "২৫তম বিবাহবার্ষিকী গালা" }, category: "Special Celebrations", subtitle: { en: "Baridhara · 220 guests", bn: "বারিধারা · ২২০ অতিথি" }, gradient: "from-[#10243a] via-[#34495e] to-[#d4b475]" },
];
