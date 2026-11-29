
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Mic, MicOff, Wallet, Clock3, IndianRupee,
  History, CheckCircle2, Loader2, MapPin,
  Building2, User, Briefcase, CalendarDays,
} from "lucide-react";

const API = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const languages = [
  { code: "hi", name: "Hindi", native: "हिन्दी", speech: "hi-IN" },
  { code: "en", name: "English", native: "English", speech: "en-IN" },
  { code: "bho", name: "Bhojpuri", native: "भोजपुरी", speech: "hi-IN" },
  { code: "mai", name: "Maithili", native: "मैथिली", speech: "hi-IN" },
  { code: "mr", name: "Marathi", native: "मराठी", speech: "mr-IN" },
  { code: "bn", name: "Bengali", native: "বাংলা", speech: "bn-IN" },
  { code: "gu", name: "Gujarati", native: "ગુજરાતી", speech: "gu-IN" },
  { code: "pa", name: "Punjabi", native: "ਪੰਜਾਬੀ", speech: "pa-IN" },
  { code: "ta", name: "Tamil", native: "தமிழ்", speech: "ta-IN" },
  { code: "te", name: "Telugu", native: "తెలుగు", speech: "te-IN" },
  { code: "kn", name: "Kannada", native: "ಕನ್ನಡ", speech: "kn-IN" },
  { code: "ml", name: "Malayalam", native: "മലയാളം", speech: "ml-IN" },
] as const;

type LanguageCode = (typeof languages)[number]["code"];

type WorkForm = {
  worker_name: string;
  company_name: string;
  employer_name: string;
  work_location: string;
  work_type: string;
  work_date: string;
  hours: number | null;
  agreed_wage: number;
  amount_received: number;
  pending_wage: number;
  original_text: string;
};

type RecordItem = WorkForm & {
  id: number;
  created_at: string;
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: any) => void) | null;
  onerror: ((event: any) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
};

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const emptyForm = (): WorkForm => ({
  worker_name: "",
  company_name: "",
  employer_name: "",
  work_location: "",
  work_type: "",
  work_date: today(),
  hours: null,
  agreed_wage: 0,
  amount_received: 0,
  pending_wage: 0,
  original_text: "",
});

const translations: Record<LanguageCode, Record<string, string>> = {
  hi: {
    subtitle: "आपका काम। आपकी आवाज़। आपकी मज़दूरी।",
    title: "अपनी मज़दूरी का हिसाब रखें",
    desc: "बोलिए या लिखिए और अपने काम का रिकॉर्ड रखें।",
    total: "कुल तय मज़दूरी", received: "मिली हुई रकम", pending: "बाकी रकम",
    work: "काम की जानकारी", history: "काम का इतिहास",
    worker: "मज़दूर का नाम", company: "कंपनी / ठेकेदार",
    employer: "मालिक का नाम", location: "काम की जगह",
    type: "काम का प्रकार", date: "काम की तारीख",
    hours: "काम के घंटे", agreed: "तय मज़दूरी", got: "मिली हुई रकम",
    transcript: "आवाज़ या काम की जानकारी",
    speak: "बोलने के लिए दबाएं", stop: "रोकें",
    analyze: "भुगतान जांचें", save: "रिकॉर्ड सेव करें",
    edit: "बदलें", noRecords: "अभी कोई रिकॉर्ड नहीं है",
    ready: "तैयार", listening: "सुन रहे हैं...",
    example: "उदाहरण: आज राम ने ABC कंपनी में काम किया। तय मजदूरी 800 रुपये थी और 300 रुपये मिले।",
    manual: "या मैन्युअल जानकारी भरें",
    openForm: "काम की जानकारी भरें",
    review: "सेव करने से पहले जांचें",
    processing: "जानकारी जांची जा रही है...",
    workerPlaceholder: "मज़दूर का नाम लिखें",
    companyPlaceholder: "कंपनी / ठेकेदार का नाम",
    ownerPlaceholder: "मालिक का नाम",
    locationPlaceholder: "शहर या काम की जगह",
    typePlaceholder: "काम का प्रकार",
    hoursPlaceholder: "जैसे 8 घंटे",
    agreedPlaceholder: "कुल तय रकम",
    receivedPlaceholder: "मिली हुई रकम",
    close: "बंद करें", receivedHistory: "मिली रकम",
    pendingHistory: "बाकी रकम",
    companyShort: "कंपनी", ownerShort: "मालिक",
    locationShort: "जगह", workShort: "काम",
    hoursShort: "घंटे", dateShort: "तारीख",
    saved: "रिकॉर्ड सफलतापूर्वक सेव हुआ!",
    empty: "अपना पहला काम रिकॉर्ड करें।",
    manualHint: "आप सभी जानकारी खुद भी भर सकते हैं।",
    required: "कृपया मज़दूर का नाम लिखें।",
    invalidWage: "कृपया सही तय मज़दूरी भरें।",
    invalidReceived: "मिली हुई रकम तय मज़दूरी से ज्यादा नहीं हो सकती।",
    backendError: "Backend से कनेक्शन नहीं हो पाया।",
    voiceError: "आवाज़ पहचानने में समस्या हुई।",
    microphone: "कृपया माइक्रोफोन की अनुमति दें।",
    receivedLabel: "मिली हुई रकम",
    pendingLabel: "बाकी रकम",
  },
  en: {
    subtitle: "Your work. Your voice. Your wages.",
    title: "Keep track of your wages",
    desc: "Speak or type and record your work.",
    total: "Total agreed", received: "Received", pending: "Pending",
    work: "Work details", history: "Work history",
    worker: "Worker name", company: "Company / Contractor",
    employer: "Owner / Employer", location: "Work location",
    type: "Type of work", date: "Work date",
    hours: "Working hours", agreed: "Agreed wage", got: "Amount received",
    transcript: "Voice or work details",
    speak: "Tap to speak", stop: "Stop listening",
    analyze: "Check payment", save: "Save record",
    edit: "Edit", noRecords: "No records yet",
    ready: "Ready", listening: "Listening...",
    example: "Example: Ram worked at ABC Company today. Agreed wage ₹800, received ₹300.",
    manual: "OR ENTER DETAILS MANUALLY",
    openForm: "Open work details form",
    review: "Review before saving",
    processing: "Processing...",
    workerPlaceholder: "Enter worker name",
    companyPlaceholder: "Company / contractor name",
    ownerPlaceholder: "Owner / employer name",
    locationPlaceholder: "City, site or address",
    typePlaceholder: "Type of work",
    hoursPlaceholder: "e.g. 8 hours",
    agreedPlaceholder: "Total agreed amount",
    receivedPlaceholder: "Amount received",
    close: "Close", receivedHistory: "Received",
    pendingHistory: "Pending",
    companyShort: "Company", ownerShort: "Owner",
    locationShort: "Location", workShort: "Work",
    hoursShort: "Hours", dateShort: "Date",
    saved: "Record saved successfully!",
    empty: "Create your first work record.",
    manualHint: "You can also enter all details manually.",
    required: "Please enter the worker name.",
    invalidWage: "Please enter a valid agreed wage.",
    invalidReceived: "Received amount cannot exceed agreed wage.",
    backendError: "Could not connect to the backend.",
    voiceError: "Voice recognition failed.",
    microphone: "Please allow microphone permission.",
    receivedLabel: "Received amount",
    pendingLabel: "Pending amount",
  },
  bho: {
    subtitle: "राउर काम। राउर आवाज। राउर मजूरी।",
    title: "अपना मजूरी के हिसाब राखीं",
    desc: "बोलीं या लिखीं आ अपना काम के रिकॉर्ड बनाईं।",
    total: "कुल तय मजूरी", received: "मिलल रकम", pending: "बाकी रकम",
    work: "काम के जानकारी", history: "काम के इतिहास",
    worker: "मजदूर के नाम", company: "कंपनी / ठेकेदार",
    employer: "मालिक के नाम", location: "काम के जगह",
    type: "काम के प्रकार", date: "काम के तारीख",
    hours: "काम के घंटा", agreed: "तय मजूरी", got: "मिलल रकम",
    transcript: "आवाज या काम के जानकारी",
    speak: "बोले खातिर दबाईं", stop: "रुकीं",
    analyze: "भुगतान जांचीं", save: "रिकॉर्ड सेव करीं",
    edit: "बदलीं", noRecords: "अभी कवनो रिकॉर्ड नइखे",
    ready: "तैयार", listening: "सुनत बानी...",
    example: "उदाहरण: आज राम ABC कंपनी में काम कइलें। 800 रुपया तय भइल आ 300 मिलल।",
    manual: "या खुदे जानकारी भरीं",
    openForm: "काम के जानकारी भरीं",
    review: "सेव करे से पहिले जांचीं",
    processing: "जांच हो रहल बा...",
    workerPlaceholder: "मजदूर के नाम लिखीं",
    companyPlaceholder: "कंपनी / ठेकेदार के नाम",
    ownerPlaceholder: "मालिक के नाम",
    locationPlaceholder: "शहर या काम के जगह",
    typePlaceholder: "काम के प्रकार",
    hoursPlaceholder: "जइसे 8 घंटा",
    agreedPlaceholder: "कुल तय रकम",
    receivedPlaceholder: "मिलल रकम",
    close: "बंद करीं", receivedHistory: "मिलल रकम",
    pendingHistory: "बाकी रकम",
    companyShort: "कंपनी", ownerShort: "मालिक",
    locationShort: "जगह", workShort: "काम",
    hoursShort: "घंटा", dateShort: "तारीख",
    saved: "रिकॉर्ड सेव हो गइल!",
    empty: "अपना पहिला काम के रिकॉर्ड बनाईं।",
    manualHint: "रउआ सब जानकारी खुद भी भर सकत बानी।",
    required: "मजदूर के नाम लिखीं।",
    invalidWage: "सही तय मजूरी भरीं।",
    invalidReceived: "मिलल रकम तय मजूरी से जादे ना हो सकेला।",
    backendError: "Backend से कनेक्शन ना हो पावल।",
    voiceError: "आवाज पहचाने में दिक्कत भइल।",
    microphone: "माइक्रोफोन के अनुमति दीं।",
    receivedLabel: "मिलल रकम",
    pendingLabel: "बाकी रकम",
  },
  mai: {
    subtitle: "अहाँक काज। अहाँक आवाज। अहाँक मजदूरी।",
    title: "अपन मजदूरीक हिसाब राखू",
    desc: "बाजू वा लिखू आ अपन काजक रिकॉर्ड बनाउ।",
    total: "कुल तय मजदूरी", received: "मिलल रकम", pending: "बाकी रकम",
    work: "काजक जानकारी", history: "काजक इतिहास",
    worker: "मजदूरक नाम", company: "कंपनी / ठेकेदार",
    employer: "मालिकक नाम", location: "काजक जगह",
    type: "काजक प्रकार", date: "काजक तारीख",
    hours: "काजक घंटा", agreed: "तय मजदूरी", got: "मिलल रकम",
    transcript: "आवाज वा काजक जानकारी",
    speak: "बाजबाक लेल दबाउ", stop: "रोकू",
    analyze: "भुगतान जाँचू", save: "रिकॉर्ड सेव करू",
    edit: "बदलू", noRecords: "अखन कोनो रिकॉर्ड नहि अछि",
    ready: "तैयार", listening: "सुनि रहल छी...",
    example: "उदाहरण: राम ABC कंपनी में काज केलनि। 800 तय भेल आ 300 भेटल।",
    manual: "अथवा खुद जानकारी भरू",
    openForm: "काजक जानकारी भरू",
    review: "सेव करबाक पहिने जाँचू",
    processing: "जाँच भ' रहल अछि...",
    workerPlaceholder: "मजदूरक नाम लिखू",
    companyPlaceholder: "कंपनी / ठेकेदारक नाम",
    ownerPlaceholder: "मालिकक नाम",
    locationPlaceholder: "शहर वा काजक जगह",
    typePlaceholder: "काजक प्रकार",
    hoursPlaceholder: "जेना 8 घंटा",
    agreedPlaceholder: "कुल तय रकम",
    receivedPlaceholder: "मिलल रकम",
    close: "बंद करू", receivedHistory: "मिलल रकम",
    pendingHistory: "बाकी रकम",
    companyShort: "कंपनी", ownerShort: "मालिक",
    locationShort: "जगह", workShort: "काज",
    hoursShort: "घंटा", dateShort: "तारीख",
    saved: "रिकॉर्ड सफलतापूर्वक सेव भेल!",
    empty: "अपन पहिल काजक रिकॉर्ड बनाउ।",
    manualHint: "अहाँ सभ जानकारी स्वयं भरि सकैत छी।",
    required: "मजदूरक नाम लिखू।",
    invalidWage: "सही तय मजदूरी भरू।",
    invalidReceived: "मिलल रकम तय मजदूरीसँ बेसी नहि भ' सकैत अछि।",
    backendError: "Backend सँ कनेक्शन नहि भ' सकल।",
    voiceError: "आवाज पहचानय में समस्या भेल।",
    microphone: "माइक्रोफोनक अनुमति दिअ।",
    receivedLabel: "मिलल रकम",
    pendingLabel: "बाकी रकम",
  },
  mr: {
    subtitle: "तुमचे काम. तुमचा आवाज. तुमची मजुरी.",
    title: "तुमच्या मजुरीचा हिशेब ठेवा",
    desc: "बोला किंवा लिहा आणि कामाची नोंद ठेवा.",
    total: "एकूण मजुरी", received: "मिळालेले पैसे", pending: "बाकी रक्कम",
    work: "कामाची माहिती", history: "कामाचा इतिहास",
    worker: "कामगाराचे नाव", company: "कंपनी / कंत्राटदार",
    employer: "मालकाचे नाव", location: "कामाचे ठिकाण",
    type: "कामाचा प्रकार", date: "कामाची तारीख",
    hours: "कामाचे तास", agreed: "ठरलेली मजुरी", got: "मिळालेले पैसे",
    transcript: "आवाज किंवा कामाची माहिती",
    speak: "बोलण्यासाठी दाबा", stop: "थांबा",
    analyze: "पैसे तपासा", save: "नोंद जतन करा",
    edit: "बदला", noRecords: "अजून नोंदी नाहीत",
    ready: "तयार", listening: "ऐकत आहोत...",
    example: "उदाहरण: रामने ABC कंपनीत काम केले. 800 रुपये ठरले आणि 300 मिळाले.",
    manual: "किंवा स्वतः माहिती भरा",
    openForm: "कामाची माहिती भरा",
    review: "जतन करण्यापूर्वी तपासा",
    processing: "तपासत आहे...",
    workerPlaceholder: "कामगाराचे नाव लिहा",
    companyPlaceholder: "कंपनी / कंत्राटदाराचे नाव",
    ownerPlaceholder: "मालकाचे नाव",
    locationPlaceholder: "शहर किंवा कामाचे ठिकाण",
    typePlaceholder: "कामाचा प्रकार",
    hoursPlaceholder: "उदा. 8 तास",
    agreedPlaceholder: "एकूण ठरलेली रक्कम",
    receivedPlaceholder: "मिळालेली रक्कम",
    close: "बंद करा", receivedHistory: "मिळालेले",
    pendingHistory: "बाकी",
    companyShort: "कंपनी", ownerShort: "मालक",
    locationShort: "ठिकाण", workShort: "काम",
    hoursShort: "तास", dateShort: "तारीख",
    saved: "नोंद यशस्वीरित्या जतन झाली!",
    empty: "तुमची पहिली कामाची नोंद तयार करा.",
    manualHint: "तुम्ही सर्व माहिती स्वतः भरू शकता.",
    required: "कृपया कामगाराचे नाव लिहा.",
    invalidWage: "योग्य मजुरी भरा.",
    invalidReceived: "मिळालेली रक्कम ठरलेल्या मजुरीपेक्षा जास्त असू शकत नाही.",
    backendError: "Backend शी कनेक्शन होऊ शकले नाही.",
    voiceError: "आवाज ओळखण्यात समस्या आली.",
    microphone: "मायक्रोफोनची परवानगी द्या.",
    receivedLabel: "मिळालेली रक्कम",
    pendingLabel: "बाकी रक्कम",
  },
  bn: {
    subtitle: "আপনার কাজ। আপনার কণ্ঠ। আপনার মজুরি।",
    title: "আপনার মজুরির হিসাব রাখুন",
    desc: "বলুন অথবা লিখুন এবং কাজের রেকর্ড রাখুন।",
    total: "মোট মজুরি", received: "পাওয়া টাকা", pending: "বাকি টাকা",
    work: "কাজের বিবরণ", history: "কাজের ইতিহাস",
    worker: "শ্রমিকের নাম", company: "কোম্পানি / ঠিকাদার",
    employer: "মালিকের নাম", location: "কাজের জায়গা",
    type: "কাজের ধরন", date: "কাজের তারিখ",
    hours: "কাজের ঘণ্টা", agreed: "নির্ধারিত মজুরি", got: "পাওয়া টাকা",
    transcript: "কণ্ঠ বা কাজের বিবরণ",
    speak: "বলতে চাপ দিন", stop: "থামুন",
    analyze: "পেমেন্ট যাচাই", save: "রেকর্ড সংরক্ষণ",
    edit: "সম্পাদনা", noRecords: "এখনও কোনো রেকর্ড নেই",
    ready: "প্রস্তুত", listening: "শুনছি...",
    example: "উদাহরণ: রাম ABC কোম্পানিতে কাজ করেছে। ৮০০ টাকা ঠিক হয়েছে, ৩০০ টাকা পেয়েছে।",
    manual: "অথবা নিজে তথ্য লিখুন",
    openForm: "কাজের বিবরণ লিখুন",
    review: "সংরক্ষণের আগে যাচাই করুন",
    processing: "যাচাই হচ্ছে...",
    workerPlaceholder: "শ্রমিকের নাম লিখুন",
    companyPlaceholder: "কোম্পানি / ঠিকাদারের নাম",
    ownerPlaceholder: "মালিকের নাম",
    locationPlaceholder: "শহর বা কাজের স্থান",
    typePlaceholder: "কাজের ধরন",
    hoursPlaceholder: "যেমন ৮ ঘণ্টা",
    agreedPlaceholder: "মোট নির্ধারিত টাকা",
    receivedPlaceholder: "পাওয়া টাকা",
    close: "বন্ধ করুন", receivedHistory: "পাওয়া টাকা",
    pendingHistory: "বাকি টাকা",
    companyShort: "কোম্পানি", ownerShort: "মালিক",
    locationShort: "স্থান", workShort: "কাজ",
    hoursShort: "ঘণ্টা", dateShort: "তারিখ",
    saved: "রেকর্ড সফলভাবে সংরক্ষিত হয়েছে!",
    empty: "আপনার প্রথম কাজের রেকর্ড তৈরি করুন।",
    manualHint: "আপনি নিজেও সব তথ্য লিখতে পারেন।",
    required: "শ্রমিকের নাম লিখুন।",
    invalidWage: "সঠিক মজুরি লিখুন।",
    invalidReceived: "পাওয়া টাকা নির্ধারিত মজুরির বেশি হতে পারে না।",
    backendError: "Backend সংযোগ করা যায়নি।",
    voiceError: "কণ্ঠ শনাক্ত করতে সমস্যা হয়েছে।",
    microphone: "মাইক্রোফোনের অনুমতি দিন।",
    receivedLabel: "পাওয়া টাকা",
    pendingLabel: "বাকি টাকা",
  },
  gu: {
    subtitle: "તમારું કામ. તમારો અવાજ. તમારી મજૂરી.",
    title: "તમારી મજૂરીનો હિસાબ રાખો",
    desc: "બોલો અથવા લખો અને કામનો રેકોર્ડ રાખો.",
    total: "કુલ મજૂરી", received: "મળેલી રકમ", pending: "બાકી રકમ",
    work: "કામની વિગતો", history: "કામનો ઇતિહાસ",
    worker: "કામદારનું નામ", company: "કંપની / કોન્ટ્રાક્ટર",
    employer: "માલિકનું નામ", location: "કામનું સ્થળ",
    type: "કામનો પ્રકાર", date: "કામની તારીખ",
    hours: "કામના કલાકો", agreed: "નક્કી મજૂરી", got: "મળેલી રકમ",
    transcript: "અવાજ અથવા કામની વિગતો",
    speak: "બોલવા માટે દબાવો", stop: "રોકો",
    analyze: "ચુકવણી તપાસો", save: "રેકોર્ડ સાચવો",
    edit: "બદલો", noRecords: "હજુ કોઈ રેકોર્ડ નથી",
    ready: "તૈયાર", listening: "સાંભળી રહ્યા છીએ...",
    example: "ઉદાહરણ: રામે ABC કંપનીમાં કામ કર્યું. 800 રૂપિયા નક્કી થયા અને 300 મળ્યા.",
    manual: "અથવા જાતે વિગતો ભરો",
    openForm: "કામની વિગતો ભરો",
    review: "સાચવતા પહેલાં તપાસો",
    processing: "તપાસ થઈ રહી છે...",
    workerPlaceholder: "કામદારનું નામ લખો",
    companyPlaceholder: "કંપની / કોન્ટ્રાક્ટરનું નામ",
    ownerPlaceholder: "માલિકનું નામ",
    locationPlaceholder: "શહેર અથવા કામનું સ્થળ",
    typePlaceholder: "કામનો પ્રકાર",
    hoursPlaceholder: "જેમ કે 8 કલાક",
    agreedPlaceholder: "કુલ નક્કી થયેલી રકમ",
    receivedPlaceholder: "મળેલી રકમ",
    close: "બંધ કરો", receivedHistory: "મળેલી રકમ",
    pendingHistory: "બાકી રકમ",
    companyShort: "કંપની", ownerShort: "માલિક",
    locationShort: "સ્થળ", workShort: "કામ",
    hoursShort: "કલાક", dateShort: "તારીખ",
    saved: "રેકોર્ડ સફળતાપૂર્વક સાચવાયો!",
    empty: "તમારો પહેલો કામનો રેકોર્ડ બનાવો.",
    manualHint: "તમે બધી વિગતો જાતે પણ ભરી શકો છો.",
    required: "કામદારનું નામ લખો.",
    invalidWage: "યોગ્ય મજૂરી લખો.",
    invalidReceived: "મળેલી રકમ નક્કી મજૂરી કરતાં વધુ ન હોઈ શકે.",
    backendError: "Backend સાથે જોડાણ થઈ શક્યું નથી.",
    voiceError: "અવાજ ઓળખવામાં સમસ્યા આવી.",
    microphone: "માઇક્રોફોનની પરવાનગી આપો.",
    receivedLabel: "મળેલી રકમ",
    pendingLabel: "બાકી રકમ",
  },
  pa: {
    subtitle: "ਤੁਹਾਡਾ ਕੰਮ। ਤੁਹਾਡੀ ਆਵਾਜ਼। ਤੁਹਾਡੀ ਮਜ਼ਦੂਰੀ।",
    title: "ਆਪਣੀ ਮਜ਼ਦੂਰੀ ਦਾ ਹਿਸਾਬ ਰੱਖੋ",
    desc: "ਬੋਲੋ ਜਾਂ ਲਿਖੋ ਅਤੇ ਕੰਮ ਦਾ ਰਿਕਾਰਡ ਰੱਖੋ।",
    total: "ਕੁੱਲ ਮਜ਼ਦੂਰੀ", received: "ਮਿਲੀ ਰਕਮ", pending: "ਬਾਕੀ ਰਕਮ",
    work: "ਕੰਮ ਦੀ ਜਾਣਕਾਰੀ", history: "ਕੰਮ ਦਾ ਇਤਿਹਾਸ",
    worker: "ਮਜ਼ਦੂਰ ਦਾ ਨਾਮ", company: "ਕੰਪਨੀ / ਠੇਕੇਦਾਰ",
    employer: "ਮਾਲਕ ਦਾ ਨਾਮ", location: "ਕੰਮ ਦੀ ਥਾਂ",
    type: "ਕੰਮ ਦੀ ਕਿਸਮ", date: "ਕੰਮ ਦੀ ਤਾਰੀਖ",
    hours: "ਕੰਮ ਦੇ ਘੰਟੇ", agreed: "ਤੈਅ ਮਜ਼ਦੂਰੀ", got: "ਮਿਲੀ ਰਕਮ",
    transcript: "ਆਵਾਜ਼ ਜਾਂ ਕੰਮ ਦੀ ਜਾਣਕਾਰੀ",
    speak: "ਬੋਲਣ ਲਈ ਦਬਾਓ", stop: "ਰੋਕੋ",
    analyze: "ਭੁਗਤਾਨ ਜਾਂਚੋ", save: "ਰਿਕਾਰਡ ਸੇਵ ਕਰੋ",
    edit: "ਬਦਲੋ", noRecords: "ਅਜੇ ਕੋਈ ਰਿਕਾਰਡ ਨਹੀਂ",
    ready: "ਤਿਆਰ", listening: "ਸੁਣ ਰਹੇ ਹਾਂ...",
    example: "ਉਦਾਹਰਨ: ਰਾਮ ਨੇ ABC ਕੰਪਨੀ ਵਿੱਚ ਕੰਮ ਕੀਤਾ। 800 ਤੈਅ ਹੋਏ ਅਤੇ 300 ਮਿਲੇ।",
    manual: "ਜਾਂ ਖੁਦ ਜਾਣਕਾਰੀ ਭਰੋ",
    openForm: "ਕੰਮ ਦੀ ਜਾਣਕਾਰੀ ਭਰੋ",
    review: "ਸੇਵ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚੋ",
    processing: "ਜਾਂਚ ਹੋ ਰਹੀ ਹੈ...",
    workerPlaceholder: "ਮਜ਼ਦੂਰ ਦਾ ਨਾਮ ਲਿਖੋ",
    companyPlaceholder: "ਕੰਪਨੀ / ਠੇਕੇਦਾਰ ਦਾ ਨਾਮ",
    ownerPlaceholder: "ਮਾਲਕ ਦਾ ਨਾਮ",
    locationPlaceholder: "ਸ਼ਹਿਰ ਜਾਂ ਕੰਮ ਦੀ ਥਾਂ",
    typePlaceholder: "ਕੰਮ ਦੀ ਕਿਸਮ",
    hoursPlaceholder: "ਜਿਵੇਂ 8 ਘੰਟੇ",
    agreedPlaceholder: "ਕੁੱਲ ਤੈਅ ਰਕਮ",
    receivedPlaceholder: "ਮਿਲੀ ਰਕਮ",
    close: "ਬੰਦ ਕਰੋ", receivedHistory: "ਮਿਲੀ ਰਕਮ",
    pendingHistory: "ਬਾਕੀ ਰਕਮ",
    companyShort: "ਕੰਪਨੀ", ownerShort: "ਮਾਲਕ",
    locationShort: "ਥਾਂ", workShort: "ਕੰਮ",
    hoursShort: "ਘੰਟੇ", dateShort: "ਤਾਰੀਖ",
    saved: "ਰਿਕਾਰਡ ਸਫਲਤਾਪੂਰਵਕ ਸੇਵ ਹੋ ਗਿਆ!",
    empty: "ਆਪਣਾ ਪਹਿਲਾ ਕੰਮ ਰਿਕਾਰਡ ਬਣਾਓ।",
    manualHint: "ਤੁਸੀਂ ਸਾਰੀ ਜਾਣਕਾਰੀ ਖੁਦ ਵੀ ਭਰ ਸਕਦੇ ਹੋ।",
    required: "ਮਜ਼ਦੂਰ ਦਾ ਨਾਮ ਲਿਖੋ।",
    invalidWage: "ਸਹੀ ਮਜ਼ਦੂਰੀ ਲਿਖੋ।",
    invalidReceived: "ਮਿਲੀ ਰਕਮ ਤੈਅ ਮਜ਼ਦੂਰੀ ਤੋਂ ਵੱਧ ਨਹੀਂ ਹੋ ਸਕਦੀ।",
    backendError: "Backend ਨਾਲ ਕਨੈਕਸ਼ਨ ਨਹੀਂ ਹੋ ਸਕਿਆ।",
    voiceError: "ਆਵਾਜ਼ ਪਛਾਣਨ ਵਿੱਚ ਸਮੱਸਿਆ ਆਈ।",
    microphone: "ਮਾਈਕ੍ਰੋਫੋਨ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ।",
    receivedLabel: "ਮਿਲੀ ਰਕਮ",
    pendingLabel: "ਬਾਕੀ ਰਕਮ",
  },
  ta: {
    subtitle: "உங்கள் வேலை. உங்கள் குரல். உங்கள் கூலி.",
    title: "உங்கள் கூலிக் கணக்கைப் பராமரிக்கவும்",
    desc: "பேசுங்கள் அல்லது தட்டச்சு செய்து வேலையைப் பதிவு செய்யுங்கள்.",
    total: "மொத்த கூலி", received: "பெற்ற தொகை", pending: "நிலுவை",
    work: "வேலை விவரங்கள்", history: "வேலை வரலாறு",
    worker: "தொழிலாளர் பெயர்", company: "நிறுவனம் / ஒப்பந்ததாரர்",
    employer: "உரிமையாளர் பெயர்", location: "வேலை இடம்",
    type: "வேலை வகை", date: "வேலை தேதி",
    hours: "வேலை நேரம்", agreed: "ஒப்புக்கொண்ட கூலி", got: "பெற்ற தொகை",
    transcript: "குரல் அல்லது வேலை விவரங்கள்",
    speak: "பேச அழுத்தவும்", stop: "நிறுத்து",
    analyze: "பணத்தைச் சரிபார்க்கவும்", save: "பதிவைச் சேமிக்கவும்",
    edit: "திருத்து", noRecords: "இன்னும் பதிவுகள் இல்லை",
    ready: "தயார்", listening: "கேட்டுக்கொண்டிருக்கிறோம்...",
    example: "உதாரணம்: ராம் ABC நிறுவனத்தில் வேலை செய்தார். 800 ரூபாய் ஒப்புக்கொண்டனர், 300 கிடைத்தது.",
    manual: "அல்லது விவரங்களை நீங்களே உள்ளிடவும்",
    openForm: "வேலை விவரங்களை உள்ளிடவும்",
    review: "சேமிப்பதற்கு முன் சரிபார்க்கவும்",
    processing: "சரிபார்க்கப்படுகிறது...",
    workerPlaceholder: "தொழிலாளர் பெயரை உள்ளிடவும்",
    companyPlaceholder: "நிறுவனம் / ஒப்பந்ததாரர் பெயர்",
    ownerPlaceholder: "உரிமையாளர் பெயர்",
    locationPlaceholder: "நகரம் அல்லது வேலை இடம்",
    typePlaceholder: "வேலை வகை",
    hoursPlaceholder: "எ.கா. 8 மணி",
    agreedPlaceholder: "மொத்த ஒப்புக்கொண்ட தொகை",
    receivedPlaceholder: "பெற்ற தொகை",
    close: "மூடு", receivedHistory: "பெற்றது",
    pendingHistory: "நிலுவை",
    companyShort: "நிறுவனம்", ownerShort: "உரிமையாளர்",
    locationShort: "இடம்", workShort: "வேலை",
    hoursShort: "மணி", dateShort: "தேதி",
    saved: "பதிவு வெற்றிகரமாக சேமிக்கப்பட்டது!",
    empty: "உங்கள் முதல் வேலைப் பதிவை உருவாக்குங்கள்.",
    manualHint: "அனைத்து விவரங்களையும் நீங்களே உள்ளிடலாம்.",
    required: "தொழிலாளர் பெயரை உள்ளிடவும்.",
    invalidWage: "சரியான கூலியை உள்ளிடவும்.",
    invalidReceived: "பெற்ற தொகை ஒப்புக்கொண்ட கூலியை விட அதிகமாக இருக்க முடியாது.",
    backendError: "Backend இணைப்பு தோல்வியடைந்தது.",
    voiceError: "குரலை அடையாளம் காண முடியவில்லை.",
    microphone: "மைக்ரோஃபோன் அனுமதி வழங்கவும்.",
    receivedLabel: "பெற்ற தொகை",
    pendingLabel: "நிலுவை தொகை",
  },
  te: {
    subtitle: "మీ పని. మీ స్వరం. మీ కూలి.",
    title: "మీ కూలీ లెక్కను భద్రపరచండి",
    desc: "మాట్లాడండి లేదా టైప్ చేసి పని వివరాలను నమోదు చేయండి.",
    total: "మొత్తం కూలి", received: "అందిన మొత్తం", pending: "బాకీ",
    work: "పని వివరాలు", history: "పని చరిత్ర",
    worker: "కార్మికుడి పేరు", company: "కంపెనీ / కాంట్రాక్టర్",
    employer: "యజమాని పేరు", location: "పని ప్రదేశం",
    type: "పని రకం", date: "పని తేదీ",
    hours: "పని గంటలు", agreed: "ఒప్పుకున్న కూలి", got: "అందిన మొత్తం",
    transcript: "వాయిస్ లేదా పని వివరాలు",
    speak: "మాట్లాడటానికి నొక్కండి", stop: "ఆపండి",
    analyze: "చెల్లింపు తనిఖీ", save: "రికార్డును భద్రపరచండి",
    edit: "మార్చండి", noRecords: "ఇంకా రికార్డులు లేవు",
    ready: "సిద్ధంగా ఉంది", listening: "వింటున్నాము...",
    example: "ఉదాహరణ: రామ్ ABC కంపెనీలో పని చేశాడు. 800 రూపాయలు ఒప్పుకున్నారు, 300 అందాయి.",
    manual: "లేదా వివరాలను మీరే నమోదు చేయండి",
    openForm: "పని వివరాలను నమోదు చేయండి",
    review: "సేవ్ చేసే ముందు తనిఖీ చేయండి",
    processing: "తనిఖీ జరుగుతోంది...",
    workerPlaceholder: "కార్మికుడి పేరు నమోదు చేయండి",
    companyPlaceholder: "కంపెనీ / కాంట్రాక్టర్ పేరు",
    ownerPlaceholder: "యజమాని పేరు",
    locationPlaceholder: "నగరం లేదా పని ప్రదేశం",
    typePlaceholder: "పని రకం",
    hoursPlaceholder: "ఉదా: 8 గంటలు",
    agreedPlaceholder: "మొత్తం ఒప్పుకున్న మొత్తం",
    receivedPlaceholder: "అందిన మొత్తం",
    close: "మూసివేయండి", receivedHistory: "అందినది",
    pendingHistory: "బాకీ",
    companyShort: "కంపెనీ", ownerShort: "యజమాని",
    locationShort: "ప్రదేశం", workShort: "పని",
    hoursShort: "గంటలు", dateShort: "తేదీ",
    saved: "రికార్డు విజయవంతంగా భద్రపరచబడింది!",
    empty: "మీ మొదటి పని రికార్డును సృష్టించండి.",
    manualHint: "మీరు అన్ని వివరాలను మీరే నమోదు చేయవచ్చు.",
    required: "కార్మికుడి పేరు నమోదు చేయండి.",
    invalidWage: "సరైన కూలీని నమోదు చేయండి.",
    invalidReceived: "అందిన మొత్తం ఒప్పుకున్న కూలి కంటే ఎక్కువ ఉండకూడదు.",
    backendError: "Backend కనెక్షన్ సాధ్యం కాలేదు.",
    voiceError: "వాయిస్ గుర్తించడంలో సమస్య వచ్చింది.",
    microphone: "మైక్రోఫోన్ అనుమతి ఇవ్వండి.",
    receivedLabel: "అందిన మొత్తం",
    pendingLabel: "బాకీ మొత్తం",
  },
  kn: {
    subtitle: "ನಿಮ್ಮ ಕೆಲಸ. ನಿಮ್ಮ ಧ್ವನಿ. ನಿಮ್ಮ ಕೂಲಿ.",
    title: "ನಿಮ್ಮ ಕೂಲಿಯ ಲೆಕ್ಕ ಇಡಿ",
    desc: "ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ ಕೆಲಸದ ದಾಖಲೆ ಇಡಿ.",
    total: "ಒಟ್ಟು ಕೂಲಿ", received: "ಪಡೆದ ಮೊತ್ತ", pending: "ಬಾಕಿ",
    work: "ಕೆಲಸದ ವಿವರಗಳು", history: "ಕೆಲಸದ ಇತಿಹಾಸ",
    worker: "ಕಾರ್ಮಿಕರ ಹೆಸರು", company: "ಕಂಪನಿ / ಗುತ್ತಿಗೆದಾರ",
    employer: "ಮಾಲೀಕರ ಹೆಸರು", location: "ಕೆಲಸದ ಸ್ಥಳ",
    type: "ಕೆಲಸದ ಪ್ರಕಾರ", date: "ಕೆಲಸದ ದಿನಾಂಕ",
    hours: "ಕೆಲಸದ ಗಂಟೆಗಳು", agreed: "ಒಪ್ಪಿದ ಕೂಲಿ", got: "ಪಡೆದ ಮೊತ್ತ",
    transcript: "ಧ್ವನಿ ಅಥವಾ ಕೆಲಸದ ವಿವರಗಳು",
    speak: "ಮಾತನಾಡಲು ಒತ್ತಿರಿ", stop: "ನಿಲ್ಲಿಸಿ",
    analyze: "ಪಾವತಿ ಪರಿಶೀಲಿಸಿ", save: "ದಾಖಲೆ ಉಳಿಸಿ",
    edit: "ತಿದ್ದುಪಡಿ", noRecords: "ಇನ್ನೂ ದಾಖಲೆಗಳಿಲ್ಲ",
    ready: "ಸಿದ್ಧವಾಗಿದೆ", listening: "ಕೇಳುತ್ತಿದ್ದೇವೆ...",
    example: "ಉದಾಹರಣೆ: ರಾಮ್ ABC ಕಂಪನಿಯಲ್ಲಿ ಕೆಲಸ ಮಾಡಿದ. 800 ರೂಪಾಯಿ ಒಪ್ಪಿಕೊಂಡರು, 300 ಪಡೆದರು.",
    manual: "ಅಥವಾ ವಿವರಗಳನ್ನು ನೀವೇ ನಮೂದಿಸಿ",
    openForm: "ಕೆಲಸದ ವಿವರಗಳನ್ನು ನಮೂದಿಸಿ",
    review: "ಉಳಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ",
    processing: "ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...",
    workerPlaceholder: "ಕಾರ್ಮಿಕರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ",
    companyPlaceholder: "ಕಂಪನಿ / ಗುತ್ತಿಗೆದಾರರ ಹೆಸರು",
    ownerPlaceholder: "ಮಾಲೀಕರ ಹೆಸರು",
    locationPlaceholder: "ನಗರ ಅಥವಾ ಕೆಲಸದ ಸ್ಥಳ",
    typePlaceholder: "ಕೆಲಸದ ಪ್ರಕಾರ",
    hoursPlaceholder: "ಉದಾ: 8 ಗಂಟೆ",
    agreedPlaceholder: "ಒಟ್ಟು ಒಪ್ಪಿದ ಮೊತ್ತ",
    receivedPlaceholder: "ಪಡೆದ ಮೊತ್ತ",
    close: "ಮುಚ್ಚಿ", receivedHistory: "ಪಡೆದದ್ದು",
    pendingHistory: "ಬಾಕಿ",
    companyShort: "ಕಂಪನಿ", ownerShort: "ಮಾಲೀಕ",
    locationShort: "ಸ್ಥಳ", workShort: "ಕೆಲಸ",
    hoursShort: "ಗಂಟೆ", dateShort: "ದಿನಾಂಕ",
    saved: "ದಾಖಲೆ ಯಶಸ್ವಿಯಾಗಿ ಉಳಿಸಲಾಗಿದೆ!",
    empty: "ನಿಮ್ಮ ಮೊದಲ ಕೆಲಸದ ದಾಖಲೆಯನ್ನು ರಚಿಸಿ.",
    manualHint: "ನೀವು ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ನೀವೇ ನಮೂದಿಸಬಹುದು.",
    required: "ಕಾರ್ಮಿಕರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.",
    invalidWage: "ಸರಿಯಾದ ಕೂಲಿಯನ್ನು ನಮೂದಿಸಿ.",
    invalidReceived: "ಪಡೆದ ಮೊತ್ತವು ಒಪ್ಪಿದ ಕೂಲಿಗಿಂತ ಹೆಚ್ಚಿರಬಾರದು.",
    backendError: "Backend ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
    voiceError: "ಧ್ವನಿಯನ್ನು ಗುರುತಿಸುವಲ್ಲಿ ಸಮಸ್ಯೆ ಉಂಟಾಗಿದೆ.",
    microphone: "ಮೈಕ್ರೊಫೋನ್ ಅನುಮತಿ ನೀಡಿ.",
    receivedLabel: "ಪಡೆದ ಮೊತ್ತ",
    pendingLabel: "ಬಾಕಿ ಮೊತ್ತ",
  },
  ml: {
    subtitle: "നിങ്ങളുടെ ജോലി. നിങ്ങളുടെ ശബ്ദം. നിങ്ങളുടെ കൂലി.",
    title: "നിങ്ങളുടെ കൂലിയുടെ കണക്ക് സൂക്ഷിക്കൂ",
    desc: "സംസാരിക്കുകയോ ടൈപ്പ് ചെയ്യുകയോ ചെയ്ത് ജോലി രേഖപ്പെടുത്തൂ.",
    total: "ആകെ കൂലി", received: "ലഭിച്ച തുക", pending: "ബാക്കി",
    work: "ജോലി വിവരങ്ങൾ", history: "ജോലി ചരിത്രം",
    worker: "തൊഴിലാളിയുടെ പേര്", company: "കമ്പനി / കരാറുകാരൻ",
    employer: "ഉടമയുടെ പേര്", location: "ജോലി സ്ഥലം",
    type: "ജോലിയുടെ തരം", date: "ജോലി തീയതി",
    hours: "ജോലി സമയം", agreed: "നിശ്ചയിച്ച കൂലി", got: "ലഭിച്ച തുക",
    transcript: "ശബ്ദം അല്ലെങ്കിൽ ജോലി വിവരങ്ങൾ",
    speak: "സംസാരിക്കാൻ അമർത്തൂ", stop: "നിർത്തുക",
    analyze: "പേയ്മെന്റ് പരിശോധിക്കുക", save: "രേഖ സംരക്ഷിക്കുക",
    edit: "തിരുത്തുക", noRecords: "ഇതുവരെ രേഖകളില്ല",
    ready: "തയ്യാർ", listening: "കേൾക്കുന്നു...",
    example: "ഉദാഹരണം: രാം ABC കമ്പനിയിൽ ജോലി ചെയ്തു. 800 രൂപ നിശ്ചയിച്ചു, 300 ലഭിച്ചു.",
    manual: "അല്ലെങ്കിൽ വിവരങ്ങൾ സ്വയം നൽകുക",
    openForm: "ജോലി വിവരങ്ങൾ നൽകുക",
    review: "സേവ് ചെയ്യുന്നതിന് മുമ്പ് പരിശോധിക്കുക",
    processing: "പരിശോധിക്കുന്നു...",
    workerPlaceholder: "തൊഴിലാളിയുടെ പേര് നൽകുക",
    companyPlaceholder: "കമ്പനി / കരാറുകാരന്റെ പേര്",
    ownerPlaceholder: "ഉടമയുടെ പേര്",
    locationPlaceholder: "നഗരം അല്ലെങ്കിൽ ജോലി സ്ഥലം",
    typePlaceholder: "ജോലിയുടെ തരം",
    hoursPlaceholder: "ഉദാ: 8 മണിക്കൂർ",
    agreedPlaceholder: "ആകെ നിശ്ചയിച്ച തുക",
    receivedPlaceholder: "ലഭിച്ച തുക",
    close: "അടയ്ക്കുക", receivedHistory: "ലഭിച്ചത്",
    pendingHistory: "ബാക്കി",
    companyShort: "കമ്പനി", ownerShort: "ഉടമ",
    locationShort: "സ്ഥലം", workShort: "ജോലി",
    hoursShort: "മണിക്കൂർ", dateShort: "തീയതി",
    saved: "രേഖ വിജയകരമായി സംരക്ഷിച്ചു!",
    empty: "നിങ്ങളുടെ ആദ്യ ജോലി രേഖ സൃഷ്ടിക്കൂ.",
    manualHint: "എല്ലാ വിവരങ്ങളും നിങ്ങൾക്ക് സ്വയം നൽകാം.",
    required: "തൊഴിലാളിയുടെ പേര് നൽകുക.",
    invalidWage: "ശരിയായ കൂലി നൽകുക.",
    invalidReceived: "ലഭിച്ച തുക നിശ്ചയിച്ച കൂലിയേക്കാൾ കൂടുതലാകരുത്.",
    backendError: "Backend കണക്ഷൻ ലഭിച്ചില്ല.",
    voiceError: "ശബ്ദം തിരിച്ചറിയുന്നതിൽ പ്രശ്നമുണ്ടായി.",
    microphone: "മൈക്രോഫോൺ അനുമതി നൽകുക.",
    receivedLabel: "ലഭിച്ച തുക",
    pendingLabel: "ബാക്കി തുക",
  },
};

export default function App() {
  const [form, setForm] = useState<WorkForm>(emptyForm);
  const [text, setText] = useState("");
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [summary, setSummary] = useState({
    total_earnings: 0,
    total_received: 0,
    pending_wages: 0,
    records_count: 0,
  });

  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [selectedLanguage, setSelectedLanguage] =
    useState<LanguageCode>("hi");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const t = translations[selectedLanguage];
  const activeLanguage = languages.find(
    (language) => language.code === selectedLanguage
  )!;

  const money = (n: number) =>
    `₹${Number(n || 0).toLocaleString("en-IN")}`;

  async function refresh() {
    try {
      const [recordsResponse, summaryResponse] = await Promise.all([
        axios.get<RecordItem[]>(`${API}/api/work/records`),
        axios.get(`${API}/api/payments/summary`),
      ]);
      setRecords(recordsResponse.data);
      setSummary(summaryResponse.data);
      setError("");
    } catch (err) {
      console.error(err);
      setError(t.backendError);
    }
  }

  useEffect(() => {
    refresh();
    return () => {
      recognitionRef.current?.abort();
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    setForm((current) => ({
      ...current,
      pending_wage: Math.max(
        0,
        Number(current.agreed_wage) - Number(current.amount_received)
      ),
    }));
  }, [form.agreed_wage, form.amount_received]);

  function updateField<K extends keyof WorkForm>(
    key: K,
    value: WorkForm[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function speak(value: string) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(value);
    utterance.lang = activeLanguage.speech;
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  function startVoice() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const w = window as any;
    const Recognition = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!Recognition) {
      setError("Speech recognition is not supported. Please try Chrome.");
      return;
    }

    setError("");

    try {
      const recognition: SpeechRecognitionLike = new Recognition();
      recognitionRef.current = recognition;
      recognition.lang = activeLanguage.speech;
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setListening(true);
        setMessage(t.listening);
      };

      recognition.onresult = (event: any) => {
        let transcript = "";
        for (let i = 0; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript + " ";
        }
        const cleaned = transcript.trim();
        setText(cleaned);
        updateField("original_text", cleaned);
        setError("");
      };

      recognition.onerror = (event: any) => {
        setListening(false);
        if (event.error === "not-allowed") {
          setError(t.microphone);
        } else if (event.error !== "aborted") {
          setError(`${t.voiceError} (${event.error})`);
        }
      };

      recognition.onend = () => setListening(false);
      recognition.start();
    } catch (err) {
      console.error(err);
      setListening(false);
      setError(t.voiceError);
    }
  }

  async function analyzePayment() {
    if (busy) return;

    if (text.trim().length < 2) {
      setError(t.example);
      return;
    }

    setBusy(true);
    setError("");

    try {
      const response = await axios.post(`${API}/api/work/parse`, {
        text: text.trim(),
      });

      const result = response.data;

      setForm((current) => ({
        ...current,
        worker_name:
          current.worker_name || result.worker_name || "",
        work_date: result.work_date || current.work_date,
        hours: result.hours ?? current.hours,
        agreed_wage: Number(result.agreed_wage ?? current.agreed_wage),
        amount_received: Number(
          result.amount_received ?? current.amount_received
        ),
        pending_wage: Number(result.pending_wage ?? 0),
        original_text: text.trim(),
      }));

      setShowForm(true);
      setMessage(t.review);
    } catch (err: any) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
        "Payment details could not be analyzed. Fill the form manually."
      );
      setShowForm(true);
      setForm((current) => ({
        ...current,
        original_text: text.trim(),
      }));
    } finally {
      setBusy(false);
    }
  }

  async function saveRecord() {
    if (busy) return;

    if (!form.worker_name.trim()) {
      setError(t.required);
      return;
    }

    if (form.agreed_wage <= 0) {
      setError(t.invalidWage);
      return;
    }

    if (
      form.amount_received < 0 ||
      form.amount_received > form.agreed_wage
    ) {
      setError(t.invalidReceived);
      return;
    }

    const payload = {
      ...form,
      worker_name: form.worker_name.trim(),
      company_name: form.company_name.trim(),
      employer_name: form.employer_name.trim(),
      work_location: form.work_location.trim(),
      work_type: form.work_type.trim(),
      original_text: text.trim() || form.original_text,
      pending_wage: Math.max(
        0,
        Number(form.agreed_wage) - Number(form.amount_received)
      ),
    };

    setBusy(true);
    setError("");

    try {
      await axios.post(`${API}/api/work/records`, payload);
      setForm(emptyForm());
      setText("");
      setShowForm(false);
      setMessage(t.saved);
      speak(t.saved);
      await refresh();
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.detail || "Unable to save record.");
    } finally {
      setBusy(false);
    }
  }

  function changeLanguage(code: LanguageCode) {
    setSelectedLanguage(code);
    setError("");
    setMessage(translations[code].subtitle);
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">ख</div>
          <div>
            <strong>KaamKaHisaab</strong>
            <small>{t.subtitle}</small>
          </div>
        </div>

        <select
          className="language-select"
          aria-label="Choose language"
          value={selectedLanguage}
          disabled={listening || busy}
          onChange={(e) => changeLanguage(e.target.value as LanguageCode)}
        >
          {languages.map((language) => (
            <option key={language.code} value={language.code}>
              {language.native} — {language.name}
            </option>
          ))}
        </select>
      </header>

      <section className="hero">
        <div>
          <span className="eyebrow">YOUR WORK, YOUR RECORD</span>
          <h1>{t.title}</h1>
          <p>{t.desc}</p>
        </div>
        <div className="hero-symbol">
          <Wallet size={48} />
          <span>₹</span>
        </div>
      </section>

      <section className="stats">
        <article className="stat">
          <span><IndianRupee size={18} /> {t.total}</span>
          <strong>{money(summary.total_earnings)}</strong>
        </article>
        <article className="stat">
          <span><CheckCircle2 size={18} /> {t.received}</span>
          <strong>{money(summary.total_received)}</strong>
        </article>
        <article className="stat highlight">
          <span><Wallet size={18} /> {t.pending}</span>
          <strong>{money(summary.pending_wages)}</strong>
        </article>
      </section>

      <section className="work-grid">
        <article className="panel voice-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">VOICE + MANUAL ENTRY</span>
              <h2>{t.work}</h2>
            </div>
            <span className="live-dot">
              ● {listening ? t.listening : t.ready}
            </span>
          </div>

          <p className="assistant-message">
            {message || t.subtitle}
          </p>

          <button
            className={`mic-button ${listening ? "listening" : ""}`}
            onClick={startVoice}
            disabled={busy}
            type="button"
          >
            {listening ? <MicOff size={28} /> : <Mic size={28} />}
            <span>{listening ? t.stop : t.speak}</span>
          </button>

          <p className="hint">{t.example}</p>

          <label htmlFor="speech-text">{t.transcript}</label>
          <textarea
            id="speech-text"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              updateField("original_text", e.target.value);
              setError("");
            }}
            placeholder={t.example}
            disabled={busy}
          />

          <button
            className="primary full"
            onClick={analyzePayment}
            disabled={busy || text.trim().length < 2}
            type="button"
          >
            {busy ? <Loader2 className="spin" size={17} /> : null}
            {busy ? t.processing : t.analyze}
          </button>

          <div className="divider-text">{t.manual}</div>

          <button
            className="secondary full"
            onClick={() => setShowForm(true)}
            type="button"
          >
            <Briefcase size={17} /> {t.openForm}
          </button>

          {error && <div className="error">{error}</div>}

          {showForm && (
            <div className="confirmation">
              <div className="confirm-title">
                <CheckCircle2 size={20} />
                {t.work} — {t.review}
              </div>

              <div className="form-grid">
                <div className="field">
                  <label><User size={15} /> {t.worker} *</label>
                  <input
                    className="form-input"
                    value={form.worker_name}
                    onChange={(e) => updateField("worker_name", e.target.value)}
                    placeholder={t.workerPlaceholder}
                  />
                </div>

                <div className="field">
                  <label><Building2 size={15} /> {t.company}</label>
                  <input
                    className="form-input"
                    value={form.company_name}
                    onChange={(e) => updateField("company_name", e.target.value)}
                    placeholder={t.companyPlaceholder}
                  />
                </div>

                <div className="field">
                  <label><User size={15} /> {t.employer}</label>
                  <input
                    className="form-input"
                    value={form.employer_name}
                    onChange={(e) => updateField("employer_name", e.target.value)}
                    placeholder={t.ownerPlaceholder}
                  />
                </div>

                <div className="field">
                  <label><MapPin size={15} /> {t.location}</label>
                  <input
                    className="form-input"
                    value={form.work_location}
                    onChange={(e) => updateField("work_location", e.target.value)}
                    placeholder={t.locationPlaceholder}
                  />
                </div>

                <div className="field">
                  <label><Briefcase size={15} /> {t.type}</label>
                  <input
                    className="form-input"
                    value={form.work_type}
                    onChange={(e) => updateField("work_type", e.target.value)}
                    placeholder={t.typePlaceholder}
                  />
                </div>

                <div className="field">
                  <label><CalendarDays size={15} /> {t.date}</label>
                  <input
                    className="form-input"
                    type="date"
                    value={form.work_date}
                    onChange={(e) => updateField("work_date", e.target.value)}
                  />
                </div>

                <div className="field">
                  <label><Clock3 size={15} /> {t.hours}</label>
                  <input
                    className="form-input"
                    type="number"
                    min="0"
                    step="0.5"
                    value={form.hours ?? ""}
                    onChange={(e) =>
                      updateField(
                        "hours",
                        e.target.value === "" ? null : Number(e.target.value)
                      )
                    }
                    placeholder={t.hoursPlaceholder}
                  />
                </div>

                <div className="field">
                  <label><IndianRupee size={15} /> {t.agreed} *</label>
                  <input
                    className="form-input"
                    type="number"
                    min="0"
                    value={form.agreed_wage || ""}
                    onChange={(e) =>
                      updateField("agreed_wage", Number(e.target.value))
                    }
                    placeholder={t.agreedPlaceholder}
                  />
                </div>

                <div className="field">
                  <label><IndianRupee size={15} /> {t.got}</label>
                  <input
                    className="form-input"
                    type="number"
                    min="0"
                    value={form.amount_received || ""}
                    onChange={(e) =>
                      updateField("amount_received", Number(e.target.value))
                    }
                    placeholder={t.receivedPlaceholder}
                  />
                </div>
              </div>

              <div className="detail-row pending">
                <span>{t.pendingLabel}</span>
                <strong>
                  {money(
                    Math.max(0, form.agreed_wage - form.amount_received)
                  )}
                </strong>
              </div>

              <div className="actions">
                <button
                  className="secondary"
                  type="button"
                  disabled={busy}
                  onClick={() => setShowForm(false)}
                >
                  {t.close}
                </button>
                <button
                  className="primary"
                  type="button"
                  onClick={saveRecord}
                  disabled={busy}
                >
                  {busy ? <Loader2 className="spin" size={17} /> : null}
                  {t.save}
                </button>
              </div>
            </div>
          )}
        </article>

        <article className="panel history-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">{t.history}</span>
              <h2>{t.history}</h2>
            </div>
            <History size={22} />
          </div>

          {records.length === 0 ? (
            <div className="empty">
              <Clock3 size={30} />
              <strong>{t.noRecords}</strong>
              <span>{t.empty}</span>
            </div>
          ) : (
            <div className="records">
              {records.map((r) => (
                <div className="record record-expanded" key={r.id}>
                  <div className="record-main">
                    <strong>{r.worker_name || "Worker"}</strong>
                    <small>
                      {r.work_date
                        ? new Date(`${r.work_date}T00:00:00`).toLocaleDateString("en-IN")
                        : ""}
                    </small>

                    {r.company_name && (
                      <small>{t.companyShort}: {r.company_name}</small>
                    )}
                    {r.employer_name && (
                      <small>{t.ownerShort}: {r.employer_name}</small>
                    )}
                    {r.work_location && (
                      <small>{t.locationShort}: {r.work_location}</small>
                    )}
                    {r.work_type && (
                      <small>{t.workShort}: {r.work_type}</small>
                    )}
                    {r.hours !== null && r.hours !== undefined && (
                      <small>{t.hoursShort}: {r.hours}</small>
                    )}
                    {r.original_text && <small>{r.original_text}</small>}
                  </div>

                  <div className="record-amount">
                    <strong>{money(r.agreed_wage)}</strong>
                    <small>
                      {t.receivedHistory}: {money(r.amount_received)}
                    </small>
                    <small className="pending-text">
                      {t.pendingHistory}: {money(r.pending_wage)}
                    </small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>

      <footer>KaamKaHisaab · {t.subtitle}</footer>
    </main>
  );
}
