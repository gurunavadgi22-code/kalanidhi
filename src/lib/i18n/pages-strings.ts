import type { LanguageCode, OrderStatus } from "@/lib/types";

export interface PagesLocale {
  about: {
    badge: string;
    title: string;
    desc: string;
    cards: Array<{ title: string; desc: string }>;
    exploreBtn: string;
    becomeBtn: string;
  };
  artisans: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    searchAria: string;
    empty: string;
    pilotBadge: string;
    yrsExp: string;
  };
  bulk: {
    badge: string;
    title: string;
    subtitle: string;
    successTitle: string;
    successDesc: string;
    viewRequests: string;
    newRequest: string;
    formTitle: string;
    productLabel: string;
    nameLabel: string;
    phoneLabel: string;
    quantityLabel: string;
    unitLabel: string;
    locationLabel: string;
    targetDateLabel: string;
    reqLabel: string;
    submitBtn: string;
    submitting: string;
    units: { pieces: string; sets: string; meters: string };
  };
  login: {
    title: string;
    subtitle: string;
    identifierLabel: string;
    identifierPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    rememberMe: string;
    forgotPassword: string;
    submitBtn: string;
    submitting: string;
    noAccount: string;
    createAccount: string;
    missingFields: string;
  };
  signup: {
    title: string;
    subtitle: string;
    customerRole: string;
    artisanRole: string;
    fullNameLabel: string;
    emailLabel: string;
    phoneLabel: string;
    langLabel: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    submitBtn: string;
    submitting: string;
    haveAccount: string;
    loginLink: string;
  };
  artisanRegister: {
    badge: string;
    title: string;
    voiceHint: string;
    fullName: string;
    shopName: string;
    village: string;
    district: string;
    craftSpecialty: string;
    experienceYears: string;
    phone: string;
    email: string;
    preferredLang: string;
    password: string;
    note: string;
    submitBtn: string;
    submitting: string;
  };
  orderStatus: Record<OrderStatus, string>;
  dashboard: {
    customerBadge: string;
    artisanBadge: string;
    myOrders: string;
    incomingOrders: string;
    myProducts: string;
    bulkOrders: string;
    enquiries: string;
    browseMarket: string;
    createArtisanProfile: string;
    updateStatus: string;
  };
}

const PAGES_STRINGS: Record<LanguageCode, PagesLocale> = {
  "en-IN": {
    about: {
      badge: "About Kalaasetu",
      title: "From Every Village to Every Home.",
      desc: "Kalaasetu — AI-Driven Market Linkage and Smart Cataloguing for Marginalized Artisans — helps village weavers, potters, bamboo craftspeople, and embroiderers sell directly online using their own language and voice.",
      cards: [
        { title: "Voice-First Access", desc: "Built for artisans who speak Kannada, Hindi, Marathi, or English with zero typing barriers." },
        { title: "Fair, Transparent Pricing", desc: "Material, labour hours, and margins are shown honestly so artisans earn what they deserve." },
        { title: "Real Market Linkage", desc: "Direct retail orders, official bulk quotations, COD tracking, and shareable artisan profiles." },
      ],
      exploreBtn: "Explore Marketplace",
      becomeBtn: "Become an Artisan",
    },
    artisans: {
      title: "Regional Artisans Directory",
      subtitle: "Discover traditional craftsmen across Belagavi and surrounding villages. Exact home addresses are kept private.",
      searchPlaceholder: "Search by village, district, or craft...",
      searchAria: "Search artisans",
      empty: "No artisans matched your search.",
      pilotBadge: "Belagavi Pilot",
      yrsExp: "yrs experience",
    },
    bulk: {
      badge: "Wholesale & Event Sourcing",
      title: "Bulk Orders & Official Quotations",
      subtitle: "Request quantities of 10+ directly from artisans. Prices and delivery dates are quoted by the artisan — never artificially guaranteed upfront.",
      successTitle: "Quotation Request Submitted",
      successDesc: "The artisan will review inventory and send an official quotation with unit price, delivery charges, and production time.",
      viewRequests: "View My Bulk Requests",
      newRequest: "New Request",
      formTitle: "Request a Quotation",
      productLabel: "Select Product",
      nameLabel: "Full Name",
      phoneLabel: "Mobile Number",
      quantityLabel: "Quantity (min 10)",
      unitLabel: "Unit",
      locationLabel: "Delivery Location / City",
      targetDateLabel: "Target Delivery Date",
      reqLabel: "Custom Requirements",
      submitBtn: "Submit Bulk Request",
      submitting: "Submitting...",
      units: { pieces: "pieces", sets: "sets", meters: "meters" },
    },
    login: {
      title: "Welcome Back",
      subtitle: "Sign in with your registered email or Indian mobile number.",
      identifierLabel: "Email or Mobile Number",
      identifierPlaceholder: "name@example.com or 9845011223",
      passwordLabel: "Password",
      passwordPlaceholder: "Enter your password",
      rememberMe: "Remember me",
      forgotPassword: "Forgot password?",
      submitBtn: "Log In",
      submitting: "Signing in...",
      noAccount: "New to Kalaasetu?",
      createAccount: "Create account",
      missingFields: "Please enter your email/mobile number and password.",
    },
    signup: {
      title: "Create Your Account",
      subtitle: "Admin & coordinator accounts are provisioned securely by authorized administrators only.",
      customerRole: "Customer",
      artisanRole: "Artisan",
      fullNameLabel: "Full Name (Kannada, English, Hindi, Marathi supported)",
      emailLabel: "Email Address",
      phoneLabel: "Indian Mobile (+91)",
      langLabel: "Preferred Language",
      passwordLabel: "Password (min 8 chars)",
      confirmPasswordLabel: "Confirm Password",
      submitBtn: "Create Account",
      submitting: "Creating account...",
      haveAccount: "Already have an account?",
      loginLink: "Log in",
    },
    artisanRegister: {
      badge: "Easy Mode Enabled Automatically",
      title: "Artisan Registration",
      voiceHint: "Want voice-guided setup without typing? You can also use Voice Onboarding (/onboarding).",
      fullName: "Full Name *",
      shopName: "Shop / Studio Name",
      village: "Village / Town *",
      district: "District *",
      craftSpecialty: "Craft Specialty",
      experienceYears: "Years of Experience",
      phone: "Indian Mobile (+91) *",
      email: "Email Address *",
      preferredLang: "Preferred Language",
      password: "Password (min 8 chars) *",
      note: "New artisan profiles start as Pending Verification until reviewed by an authorized administrator.",
      submitBtn: "Create Artisan Account",
      submitting: "Registering...",
    },
    orderStatus: {
      placed: "Order placed",
      confirmed: "Confirmed",
      shipped: "Shipped",
      out_for_delivery: "Out for delivery",
      delivered: "Delivered",
      cancelled: "Cancelled",
    },
    dashboard: {
      customerBadge: "Customer Dashboard",
      artisanBadge: "Artisan Studio Dashboard",
      myOrders: "My Orders",
      incomingOrders: "Incoming Orders",
      myProducts: "My Products",
      bulkOrders: "Bulk Orders",
      enquiries: "Enquiries",
      browseMarket: "Browse Marketplace",
      createArtisanProfile: "Create an artisan profile",
      updateStatus: "Update status",
    },
  },
  "kn-IN": {
    about: {
      badge: "ಕಲಾಸೇತು ಬಗ್ಗೆ",
      title: "ಪ್ರತಿ ಹಳ್ಳಿಯಿಂದ ಪ್ರತಿ ಮನೆಗೆ.",
      desc: "ಕಲಾಸೇತು — ಗ್ರಾಮೀಣ ನೇಕಾರರು, ಕುಂಬಾರರು, ಬಿದಿರಿನ ಕಲಾವಿದರು ಮತ್ತು ಕಸೂತಿ ಕಲಾವಿದರಿಗೆ ತಮ್ಮದೇ ಭಾಷೆ ಮತ್ತು ಧ್ವನಿಯಲ್ಲಿ ನೇರವಾಗಿ ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಮಾರಾಟ ಮಾಡಲು ನೆರವಾಗುವ AI ಮಾರುಕಟ್ಟೆಯಾಗಿದೆ.",
      cards: [
        { title: "ಧ್ವನಿ-ಮೊದಲ ಪ್ರವೇಶ", desc: "ಟೈಪ್ ಮಾಡುವ ತೊಂದರೆಯಿಲ್ಲದೆ ಕನ್ನಡ, ಹಿಂದಿ, ಮರಾಠಿ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಬಳಸಬಹುದು." },
        { title: "ನ್ಯಾಯಯುತ, ಪಾರದರ್ಶಕ ಬೆಲೆ", desc: "ಸಾಮಗ್ರಿ, ಶ್ರಮ ಗಂಟೆಗಳು ಮತ್ತು ಲಾಭವನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ತೋರಿಸಲಾಗುತ್ತದೆ." },
        { title: "ನಿಜವಾದ ಮಾರುಕಟ್ಟೆ ಸಂಪರ್ಕ", desc: "ನೇರ ಆರ್ಡರ್, ಬಲ್ಕ್ ಕೋಟೇಷನ್, COD ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತು ಕಲಾವಿದರ ಡಿಜಿಟಲ್ ಪ್ರೊಫೈಲ್." },
      ],
      exploreBtn: "ಮಾರುಕಟ್ಟೆ ನೋಡಿ",
      becomeBtn: "ಕಲಾವಿದರಾಗಿ ಸೇರಿ",
    },
    artisans: {
      title: "ಪ್ರಾದೇಶಿಕ ಕಲಾವಿದರ ಪಟ್ಟಿ",
      subtitle: "ಬೆಳಗಾವಿ ಮತ್ತು ಸುತ್ತಮುತ್ತಲಿನ ಗ್ರಾಮಗಳ ಸಾಂಪ್ರದಾಯಿಕ ಕಲಾವಿದರನ್ನು ಅನ್ವೇಷಿಸಿ. ನಿಖರ ಮನೆ ವಿಳಾಸಗಳನ್ನು ಗೌಪ್ಯವಾಗಿ ಇಡಲಾಗುತ್ತದೆ.",
      searchPlaceholder: "ಊರು, ಜಿಲ್ಲೆ ಅಥವಾ ಕಲೆಯಿಂದ ಹುಡುಕಿ...",
      searchAria: "ಕಲಾವಿದರನ್ನು ಹುಡುಕಿ",
      empty: "ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಕಲಾವಿದರು ಸಿಗಲಿಲ್ಲ.",
      pilotBadge: "ಬೆಳಗಾವಿ ಪೈಲಟ್",
      yrsExp: "ವರ್ಷಗಳ ಅನುಭವ",
    },
    bulk: {
      badge: "ಸಗಟು ಮತ್ತು ಕಾರ್ಯಕ್ರಮ ಖರೀದಿ",
      title: "ಬಲ್ಕ್ ಆರ್ಡರ್ & ಅಧಿಕೃತ ಕೋಟೇಷನ್‌ಗಳು",
      subtitle: "ಕಲಾವಿದರಿಂದ ನೇರವಾಗಿ 10+ ಪ್ರಮಾಣದಲ್ಲಿ ಕೋಟೇಷನ್ ಕೇಳಿ. ಅಂತಿಮ ಬೆಲೆ ಮತ್ತು ದಿನಾಂಕವನ್ನು ಕಲಾವಿದರೇ ದೃಢಪಡಿಸುತ್ತಾರೆ.",
      successTitle: "ಕೋಟೇಷನ್ ವಿನಂತಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ",
      successDesc: "ಕಲಾವಿದರು ಸ್ಟಾಕ್ ಪರಿಶೀಲಿಸಿ ಬೆಲೆ, ಸಾಗಾಟ ವೆಚ್ಚ ಮತ್ತು ಸಮಯದೊಂದಿಗೆ ಅಧಿಕೃತ ಕೋಟೇಷನ್ ಕಳುಹಿಸುತ್ತಾರೆ.",
      viewRequests: "ನನ್ನ ಬಲ್ಕ್ ವಿನಂತಿಗಳನ್ನು ನೋಡಿ",
      newRequest: "ಹೊಸ ವಿನಂತಿ",
      formTitle: "ಕೋಟೇಷನ್ ವಿನಂತಿಸಿ",
      productLabel: "ಉತ್ಪನ್ನ ಆಯ್ಕೆಮಾಡಿ",
      nameLabel: "ಪೂರ್ಣ ಹೆಸರು",
      phoneLabel: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
      quantityLabel: "ಪ್ರಮಾಣ (ಕನಿಷ್ಠ 10)",
      unitLabel: "ಘಟಕ",
      locationLabel: "ತಲುಪಿಸಬೇಕಾದ ನಗರ / ಸ್ಥಳ",
      targetDateLabel: "ಅಪೇಕ್ಷಿತ ದಿನಾಂಕ",
      reqLabel: "ಹೆಚ್ಚುವರಿ ಅವಶ್ಯಕತೆಗಳು",
      submitBtn: "ಬಲ್ಕ್ ವಿನಂತಿ ಕಳುಹಿಸಿ",
      submitting: "ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ...",
      units: { pieces: "ನಗಗಳು", sets: "ಸೆಟ್‌ಗಳು", meters: "ಮೀಟರ್‌ಗಳು" },
    },
    login: {
      title: "ಮತ್ತೆ ಸ್ವಾಗತ",
      subtitle: "ನಿಮ್ಮ ನೋಂದಾಯಿತ ಇಮೇಲ್ ಅಥವಾ ಭಾರತೀಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯೊಂದಿಗೆ ಲಾಗಿನ್ ಮಾಡಿ.",
      identifierLabel: "ಇಮೇಲ್ ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ",
      identifierPlaceholder: "name@example.com ಅಥವಾ 9845011223",
      passwordLabel: "ಪಾಸ್‌ವರ್ಡ್",
      passwordPlaceholder: "ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ",
      rememberMe: "ನನ್ನನ್ನು ನೆನಪಿಡಿ",
      forgotPassword: "ಪಾಸ್‌ವರ್ಡ್ ಮರೆತಿರಾ?",
      submitBtn: "ಲಾಗಿನ್ ಮಾಡಿ",
      submitting: "ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ...",
      noAccount: "ಕಲಾಸೇತುವಿಗೆ ಹೊಸಬರಾ?",
      createAccount: "ಖಾತೆ ತೆರೆಯಿರಿ",
      missingFields: "ದಯವಿಟ್ಟು ಇಮೇಲ್/ಮೊಬೈಲ್ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ.",
    },
    signup: {
      title: "ನಿಮ್ಮ ಖಾತೆ ತೆರೆಯಿರಿ",
      subtitle: "ಅಡ್ಮಿನ್ ಮತ್ತು ಸಂಯೋಜಕರ ಖಾತೆಗಳನ್ನು ಅಧಿಕೃತ ಅಡ್ಮಿನ್ ಮಾತ್ರ ರಚಿಸುತ್ತಾರೆ.",
      customerRole: "ಖರೀದಿದಾರ",
      artisanRole: "ಕಲಾವಿದ",
      fullNameLabel: "ಪೂರ್ಣ ಹೆಸರು (ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ, ಮರಾಠಿ)",
      emailLabel: "ಇಮೇಲ್ ವಿಳಾಸ",
      phoneLabel: "ಭಾರತೀಯ ಮೊಬೈಲ್ (+91)",
      langLabel: "ಆದ್ಯತೆಯ ಭಾಷೆ",
      passwordLabel: "ಪಾಸ್‌ವರ್ಡ್ (ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳು)",
      confirmPasswordLabel: "ಪಾಸ್‌ವರ್ಡ್ ದೃಢಪಡಿಸಿ",
      submitBtn: "ಖಾತೆ ರಚಿಸಿ",
      submitting: "ರಚಿಸಲಾಗುತ್ತಿದೆ...",
      haveAccount: "ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?",
      loginLink: "ಲಾಗಿನ್ ಮಾಡಿ",
    },
    artisanRegister: {
      badge: "ಸುಲಭ ಮೋಡ್ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಚಾಲನೆಯಲ್ಲಿದೆ",
      title: "ಕಲಾವಿದ ನೋಂದಣಿ",
      voiceHint: "ಟೈಪ್ ಮಾಡದೆ ಧ್ವನಿಯ ಮೂಲಕ ನೋಂದಣಿ ಮಾಡಬೇಕೆ? ಧ್ವನಿ ನೋಂದಣಿ (/onboarding) ಬಳಸಿ.",
      fullName: "ಪೂರ್ಣ ಹೆಸರು *",
      shopName: "ಅಂಗಡಿ / ಸ್ಟುಡಿಯೋ ಹೆಸರು",
      village: "ಗ್ರಾಮ / ಊರು *",
      district: "ಜಿಲ್ಲೆ *",
      craftSpecialty: "ಕರಕುಶಲ ವಿಧ",
      experienceYears: "ಅನುಭವದ ವರ್ಷಗಳು",
      phone: "ಮೊಬೈಲ್ ಸಂಖ್ಯೆ (+91) *",
      email: "ಇಮೇಲ್ ವಿಳಾಸ *",
      preferredLang: "ಆದ್ಯತೆಯ ಭಾಷೆ",
      password: "ಪಾಸ್‌ವರ್ಡ್ (ಕನಿಷ್ಠ 8 ಅಕ್ಷರ) *",
      note: "ಹೊಸ ಕಲಾವಿದ ಪ್ರೊಫೈಲ್‌ಗಳು ಅಡ್ಮಿನ್ ಪರಿಶೀಲನೆಯ ನಂತರ ಪರಿಶೀಲಿತ ಸ್ಥಿತಿಯನ್ನು ಪಡೆಯುತ್ತವೆ.",
      submitBtn: "ಕಲಾವಿದ ಖಾತೆ ರಚಿಸಿ",
      submitting: "ನೋಂದಣಿ ಆಗುತ್ತಿದೆ...",
    },
    orderStatus: {
      placed: "ಆರ್ಡರ್ ಮಾಡಲಾಗಿದೆ",
      confirmed: "ದೃಢಪಡಿಸಲಾಗಿದೆ",
      shipped: "ಕಳುಹಿಸಲಾಗಿದೆ",
      out_for_delivery: "ತಲುಪಿಸಲು ಹೊರಟಿದೆ",
      delivered: "ತಲುಪಿಸಲಾಗಿದೆ",
      cancelled: "ರದ್ದಾಗಿದೆ",
    },
    dashboard: {
      customerBadge: "ಖರೀದಿದಾರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      artisanBadge: "ಕಲಾವಿದ ಸ್ಟುಡಿಯೋ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      myOrders: "ನನ್ನ ಆರ್ಡರ್‌ಗಳು",
      incomingOrders: "ಬಂದ ಆರ್ಡರ್‌ಗಳು",
      myProducts: "ನನ್ನ ಉತ್ಪನ್ನಗಳು",
      bulkOrders: "ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳು",
      enquiries: "ವಿಚಾರಣೆಗಳು",
      browseMarket: "ಮಾರುಕಟ್ಟೆ ನೋಡಿ",
      createArtisanProfile: "ಕಲಾವಿದ ಪ್ರೊಫೈಲ್ ರಚಿಸಿ",
      updateStatus: "ಸ್ಥಿತಿ ಬದಲಾಯಿಸಿ",
    },
  },
  "hi-IN": {
    about: {
      badge: "कलासेतु के बारे में",
      title: "हर गाँव से हर घर तक।",
      desc: "कलासेतु ग्रामीण बुनकरों, कुम्हारों, बांस कारीगरों और कढ़ाई कलाकारों को अपनी भाषा और आवाज़ से सीधे ऑनलाइन बेचने में मदद करने वाला AI बाज़ार है।",
      cards: [
        { title: "आवाज़-प्रथम सुविधा", desc: "कन्नड़, हिंदी, मराठी या अंग्रेज़ी में बिना टाइप किए आसानी से उपयोग करें।" },
        { title: "उचित और पारदर्शी कीमत", desc: "सामग्री, मेहनत और मार्जिन ईमानदारी से दिखाया जाता है।" },
        { title: "वास्तविक बाज़ार जुड़ाव", desc: "सीधे ऑर्डर, थोक कोटेशन, COD ट्रैकिंग और शेयर करने योग्य कारीगर प्रोफ़ाइल।" },
      ],
      exploreBtn: "बाज़ार देखें",
      becomeBtn: "कारीगर बनें",
    },
    artisans: {
      title: "क्षेत्रीय कारीगर निर्देशिका",
      subtitle: "बेलगावी और आसपास के गाँवों के पारंपरिक कारीगरों को खोजें। घर का सटीक पता गोपनीय रखा जाता है।",
      searchPlaceholder: "गाँव, जिला या कला से खोजें...",
      searchAria: "कारीगर खोजें",
      empty: "आपकी खोज से कोई कारीगर नहीं मिला।",
      pilotBadge: "बेलगावी पायलट",
      yrsExp: "वर्षों का अनुभव",
    },
    bulk: {
      badge: "थोक और इवेंट खरीद",
      title: "थोक ऑर्डर और आधिकारिक कोटेशन",
      subtitle: "कारीगरों से सीधे 10+ मात्रा के लिए कोटेशन मांगें। कीमत और डिलीवरी तिथि कारीगर द्वारा दी जाती है।",
      successTitle: "कोटेशन अनुरोध भेजा गया",
      successDesc: "कारीगर स्टॉक देखकर इकाई मूल्य, डिलीवरी शुल्क और समय के साथ आधिकारिक कोटेशन भेजेंगे।",
      viewRequests: "मेरे थोक अनुरोध देखें",
      newRequest: "नया अनुरोध",
      formTitle: "कोटेशन मांगें",
      productLabel: "उत्पाद चुनें",
      nameLabel: "पूरा नाम",
      phoneLabel: "मोबाइल नंबर",
      quantityLabel: "मात्रा (न्यूनतम 10)",
      unitLabel: "इकाई",
      locationLabel: "डिलीवरी शहर / स्थान",
      targetDateLabel: "अपेक्षित डिलीवरी तिथि",
      reqLabel: "विशेष आवश्यकताएँ",
      submitBtn: "थोक अनुरोध भेजें",
      submitting: "भेजा जा रहा है...",
      units: { pieces: "पीस", sets: "सेट", meters: "मीटर" },
    },
    login: {
      title: "फिर से स्वागत है",
      subtitle: "अपने पंजीकृत ईमेल या भारतीय मोबाइल नंबर से लॉगिन करें।",
      identifierLabel: "ईमेल या मोबाइल नंबर",
      identifierPlaceholder: "name@example.com या 9845011223",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "अपना पासवर्ड दर्ज करें",
      rememberMe: "मुझे याद रखें",
      forgotPassword: "पासवर्ड भूल गए?",
      submitBtn: "लॉगिन करें",
      submitting: "लॉगिन हो रहा है...",
      noAccount: "कलासेतु पर नए हैं?",
      createAccount: "खाता बनाएं",
      missingFields: "कृपया ईमेल/मोबाइल और पासवर्ड दर्ज करें।",
    },
    signup: {
      title: "अपना खाता बनाएं",
      subtitle: "एडमिन और समन्वयक खाते केवल अधिकृत एडमिन द्वारा बनाए जाते हैं।",
      customerRole: "ग्राहक",
      artisanRole: "कारीगर",
      fullNameLabel: "पूरा नाम (कन्नड़, अंग्रेज़ी, हिंदी, मराठी)",
      emailLabel: "ईमेल पता",
      phoneLabel: "भारतीय मोबाइल (+91)",
      langLabel: "पसंदीदा भाषा",
      passwordLabel: "पासवर्ड (न्यूनतम 8 अक्षर)",
      confirmPasswordLabel: "पासवर्ड की पुष्टि करें",
      submitBtn: "खाता बनाएं",
      submitting: "खाता बन रहा है...",
      haveAccount: "पहले से खाता है?",
      loginLink: "लॉगिन करें",
    },
    artisanRegister: {
      badge: "आसान मोड स्वचालित रूप से चालू",
      title: "कारीगर पंजीकरण",
      voiceHint: "बिना टाइप किए बोलकर सेटअप करना चाहते हैं? वॉइस ऑनबोर्डिंग (/onboarding) उपयोग करें।",
      fullName: "पूरा नाम *",
      shopName: "दुकान / स्टूडियो का नाम",
      village: "गाँव / कस्बा *",
      district: "ज़िला *",
      craftSpecialty: "शिल्प विशेषता",
      experienceYears: "अनुभव के वर्ष",
      phone: "मोबाइल नंबर (+91) *",
      email: "ईमेल पता *",
      preferredLang: "पसंदीदा भाषा",
      password: "पासवर्ड (न्यूनतम 8 अक्षर) *",
      note: "नई कारीगर प्रोफ़ाइल एडमिन समीक्षा तक लंबित रहती हैं।",
      submitBtn: "कारीगर खाता बनाएं",
      submitting: "पंजीकरण हो रहा है...",
    },
    orderStatus: {
      placed: "ऑर्डर दिया गया",
      confirmed: "पुष्टि हुई",
      shipped: "भेजा गया",
      out_for_delivery: "डिलीवरी के लिए निकला",
      delivered: "डिलीवर हुआ",
      cancelled: "रद्द",
    },
    dashboard: {
      customerBadge: "ग्राहक डैशबोर्ड",
      artisanBadge: "कारीगर स्टूडियो डैशबोर्ड",
      myOrders: "मेरे ऑर्डर",
      incomingOrders: "आने वाले ऑर्डर",
      myProducts: "मेरे उत्पाद",
      bulkOrders: "थोक ऑर्डर",
      enquiries: "पूछताछ",
      browseMarket: "बाज़ार देखें",
      createArtisanProfile: "कारीगर प्रोफ़ाइल बनाएं",
      updateStatus: "स्थिति बदलें",
    },
  },
  "mr-IN": {
    about: {
      badge: "कलासेतू बद्दल",
      title: "प्रत्येक गावातून प्रत्येक घरापर्यंत.",
      desc: "कलासेतू ग्रामीण विणकर, कुंभार, बांबू कारागीर आणि भरतकाम कलाकारांना त्यांच्या स्वतःच्या भाषेत व आवाजाने ऑनलाइन विक्री करण्यास मदत करणारी AI बाजारपेठ आहे.",
      cards: [
        { title: "व्हॉइस-फर्स्ट सुविधा", desc: "कन्नड, हिंदी, मराठी किंवा इंग्रजीत टाईप न करता सहज वापर." },
        { title: "योग्य व पारदर्शक किंमत", desc: "साहित्य, श्रम आणि नफा प्रामाणिकपणे दाखवला जातो." },
        { title: "खरी बाजारपेठ जोडणी", desc: "थेट ऑर्डर, बल्क कोटेशन, COD ट्रॅकिंग आणि शेअर करण्यायोग्य प्रोफाईल." },
      ],
      exploreBtn: "बाजारपेठ पहा",
      becomeBtn: "कारागीर व्हा",
    },
    artisans: {
      title: "प्रादेशिक कारागीर निर्देशिका",
      subtitle: "बेळगाव आणि आसपासच्या गावांतील पारंपरिक कारागिरांना शोधा. घराचा अचूक पत्ता खाजगी ठेवला जातो.",
      searchPlaceholder: "गाव, जिल्हा किंवा कलेने शोधा...",
      searchAria: "कारागीर शोधा",
      empty: "तुमच्या शोधाशी जुळणारे कारागीर सापडले नाहीत.",
      pilotBadge: "बेळगाव पायलट",
      yrsExp: "वर्षांचा अनुभव",
    },
    bulk: {
      badge: "घाऊक आणि कार्यक्रम खरेदी",
      title: "बल्क ऑर्डर आणि अधिकृत कोटेशन",
      subtitle: "कारागिरांकडून थेट 10+ संख्येसाठी कोटेशन मागा. किंमत आणि तारीख कारागीर निश्चित करतात.",
      successTitle: "कोटेशन विनंती सादर झाली",
      successDesc: "कारागीर स्टॉक पाहून दर, डिलिव्हरी खर्च आणि वेळेसह अधिकृत कोटेशन पाठवतील.",
      viewRequests: "माझ्या बल्क विनंत्या पहा",
      newRequest: "नवीन विनंती",
      formTitle: "कोटेशन मागा",
      productLabel: "उत्पादन निवडा",
      nameLabel: "पूर्ण नाव",
      phoneLabel: "मोबाईल नंबर",
      quantityLabel: "संख्या (किमान 10)",
      unitLabel: "एकक",
      locationLabel: "डिलिव्हरी शहर / ठिकाण",
      targetDateLabel: "अपेक्षित डिलिव्हरी तारीख",
      reqLabel: "विशेष गरजा",
      submitBtn: "बल्क विनंती पाठवा",
      submitting: "पाठवत आहे...",
      units: { pieces: "नग", sets: "संच", meters: "मीटर" },
    },
    login: {
      title: "पुन्हा स्वागत",
      subtitle: "तुमच्या नोंदणीकृत ईमेल किंवा भारतीय मोबाईल नंबरने लॉगिन करा.",
      identifierLabel: "ईमेल किंवा मोबाईल नंबर",
      identifierPlaceholder: "name@example.com किंवा 9845011223",
      passwordLabel: "पासवर्ड",
      passwordPlaceholder: "तुमचा पासवर्ड टाका",
      rememberMe: "मला लक्षात ठेवा",
      forgotPassword: "पासवर्ड विसरलात?",
      submitBtn: "लॉगिन करा",
      submitting: "लॉगिन होत आहे...",
      noAccount: "कलासेतूवर नवीन आहात?",
      createAccount: "खाते तयार करा",
      missingFields: "कृपया ईमेल/मोबाईल आणि पासवर्ड टाका.",
    },
    signup: {
      title: "तुमचे खाते तयार करा",
      subtitle: "अॅडमिन आणि समन्वयक खाती फक्त अधिकृत अॅडमिन तयार करतात.",
      customerRole: "ग्राहक",
      artisanRole: "कारागीर",
      fullNameLabel: "पूर्ण नाव (कन्नड, इंग्रजी, हिंदी, मराठी)",
      emailLabel: "ईमेल पत्ता",
      phoneLabel: "भारतीय मोबाईल (+91)",
      langLabel: "पसंतीची भाषा",
      passwordLabel: "पासवर्ड (किमान 8 अक्षरे)",
      confirmPasswordLabel: "पासवर्डची खात्री करा",
      submitBtn: "खाते तयार करा",
      submitting: "तयार होत आहे...",
      haveAccount: "आधीच खाते आहे?",
      loginLink: "लॉगिन करा",
    },
    artisanRegister: {
      badge: "सोपे मोड आपोआप सुरू",
      title: "कारागीर नोंदणी",
      voiceHint: "टाईप न करता बोलून नोंदणी करायची आहे का? व्हॉइस ऑनबोर्डिंग (/onboarding) वापरा.",
      fullName: "पूर्ण नाव *",
      shopName: "दुकान / स्टुडिओचे नाव",
      village: "गाव / शहर *",
      district: "जिल्हा *",
      craftSpecialty: "हस्तकला प्रकार",
      experienceYears: "अनुभवाची वर्षे",
      phone: "मोबाईल नंबर (+91) *",
      email: "ईमेल पत्ता *",
      preferredLang: "पसंतीची भाषा",
      password: "पासवर्ड (किमान 8 अक्षरे) *",
      note: "नवीन कारागीर प्रोफाईल अॅडमिन पडताळणीपर्यंत प्रलंबित राहतात.",
      submitBtn: "कारागीर खाते तयार करा",
      submitting: "नोंदणी होत आहे...",
    },
    orderStatus: {
      placed: "ऑर्डर दिला",
      confirmed: "निश्चित झाला",
      shipped: "पाठवला",
      out_for_delivery: "डिलिव्हरीसाठी निघाला",
      delivered: "पोहोचला",
      cancelled: "रद्द",
    },
    dashboard: {
      customerBadge: "ग्राहक डॅशबोर्ड",
      artisanBadge: "कारागीर स्टुडिओ डॅशबोर्ड",
      myOrders: "माझे ऑर्डर",
      incomingOrders: "येणारे ऑर्डर",
      myProducts: "माझी उत्पादने",
      bulkOrders: "बल्क ऑर्डर",
      enquiries: "चौकशी",
      browseMarket: "बाजारपेठ पहा",
      createArtisanProfile: "कारागीर प्रोफाईल तयार करा",
      updateStatus: "स्थिती बदला",
    },
  },
};

export function getPagesText(lang: LanguageCode): PagesLocale {
  return PAGES_STRINGS[lang] || PAGES_STRINGS["en-IN"];
}
