"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

export type Language = "en" | "te" | "hi";

const translations = {
  en: {
    navHome: "Home",
    navTrack: "Track",
    navDashboard: "Dashboard",
    navReport: "Report Issue",
    navMyComplaints: "My Complaints",
    navAdmin: "Admin Control",
    navAnalytics: "Municipal Analytics",
    navOfficer: "Officer Portal",
    navLogin: "Log in",
    navGetStarted: "Get Started",

    emergencyTitle: "Immediate danger? Call 112 first.",
    emergencyBody:
      "For life-threatening emergencies such as live electrical wires, gas leaks, fires, or serious accidents, call emergency services (112 in India) before filing a report online.",

    heroBadge: "Report & Track Local Civic Issues",
    heroTitle1: "Empowering Citizens.",
    heroTitle2: "Transforming Cities.",
    heroSubtitle:
      "Spot a pothole, broken streetlight, or overflowing bin? Share a photo and location pin so local teams can prioritize the problem and keep your neighborhood safe.",
    ctaSignUp: "Sign up to report",
    ctaSignIn: "Sign In",
    ctaTrack: "Track a complaint",
    ctaReportNew: "Report New Issue",
    ctaOpenControl: "Open Control Center",
    ctaDashboard: "Go to Dashboard",

    metricScale: "Priority Scoring Scale",
    metricTarget: "Target Critical Response*",
    metricGps: "Map-Pinned Reports",
    metricLive: "Status Updates",
    metricNote:
      "*24h response is an operational service target for Critical-priority complaints, not a guaranteed timeline or audited historical average.",

    howTitle: "How It Works",
    howHeading: "From problem to fix in three simple steps",
    howSub:
      "Built to make reporting local issues straightforward and transparent for everyone.",
    stepOne: "Step One",
    stepOneTitle: "Report",
    stepOneDesc:
      "Describe the issue, attach a photo if you have one, and pin the exact spot on the map so crews know right where to go.",
    stepTwo: "Step Two",
    stepTwoTitle: "Track",
    stepTwoDesc:
      "See your report's priority score (0–100), recommended department, and live progress from Pending to Assigned and In Progress.",
    stepThree: "Step Three",
    stepThreeTitle: "Resolved",
    stepThreeDesc:
      "Once a local field team completes the work, the issue is marked Resolved and stays in your history for full accountability.",

    catHeading: "What You Can Report",
    catSub:
      "Choose a category below—or pick Other for anything else affecting your neighborhood.",

    trackHomeHeading: "Check a Complaint or See Nearby Reports",
    trackHomeSub:
      "Enter a complaint ID to check its status, or open the public map to view issues reported nearby without exposing personal details.",
    trackPlaceholder: "Enter Complaint ID (e.g. civic-001)",
    trackBtn: "Track",
    trackViewMap: "Open Public Map",

    trackPageTitle: "Track a Complaint",
    trackPageSub:
      "Look up a complaint status by ID and explore nearby issues on the public map. Personal details are never displayed publicly.",
    trackNotFound: "No complaint found with that ID. Please check the ID and try again.",
    trackError: "Could not reach the tracking service right now. Please try again later.",
    trackLoading: "Looking up complaint...",
    trackPublicMapTitle: "Public Nearby Issues Map",
    trackPublicMapSub:
      "Locations are approximated (~100m) and reporter names, emails, and phone numbers are hidden.",
    trackNoIssues: "No public complaints are available to display right now.",
    trackStatus: "Status",
    trackPriority: "Priority",
    trackDepartment: "Recommended Department",
    trackCategory: "Category",
    trackReported: "Reported",

    footerPrivacy: "Privacy Policy",
    footerTerms: "Terms of Service",
    footerHelp: "Help",
    footerContact: "Contact",
    footerTagline:
      "Helping citizens and local teams keep neighborhoods safe and clean.",
  },
  te: {
    navHome: "హోమ్",
    navTrack: "ట్రాక్ చేయండి",
    navDashboard: "డ్యాష్‌బోర్డ్",
    navReport: "ఫిర్యాదు చేయండి",
    navMyComplaints: "నా ఫిర్యాదులు",
    navAdmin: "అడ్మిన్ కంట్రోల్",
    navAnalytics: "అనలిటిక్స్",
    navOfficer: "ఆఫీసర్ పోర్టల్",
    navLogin: "లాగిన్",
    navGetStarted: "ప్రారంభించండి",

    emergencyTitle: "తక్షణ ప్రమాదమా? ముందుగా 112 కు కాల్ చేయండి.",
    emergencyBody:
      "లైవ్ విద్యుత్ తీగలు, గ్యాస్ లీకేజీ, అగ్ని ప్రమాదాలు లేదా తీవ్రమైన ప్రమాదాల కోసం ఆన్‌లైన్‌లో ఫిర్యాదు చేసే ముందు అత్యవసర సేవలకు (భారతదేశంలో 112) కాల్ చేయండి.",

    heroBadge: "స్థానిక సమస్యలను ఫిర్యాదు చేయండి & ట్రాక్ చేయండి",
    heroTitle1: "పౌరుల శక్తి.",
    heroTitle2: "నగరాల మార్పు.",
    heroSubtitle:
      "గుంతలు, పనిచేయని వీధి దీపాలు లేదా నిండిపోయిన చెత్త కుప్పలు కనిపించాయా? ఫోటో మరియు లొకేషన్ పిన్ షేర్ చేయండి—స్థానిక బృందాలు సమస్యకు ప్రాధాన్యత ఇచ్చి పరిష్కరిస్తాయి.",
    ctaSignUp: "ఫిర్యాదు చేయడానికి సైన్ అప్ చేయండి",
    ctaSignIn: "సైన్ ఇన్",
    ctaTrack: "ఫిర్యాదును ట్రాక్ చేయండి",
    ctaReportNew: "కొత్త ఫిర్యాదు చేయండి",
    ctaOpenControl: "కంట్రోల్ సెంటర్ తెరవండి",
    ctaDashboard: "డ్యాష్‌బోర్డ్‌కు వెళ్లండి",

    metricScale: "ప్రాధాన్యత స్కోరింగ్ స్కేల్",
    metricTarget: "క్లిష్ట సమస్య లక్ష్య సమయం*",
    metricGps: "మ్యాప్-పిన్డ్ ఫిర్యాదులు",
    metricLive: "స్టేటస్ అప్‌డేట్లు",
    metricNote:
      "*24 గంటల స్పందన క్లిష్టమైన ఫిర్యాదుల కోసం సేవా లక్ష్యం మాత్రమే, హామీ ఇచ్చిన సమయం లేదా చారిత్రక సగటు కాదు.",

    howTitle: "ఎలా పనిచేస్తుంది",
    howHeading: "సమస్య నుండి పరిష్కారం వరకు మూడు సులభమైన దశలు",
    howSub:
      "ప్రతి ఒక్కరికీ స్థానిక సమస్యలను ఫిర్యాదు చేయడం సులభం మరియు పారదర్శకంగా ఉండేలా రూపొందించబడింది.",
    stepOne: "మొదటి దశ",
    stepOneTitle: "ఫిర్యాదు",
    stepOneDesc:
      "సమస్యను వివరించండి, ఫోటో జతచేసి, మ్యాప్‌లో ఖచ్చితమైన స్థలాన్ని పిన్ చేయండి.",
    stepTwo: "రెండవ దశ",
    stepTwoTitle: "ట్రాక్",
    stepTwoDesc:
      "మీ ఫిర్యాదు ప్రాధాన్యత స్కోరు (0–100), సూచించిన శాఖ మరియు లైవ్ స్థితిని చూడండి.",
    stepThree: "మూడవ దశ",
    stepThreeTitle: "పరిష్కారం",
    stepThreeDesc:
      "స్థానిక బృందం పని పూర్తి చేసిన తర్వాత, సమస్య పరిష్కరించబడినట్లు గుర్తించబడుతుంది.",

    catHeading: "మీరు ఫిర్యాదు చేయగల సమస్యలు",
    catSub:
      "దిగువ ఉన్న వర్గాన్ని ఎంచుకోండి—లేదా ఇతర సమస్యలకు 'Other' ఎంచుకోండి.",

    trackHomeHeading: "ఫిర్యాదు స్థితిని తనిఖీ చేయండి లేదా సమీప సమస్యలను చూడండి",
    trackHomeSub:
      "స్థితిని చూడటానికి ఫిర్యాదు ID నమోదు చేయండి లేదా వ్యక్తిగత వివరాలు లేకుండా పబ్లిక్ మ్యాప్ తెరవండి.",
    trackPlaceholder: "ఫిర్యాదు ID నమోదు చేయండి (ఉదా: civic-001)",
    trackBtn: "ట్రాక్",
    trackViewMap: "పబ్లిక్ మ్యాప్ తెరవండి",

    trackPageTitle: "ఫిర్యాదును ట్రాక్ చేయండి",
    trackPageSub:
      "ID ద్వారా ఫిర్యాదు స్థితిని తెలుసుకోండి మరియు పబ్లిక్ మ్యాప్‌లో సమీప సమస్యలను చూడండి. వ్యక్తిగత వివరాలు చూపబడవు.",
    trackNotFound: "ఆ IDతో ఫిర్యాదు కనుగొనబడలేదు. దయచేసి IDని మళ్లీ తనిఖీ చేయండి.",
    trackError: "ప్రస్తుతం ట్రాకింగ్ సేవ అందుబాటులో లేదు. దయచేసి తర్వాత ప్రయత్నించండి.",
    trackLoading: "ఫిర్యాదును వెతుకుతోంది...",
    trackPublicMapTitle: "సమీప సమస్యల పబ్లిక్ మ్యాప్",
    trackPublicMapSub:
      "లొకేషన్లు సుమారుగా (~100మీ) చూపబడతాయి మరియు ఫిర్యాదుదారుడి పేరు, ఇమెయిల్, ఫోన్ నంబర్ దాచబడతాయి.",
    trackNoIssues: "ప్రస్తుతం చూపడానికి పబ్లిక్ ఫిర్యాదులు లేవు.",
    trackStatus: "స్థితి",
    trackPriority: "ప్రాధాన్యత",
    trackDepartment: "సూచించిన శాఖ",
    trackCategory: "వర్గం",
    trackReported: "నమోదైన తేదీ",

    footerPrivacy: "గోప్యతా విధానం",
    footerTerms: "సేవా నిబంధనలు",
    footerHelp: "సహాయం",
    footerContact: "సంప్రదించండి",
    footerTagline:
      "పౌరులు మరియు స్థానిక బృందాలు పరిసరాలను సురక్షితంగా, శుభ్రంగా ఉంచేందుకు సహాయపడుతోంది.",
  },
  hi: {
    navHome: "होम",
    navTrack: "ट्रैक करें",
    navDashboard: "डैशबोर्ड",
    navReport: "शिकायत दर्ज करें",
    navMyComplaints: "मेरी शिकायतें",
    navAdmin: "एडमिन कंट्रोल",
    navAnalytics: "एनालिटिक्स",
    navOfficer: "अधिकारी पोर्टल",
    navLogin: "लॉग इन",
    navGetStarted: "शुरू करें",

    emergencyTitle: "तत्काल खतरा? पहले 112 पर कॉल करें।",
    emergencyBody:
      "खुले बिजली के तार, गैस रिसाव, आग या गंभीर दुर्घटना जैसी जानलेवा आपात स्थिति के लिए ऑनलाइन रिपोर्ट करने से पहले आपातकालीन सेवाओं (भारत में 112) को कॉल करें।",

    heroBadge: "स्थानीय नागरिक समस्याओं की रिपोर्ट और ट्रैकिंग",
    heroTitle1: "सशक्त नागरिक।",
    heroTitle2: "बेहतर शहर।",
    heroSubtitle:
      "गड्ढा, खराब स्ट्रीटलाइट या भरा हुआ कूड़ेदान दिखा? फ़ोटो और लोकेशन पिन साझा करें ताकि स्थानीय टीमें समस्या को प्राथमिकता देकर जल्दी ठीक कर सकें।",
    ctaSignUp: "रिपोर्ट करने के लिए साइन अप करें",
    ctaSignIn: "साइन इन",
    ctaTrack: "शिकायत ट्रैक करें",
    ctaReportNew: "नई शिकायत दर्ज करें",
    ctaOpenControl: "कंट्रोल सेंटर खोलें",
    ctaDashboard: "डैशबोर्ड पर जाएं",

    metricScale: "प्राथमिकता स्कोरिंग स्केल",
    metricTarget: "गंभीर समस्या लक्ष्य समय*",
    metricGps: "मैप-पिन्ड रिपोर्ट",
    metricLive: "स्थिति अपडेट",
    metricNote:
      "*24 घंटे की प्रतिक्रिया गंभीर शिकायतों के लिए केवल एक सेवा लक्ष्य है, गारंटीकृत समय सीमा या ऐतिहासिक औसत नहीं।",

    howTitle: "यह कैसे काम करता है",
    howHeading: "समस्या से समाधान तक तीन सरल चरण",
    howSub:
      "हर नागरिक के लिए स्थानीय समस्याओं की रिपोर्टिंग आसान और पारदर्शी बनाने के लिए बनाया गया।",
    stepOne: "पहला चरण",
    stepOneTitle: "रिपोर्ट",
    stepOneDesc:
      "समस्या का विवरण दें, फ़ोटो जोड़ें और मैप पर सटीक स्थान पिन करें।",
    stepTwo: "दूसरा चरण",
    stepTwoTitle: "ट्रैक",
    stepTwoDesc:
      "अपनी शिकायत का प्राथमिकता स्कोर (0–100), सुझाया गया विभाग और लाइव स्थिति देखें।",
    stepThree: "तीसरा चरण",
    stepThreeTitle: "समाधान",
    stepThreeDesc:
      "स्थानीय टीम द्वारा काम पूरा होने पर शिकायत को हल चिह्नित किया जाता है।",

    catHeading: "आप क्या रिपोर्ट कर सकते हैं",
    catSub:
      "नीचे कोई श्रेणी चुनें—या किसी अन्य समस्या के लिए 'Other' चुनें।",

    trackHomeHeading: "शिकायत जांचें या आस-पास की रिपोर्ट देखें",
    trackHomeSub:
      "स्थिति देखने के लिए शिकायत ID दर्ज करें, या बिना किसी व्यक्तिगत जानकारी के सार्वजनिक मैप खोलें।",
    trackPlaceholder: "शिकायत ID दर्ज करें (उदा: civic-001)",
    trackBtn: "ट्रैक",
    trackViewMap: "सार्वजनिक मैप खोलें",

    trackPageTitle: "शिकायत ट्रैक करें",
    trackPageSub:
      "ID द्वारा शिकायत की स्थिति जांचें और सार्वजनिक मैप पर आस-पास की समस्याएं देखें। व्यक्तिगत जानकारी कभी सार्वजनिक नहीं दिखाई जाती।",
    trackNotFound: "उस ID से कोई शिकायत नहीं मिली। कृपया ID जांचकर पुनः प्रयास करें।",
    trackError: "अभी ट्रैकिंग सेवा से संपर्क नहीं हो पा रहा है। कृपया बाद में प्रयास करें।",
    trackLoading: "शिकायत खोज रहे हैं...",
    trackPublicMapTitle: "आस-पास की समस्याओं का सार्वजनिक मैप",
    trackPublicMapSub:
      "स्थान लगभग (~100मी) दिखाए जाते हैं और शिकायतकर्ता का नाम, ईमेल व फोन नंबर छिपे रहते हैं।",
    trackNoIssues: "अभी दिखाने के लिए कोई सार्वजनिक शिकायत उपलब्ध नहीं है।",
    trackStatus: "स्थिति",
    trackPriority: "प्राथमिकता",
    trackDepartment: "सुझाया गया विभाग",
    trackCategory: "श्रेणी",
    trackReported: "दर्ज तिथि",

    footerPrivacy: "गोपनीयता नीति",
    footerTerms: "सेवा की शर्तें",
    footerHelp: "सहायता",
    footerContact: "संपर्क करें",
    footerTagline:
      "नागरिकों और स्थानीय टीमों को आस-पड़ोस को सुरक्षित और स्वच्छ रखने में मदद।",
  },
} as const;

export type TranslationKeys = keyof (typeof translations)["en"];

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKeys) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  language: "en",
  setLanguage: () => {},
  t: (key) => translations.en[key],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("civic_lang");
      if (saved === "en" || saved === "te" || saved === "hi") {
        setLanguageState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    try {
      localStorage.setItem("civic_lang", lang);
      document.documentElement.lang = lang;
    } catch {
      // ignore storage errors
    }
  };

  const t = (key: TranslationKeys): string => {
    return translations[language][key] || translations.en[key];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
