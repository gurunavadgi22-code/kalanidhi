import type { LanguageCode } from "@/lib/types";

export interface PortalLocale {
  header: {
    brandSubtitle: string;
    home: string;
    marketplace: string;
    categories: string;
    artisans: string;
    bulkOrders: string;
    about: string;
    aiAssistant: string;
    easy: string;
    customerLogin: string;
    joinArtisan: string;
    dashboard: string;
    shop: string;
    login: string;
    logout: string;
    cartAria: string;
  };
  footer: {
    tagline: string;
    explore: string;
    support: string;
    legal: string;
    portals: string;
    aboutLink: string;
    marketplaceLink: string;
    meetArtisans: string;
    bulkOrdersLink: string;
    learningCenter: string;
    contact: string;
    helpCentre: string;
    shipping: string;
    returns: string;
    privacy: string;
    terms: string;
    customerDash: string;
    artisanStudio: string;
    adminConsole: string;
    coordinatorDesk: string;
    copyright: string;
  };
  home: {
    heroBadge: string;
    heroTitle: string;
    heroDesc: string;
    exploreCta: string;
    becomeArtisanCta: string;
    catEyebrow: string;
    catTitle: string;
    browseAllCrafts: string;
    prodEyebrow: string;
    prodTitle: string;
    prodSubtitle: string;
    exploreAll: string;
    available: string;
    viewProduct: string;
    addToCart: string;
    byLabel: string;
    artisanEyebrow: string;
    artisanTitle: string;
    exploreAllArtisans: string;
    yrsExp: string;
    viewStudio: string;
    bulkBadge: string;
    bulkTitle: string;
    bulkDesc: string;
    bulkSegments: string[];
    bulkBoxText: string;
    bulkCta: string;
    aiBadge: string;
    aiTitle: string;
    aiDesc: string;
    aiCta: string;
    howTitle: string;
    howSteps: Array<{ num: string; title: string; desc: string }>;
    trustItems: Array<{ title: string; desc: string }>;
    toastLoginCart: string;
    toastAddedCart: string;
    toastLoginWish: string;
    toastSavedWish: string;
    toastRemovedWish: string;
  };
  customerNav: {
    badge: string;
    subtitle: string;
    dashboard: string;
    exploreMarketplace: string;
    myCart: string;
    myOrders: string;
    trackOrders: string;
    bulkOrders: string;
    myQuotations: string;
    wishlist: string;
    messages: string;
    notificationsPayments: string;
    myProfile: string;
    settings: string;
    aiAssistant: string;
    logout: string;
  };
  artisanNav: {
    badge: string;
    subtitle: string;
    overview: string;
    myProducts: string;
    addNewProduct: string;
    inventory: string;
    incomingOrders: string;
    bulkOrderRequests: string;
    submitQuotations: string;
    customerMessages: string;
    salesAnalytics: string;
    earnings: string;
    artisanProfile: string;
    verificationStatus: string;
    settings: string;
    aiAssistant: string;
    logout: string;
  };
  customerDash: {
    titlePrefix: string;
    shopperFallback: string;
    subtitle: string;
    searchPlaceholder: string;
    searchBtn: string;
    unauthTitle: string;
    unauthHeading: string;
    unauthDesc: string;
    createAccount: string;
    activeOrders: string;
    cartItems: string;
    savedWishlist: string;
    bulkQuotes: string;
    trackNow: string;
    popularCategories: string;
    recommendedTitle: string;
    recentTitle: string;
    addedCartToast: string;
  };
  artisanDash: {
    titlePrefix: string;
    artisanFallback: string;
    subtitle: string;
    verificationBadge: string;
    quickAdd: string;
    totalProducts: string;
    activeProducts: string;
    newOrders: string;
    pendingBulk: string;
    totalSales: string;
    fulfilmentTitle: string;
    liveDbCount: string;
    noOrdersYet: string;
    stages: { placed: string; preparing: string; shipped: string; delivered: string };
  };
  categories: Record<string, string>;
}

const PORTAL_STRINGS: Record<LanguageCode, PortalLocale> = {
  "en-IN": {
    header: {
      brandSubtitle: "Where Craft Meets the World",
      home: "Home",
      marketplace: "Marketplace",
      categories: "Categories",
      artisans: "Artisans",
      bulkOrders: "Bulk Orders",
      about: "About Us",
      aiAssistant: "AI Assistant",
      easy: "Easy",
      customerLogin: "Customer Login",
      joinArtisan: "Join as Artisan",
      dashboard: "Dashboard",
      shop: "Shop",
      login: "Login",
      logout: "Logout",
      cartAria: "Shopping cart",
    },
    footer: {
      tagline:
        "Where Indian craftsmanship meets the world. Connecting rural artisans directly with conscious homes and wholesale buyers.",
      explore: "Explore",
      support: "Support",
      legal: "Legal",
      portals: "Portals & Social",
      aboutLink: "About Kalaasetu",
      marketplaceLink: "Marketplace",
      meetArtisans: "Meet Artisans",
      bulkOrdersLink: "Bulk Orders",
      learningCenter: "Learning Center",
      contact: "Contact",
      helpCentre: "Help Centre",
      shipping: "Shipping Information",
      returns: "Return Policy",
      privacy: "Privacy Policy",
      terms: "Terms and Conditions",
      customerDash: "Customer Dashboard",
      artisanStudio: "Artisan Studio",
      adminConsole: "Admin Console",
      coordinatorDesk: "Coordinator Desk",
      copyright: "Kalaasetu. Crafted for Indian village artisans.",
    },
    home: {
      heroBadge: "Kalaasetu · ನಿಮ್ಮ ಕಲೆ, ನಿಮ್ಮ ಭಾಷೆ, ನಿಮ್ಮ ಮಾರುಕಟ್ಟೆ",
      heroTitle: "Where Indian Craftsmanship Meets the World",
      heroDesc:
        "Discover authentic handmade treasures, support rural artisans and bring traditional craftsmanship into your everyday life.",
      exploreCta: "Explore Marketplace",
      becomeArtisanCta: "Become an Artisan",
      catEyebrow: "Curated Heritage",
      catTitle: "Featured Categories",
      browseAllCrafts: "Browse all crafts",
      prodEyebrow: "Live Marketplace Listings",
      prodTitle: "Featured Handmade Products",
      prodSubtitle:
        "Real products straight from village artisans — transparent pricing, zero middlemen.",
      exploreAll: "Explore all",
      available: "Available",
      viewProduct: "View Product",
      addToCart: "Add to Cart",
      byLabel: "by",
      artisanEyebrow: "Makers Behind the Craft",
      artisanTitle: "Meet Our Artisans",
      exploreAllArtisans: "Explore all artisans",
      yrsExp: "yrs experience",
      viewStudio: "View Studio",
      bulkBadge: "Bulk & B2B Sourcing",
      bulkTitle: "Direct Bulk Orders from Village Studios",
      bulkDesc:
        "Partner directly with rural craft clusters for authentic handmade inventory at honest quoted pricing with realistic production timelines.",
      bulkSegments: ["Wholesale Buyers", "Hotels & Resorts", "Retail Shops", "Corporate Gifting", "Event Organisers"],
      bulkBoxText:
        "Minimum 10 pieces per request. Receive official artisan quotations with unit pricing, delivery charges, and valid-until dates.",
      bulkCta: "Request Bulk Quote",
      aiBadge: "Kalaa AI · Voice & Text",
      aiTitle: "Your Marketplace Assistant, In Your Language",
      aiDesc:
        "Customers and artisans can ask questions in Kannada, English, Hindi, or Marathi — find real handmade products, check order status, or get step-by-step guidance to list crafts using voice.",
      aiCta: "Open Kalaa AI",
      howTitle: "How Kalaasetu Works",
      howSteps: [
        {
          num: "01",
          title: "Artisans showcase their handmade products",
          desc: "Easy Mode voice guidance turns a simple photo and spoken description into a clean bilingual listing.",
        },
        {
          num: "02",
          title: "Customers discover and order products",
          desc: "Browse genuine regional handicrafts, add to cart, place COD orders, or request wholesale bulk quotes.",
        },
        {
          num: "03",
          title: "Artisans connect directly with buyers",
          desc: "Transparent pricing, honest order tracking, and direct linkage ensure fair value reaches every village studio.",
        },
      ],
      trustItems: [
        {
          title: "Artisan Identity Verification",
          desc: "Artisans upload ID proof (reviewed privately by admin). Only approved profiles display a Verified badge.",
        },
        {
          title: "Zero Fabricated Reviews",
          desc: "Only real customer reviews and actual database orders appear across Kalaasetu.",
        },
        {
          title: "Honest Payment & Tracking",
          desc: "COD stays PENDING until physically collected, and tracking reflects real fulfilment logs.",
        },
      ],
      toastLoginCart: "Please log in as a customer to add items to your cart.",
      toastAddedCart: "Added to your shopping cart!",
      toastLoginWish: "Please log in to save favorites to your wishlist.",
      toastSavedWish: "Saved to Wishlist!",
      toastRemovedWish: "Removed from Wishlist.",
    },
    customerNav: {
      badge: "Customer Shopping",
      subtitle: "Warm handmade discovery & orders",
      dashboard: "Dashboard",
      exploreMarketplace: "Explore Marketplace",
      myCart: "My Cart",
      myOrders: "My Orders",
      trackOrders: "Track Orders",
      bulkOrders: "Bulk Orders",
      myQuotations: "My Quotations",
      wishlist: "Wishlist",
      messages: "Messages",
      notificationsPayments: "Notifications & Payments",
      myProfile: "My Profile",
      settings: "Settings",
      aiAssistant: "AI Shopping Assistant",
      logout: "Logout",
    },
    artisanNav: {
      badge: "Artisan Business Studio",
      subtitle: "Manage craft stock, orders & earnings",
      overview: "Overview",
      myProducts: "My Products",
      addNewProduct: "Add New Product",
      inventory: "Inventory",
      incomingOrders: "Incoming Orders",
      bulkOrderRequests: "Bulk Order Requests",
      submitQuotations: "Submit Quotations",
      customerMessages: "Customer Messages",
      salesAnalytics: "Sales Analytics",
      earnings: "Earnings",
      artisanProfile: "Artisan Profile",
      verificationStatus: "Verification Status",
      settings: "Settings",
      aiAssistant: "AI Business Assistant",
      logout: "Logout",
    },
    customerDash: {
      titlePrefix: "Welcome back,",
      shopperFallback: "Shopper",
      subtitle: "Discover authentic Indian village crafts picked from our live marketplace.",
      searchPlaceholder: "Search sarees, pottery, bamboo craft...",
      searchBtn: "Search",
      unauthTitle: "Customer Shopping Dashboard",
      unauthHeading: "Your Handmade Shopping Hub",
      unauthDesc: "Log in or create a free customer account to track real orders, save favorites, and request wholesale quotes.",
      createAccount: "Create Account",
      activeOrders: "Active Orders",
      cartItems: "Cart Items",
      savedWishlist: "Wishlist",
      bulkQuotes: "Bulk Quotes",
      trackNow: "Track Order",
      popularCategories: "Popular Categories",
      recommendedTitle: "Recommended Handmade Products",
      recentTitle: "Recently Added Crafts",
      addedCartToast: "Added to your cart!",
    },
    artisanDash: {
      titlePrefix: "Studio Overview ·",
      artisanFallback: "Artisan",
      subtitle: "Business dashboard for products, incoming orders, bulk quotations, and real sales.",
      verificationBadge: "Verification: Pilot Ready",
      quickAdd: "Quick Add Product",
      totalProducts: "Total Products",
      activeProducts: "Active Products",
      newOrders: "New Orders",
      pendingBulk: "Pending Bulk",
      totalSales: "Total Sales",
      fulfilmentTitle: "Order Fulfilment Breakdown",
      liveDbCount: "Live DB count:",
      noOrdersYet: "No orders yet — once buyers place orders, real fulfilment bars appear here.",
      stages: { placed: "Placed", preparing: "Preparing", shipped: "Shipped", delivered: "Delivered" },
    },
    categories: {
      "handloom-saree": "Handloom Sarees",
      terracotta: "Terracotta & Pottery",
      "bamboo-craft": "Bamboo Craft",
      embroidery: "Embroidery & Textile",
      "wooden-craft": "Wooden Crafts",
      "traditional-painting": "Traditional Paintings",
      "handmade-jewellery": "Handmade Jewellery",
      "home-decor": "Home Decor",
    },
  },
  "kn-IN": {
    header: {
      brandSubtitle: "ನಿಮ್ಮ ಕಲೆ ಜಗತ್ತಿಗೆ ತಲುಪಲಿ",
      home: "ಮುಖಪುಟ",
      marketplace: "ಮಾರುಕಟ್ಟೆ",
      categories: "ವಿಭಾಗಗಳು",
      artisans: "ಕಲಾವಿದರು",
      bulkOrders: "ಬಲ್ಕ್ ಆರ್ಡರ್",
      about: "ನಮ್ಮ ಬಗ್ಗೆ",
      aiAssistant: "AI ಸಹಾಯಕ",
      easy: "ಸುಲಭ",
      customerLogin: "ಖರೀದಿದಾರ ಲಾಗಿನ್",
      joinArtisan: "ಕಲಾವಿದರಾಗಿ ಸೇರಿ",
      dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      shop: "ಖರೀದಿ",
      login: "ಲಾಗಿನ್",
      logout: "ಲಾಗ್‌ಔಟ್",
      cartAria: "ಶಾಪಿಂಗ್ ಕಾರ್ಟ್",
    },
    footer: {
      tagline: "ಭಾರತೀಯ ಕರಕುಶಲ ಕಲೆಯನ್ನು ಜಗತ್ತಿಗೆ ತಲುಪಿಸುತ್ತಿದ್ದೇವೆ. ಗ್ರಾಮೀಣ ಕಲಾವಿದರನ್ನು ನೇರವಾಗಿ ಖರೀದಿದಾರರೊಂದಿಗೆ ಜೋಡಿಸುತ್ತೇವೆ.",
      explore: "ಅನ್ವೇಷಿಸಿ",
      support: "ಸಹಾಯ",
      legal: "ಕಾನೂನು",
      portals: "ಪೋರ್ಟಲ್ ಮತ್ತು ಸಾಮಾಜಿಕ",
      aboutLink: "ಕಲಾಸೇತು ಬಗ್ಗೆ",
      marketplaceLink: "ಮಾರುಕಟ್ಟೆ",
      meetArtisans: "ಕಲಾವಿದರನ್ನು ಭೇಟಿ ಮಾಡಿ",
      bulkOrdersLink: "ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳು",
      learningCenter: "ಕಲಿಕಾ ಕೇಂದ್ರ",
      contact: "ಸಂಪರ್ಕಿಸಿ",
      helpCentre: "ಸಹಾಯ ಕೇಂದ್ರ",
      shipping: "ಸಾಗಾಟ ಮಾಹಿತಿ",
      returns: "ಹಿಂತಿರುಗಿಸುವ ನೀತಿ",
      privacy: "ಗೌಪ್ಯತಾ ನೀತಿ",
      terms: "ನಿಯಮಗಳು ಮತ್ತು ಷರತ್ತುಗಳು",
      customerDash: "ಖರೀದಿದಾರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      artisanStudio: "ಕಲಾವಿದ ಸ್ಟುಡಿಯೋ",
      adminConsole: "ಅಡ್ಮಿನ್ ಕನ್ಸೋಲ್",
      coordinatorDesk: "ಸಂಯೋಜಕರ ಡೆಸ್ಕ್",
      copyright: "ಕಲಾಸೇತು. ಭಾರತೀಯ ಗ್ರಾಮೀಣ ಕಲಾವಿದರಿಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ.",
    },
    home: {
      heroBadge: "ಕಲಾಸೇತು · ನಿಮ್ಮ ಕಲೆ, ನಿಮ್ಮ ಭಾಷೆ, ನಿಮ್ಮ ಮಾರುಕಟ್ಟೆ",
      heroTitle: "ಭಾರತೀಯ ಕರಕುಶಲ ಕಲೆ ಜಗತ್ತನ್ನು ಭೇಟಿ ಮಾಡುವ ತಾಣ",
      heroDesc: "ಅಸಲಿ ಕೈಯಿಂದ ಮಾಡಿದ ಕಲಾಕೃತಿಗಳನ್ನು ಅನ್ವೇಷಿಸಿ, ಗ್ರಾಮೀಣ ಕಲಾವಿದರನ್ನು ಬೆಂಬಲಿಸಿ ಮತ್ತು ಸಾಂಪ್ರದಾಯಿಕ ಕಲೆಯನ್ನು ನಿಮ್ಮ ಮನೆಗೆ ತನ್ನಿ.",
      exploreCta: "ಮಾರುಕಟ್ಟೆ ನೋಡಿ",
      becomeArtisanCta: "ಕಲಾವಿದರಾಗಿ ಸೇರಿ",
      catEyebrow: "ಆಯ್ಕೆ ಮಾಡಿದ ಪರಂಪರೆ",
      catTitle: "ಪ್ರಮುಖ ವಿಭಾಗಗಳು",
      browseAllCrafts: "ಎಲ್ಲಾ ಕಲೆಗಳನ್ನು ನೋಡಿ",
      prodEyebrow: "ಲೈವ್ ಮಾರುಕಟ್ಟೆ ಉತ್ಪನ್ನಗಳು",
      prodTitle: "ವಿಶೇಷ ಕೈಯಿಂದ ಮಾಡಿದ ಉತ್ಪನ್ನಗಳು",
      prodSubtitle: "ಪರಿಶೀಲಿತ ಗ್ರಾಮೀಣ ಕಲಾವಿದರಿಂದ ನೇರವಾಗಿ — ಪಾರದರ್ಶಕ ಬೆಲೆ, ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲ.",
      exploreAll: "ಎಲ್ಲಾ ನೋಡಿ",
      available: "ಲಭ್ಯವಿದೆ",
      viewProduct: "ವಿವರ ನೋಡಿ",
      addToCart: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ",
      byLabel: "ಕಲಾವಿದರು:",
      artisanEyebrow: "ಕಲೆಯ ಹಿಂದಿನ ಕೈಗಳು",
      artisanTitle: "ನಮ್ಮ ಕಲಾವಿದರನ್ನು ಭೇಟಿ ಮಾಡಿ",
      exploreAllArtisans: "ಎಲ್ಲಾ ಕಲಾವಿದರನ್ನು ನೋಡಿ",
      yrsExp: "ವರ್ಷಗಳ ಅನುಭವ",
      viewStudio: "ಸ್ಟುಡಿಯೋ ನೋಡಿ",
      bulkBadge: "ಬಲ್ಕ್ ಮತ್ತು ಸಗಟು ಖರೀದಿ",
      bulkTitle: "ಗ್ರಾಮೀಣ ಸ್ಟುಡಿಯೋಗಳಿಂದ ನೇರ ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳು",
      bulkDesc: "ಹೋಟೆಲ್‌ಗಳು, ಅಂಗಡಿಗಳು ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳಿಗಾಗಿ ನೇರವಾಗಿ ಕಲಾವಿದರಿಂದ ನ್ಯಾಯ ಬೆಲೆಯಲ್ಲಿ ಸಗಟು ಖರೀದಿ ಮಾಡಿ.",
      bulkSegments: ["ಸಗಟು ಖರೀದಿದಾರರು", "ಹೋಟೆಲ್ & ರೆಸಾರ್ಟ್", "ಚಿಲ್ಲರೆ ಅಂಗಡಿಗಳು", "ಕಾರ್ಪೊರೇಟ್ ಗಿಫ್ಟ್", "ಕಾರ್ಯಕ್ರಮ ಆಯೋಜಕರು"],
      bulkBoxText: "ಕನಿಷ್ಠ 10 ನಗಗಳ ವಿನಂತಿ. ಕಲಾವಿದರಿಂದ ನೇರ ದರ ಮತ್ತು ಸಾಗಾಟ ವಿವರಗಳೊಂದಿಗೆ ಅಧಿಕೃತ ಕೋಟೇಷನ್ ಪಡೆಯಿರಿ.",
      bulkCta: "ಬಲ್ಕ್ ಕೋಟೇಷನ್ ಕೇಳಿ",
      aiBadge: "ಕಲಾ AI · ಧ್ವನಿ ಮತ್ತು ಪಠ್ಯ",
      aiTitle: "ನಿಮ್ಮ ಭಾಷೆಯಲ್ಲಿಯೇ ಮಾರುಕಟ್ಟೆ ಸಹಾಯಕ",
      aiDesc: "ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್, ಹಿಂದಿ ಅಥವಾ ಮರಾಠಿಯಲ್ಲಿ ಪ್ರಶ್ನೆ ಕೇಳಿ — ಉತ್ಪನ್ನ ಹುಡುಕಿ, ಆರ್ಡರ್ ಸ್ಥಿತಿ ತಿಳಿಯಿರಿ ಅಥವಾ ಧ್ವನಿಯಿಂದ ಮಾರಾಟ ಮಾಡಿ.",
      aiCta: "ಕಲಾ AI ತೆರೆಯಿರಿ",
      howTitle: "ಕಲಾಸೇತು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ",
      howSteps: [
        { num: "01", title: "ಕಲಾವಿದರು ತಮ್ಮ ಉತ್ಪನ್ನಗಳನ್ನು ಪ್ರದರ್ಶಿಸುತ್ತಾರೆ", desc: "ಸುಲಭ ಮೋಡ್ ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನದಿಂದ ಫೋಟೋ ಮತ್ತು ಮಾತಿನ ಮೂಲಕ ಪಟ್ಟಿ ಸಿದ್ಧವಾಗುತ್ತದೆ." },
        { num: "02", title: "ಗ್ರಾಹಕರು ಹುಡುಕಿ ಆರ್ಡರ್ ಮಾಡುತ್ತಾರೆ", desc: "ಅಸಲಿ ಕರಕುಶಲಗಳನ್ನು ನೋಡಿ, ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ, COD ಅಥವಾ ಬಲ್ಕ್ ಆರ್ಡರ್ ಮಾಡಿ." },
        { num: "03", title: "ಕಲಾವಿದರು ನೇರವಾಗಿ ಖರೀದಿದಾರರಿಗೆ ಸೇರುತ್ತಾರೆ", desc: "ಪಾರದರ್ಶಕ ಬೆಲೆ ಮತ್ತು ನೇರ ಸಂಪರ್ಕದಿಂದ ನ್ಯಾಯಯುತ ಮೌಲ್ಯ ಕಲಾವಿದರಿಗೆ ತಲುಪುತ್ತದೆ." },
      ],
      trustItems: [
        { title: "ಪರಿಶೀಲಿತ ಕಲಾವಿದ ಪ್ರಕ್ರಿಯೆ", desc: "ಅಡ್ಮಿನ್ ಪರಿಶೀಲನೆಯ ನಂತರವೇ ಪರಿಶೀಲಿತ ಬ್ಯಾಡ್ಜ್ ತೋರಿಸಲಾಗುತ್ತದೆ." },
        { title: "ನಕಲಿ ವಿಮರ್ಶೆಗಳಿಲ್ಲ", desc: "ನಿಜವಾದ ಗ್ರಾಹಕರ ವಿಮರ್ಶೆ ಮತ್ತು ಆರ್ಡರ್‌ಗಳು ಮಾತ್ರ ಕಾಣಿಸುತ್ತವೆ." },
        { title: "ಪ್ರಾಮಾಣಿಕ ಪಾವತಿ ಮತ್ತು ಟ್ರ್ಯಾಕಿಂಗ್", desc: "ಹಣ ಪಡೆಯುವವರೆಗೆ COD PENDING ಇರುತ್ತದೆ." },
      ],
      toastLoginCart: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲು ದಯವಿಟ್ಟು ಖರೀದಿದಾರರಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ.",
      toastAddedCart: "ಶಾಪಿಂಗ್ ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ!",
      toastLoginWish: "ವಿಶ್‌ಲಿಸ್ಟ್‌ನಲ್ಲಿ ಉಳಿಸಲು ದಯವಿಟ್ಟು ಲಾಗಿನ್ ಮಾಡಿ.",
      toastSavedWish: "ವಿಶ್‌ಲಿಸ್ಟ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ!",
      toastRemovedWish: "ವಿಶ್‌ಲಿಸ್ಟ್‌ನಿಂದ ತೆಗೆದುಹಾಕಲಾಗಿದೆ.",
    },
    customerNav: {
      badge: "ಗ್ರಾಹಕ ಶಾಪಿಂಗ್",
      subtitle: "ಅಸಲಿ ಕರಕುಶಲ ಅನ್ವೇಷಣೆ & ಆರ್ಡರ್‌ಗಳು",
      dashboard: "ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      exploreMarketplace: "ಮಾರುಕಟ್ಟೆ ನೋಡಿ",
      myCart: "ನನ್ನ ಕಾರ್ಟ್",
      myOrders: "ನನ್ನ ಆರ್ಡರ್‌ಗಳು",
      trackOrders: "ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್",
      bulkOrders: "ಬಲ್ಕ್ ಆರ್ಡರ್‌ಗಳು",
      myQuotations: "ನನ್ನ ಕೋಟೇಷನ್‌ಗಳು",
      wishlist: "ವಿಶ್‌ಲಿಸ್ಟ್",
      messages: "ಸಂದೇಶಗಳು",
      notificationsPayments: "ಸೂಚನೆಗಳು & ಪಾವತಿ",
      myProfile: "ನನ್ನ ಪ್ರೊಫೈಲ್",
      settings: "ಸೆಟ್ಟಿಂಗ್ಸ್",
      aiAssistant: "AI ಶಾಪಿಂಗ್ ಸಹಾಯಕ",
      logout: "ಲಾಗ್‌ಔಟ್",
    },
    artisanNav: {
      badge: "ಕಲಾವಿದ ವ್ಯಾಪಾರ ಸ್ಟುಡಿಯೋ",
      subtitle: "ಉತ್ಪನ್ನ, ಆರ್ಡರ್ & ಆದಾಯ ನಿರ್ವಹಿಸಿ",
      overview: "ಅವಲೋಕನ",
      myProducts: "ನನ್ನ ಉತ್ಪನ್ನಗಳು",
      addNewProduct: "ಹೊಸ ಉತ್ಪನ್ನ ಸೇರಿಸಿ",
      inventory: "ಸ್ಟಾಕ್ ವಿವರ",
      incomingOrders: "ಬಂದ ಆರ್ಡರ್‌ಗಳು",
      bulkOrderRequests: "ಬಲ್ಕ್ ಆರ್ಡರ್ ವಿನಂತಿಗಳು",
      submitQuotations: "ಕೋಟೇಷನ್ ಕಳುಹಿಸಿ",
      customerMessages: "ಗ್ರಾಹಕರ ಸಂದೇಶಗಳು",
      salesAnalytics: "ಮಾರಾಟ ವಿಶ್ಲೇಷಣೆ",
      earnings: "ಗಳಿಕೆಗಳು",
      artisanProfile: "ಕಲಾವಿದ ಪ್ರೊಫೈಲ್",
      verificationStatus: "ಪರಿಶೀಲನಾ ಸ್ಥಿತಿ",
      settings: "ಸೆಟ್ಟಿಂಗ್ಸ್",
      aiAssistant: "AI ವ್ಯಾಪಾರ ಸಹಾಯಕ",
      logout: "ಲಾಗ್‌ಔಟ್",
    },
    customerDash: {
      titlePrefix: "ಮತ್ತೆ ಸ್ವಾಗತ,",
      shopperFallback: "ಗ್ರಾಹಕರೇ",
      subtitle: "ನಮ್ಮ ಲೈವ್ ಮಾರುಕಟ್ಟೆಯಿಂದ ಅಸಲಿ ಭಾರತೀಯ ಕರಕುಶಲಗಳನ್ನು ಅನ್ವೇಷಿಸಿ.",
      searchPlaceholder: "ಸೀರೆ, ಮಣ್ಣಿನ ಮಡಿಕೆ, ಬಿದಿರು ಹುಡುಕಿ...",
      searchBtn: "ಹುಡುಕಿ",
      unauthTitle: "ಗ್ರಾಹಕ ಶಾಪಿಂಗ್ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್",
      unauthHeading: "ನಿಮ್ಮ ಕರಕುಶಲ ಶಾಪಿಂಗ್ ಕೇಂದ್ರ",
      unauthDesc: "ಆರ್ಡರ್ ಟ್ರ್ಯಾಕ್ ಮಾಡಲು, ವಿಶ್‌ಲಿಸ್ಟ್ ಉಳಿಸಲು ಮತ್ತು ಬಲ್ಕ್ ಕೋಟೇಷನ್ ಕೇಳಲು ಲಾಗಿನ್ ಮಾಡಿ.",
      createAccount: "ಖಾತೆ ತೆರೆಯಿರಿ",
      activeOrders: "ಸಕ್ರಿಯ ಆರ್ಡರ್‌ಗಳು",
      cartItems: "ಕಾರ್ಟ್ ವಸ್ತುಗಳು",
      savedWishlist: "ವಿಶ್‌ಲಿಸ್ಟ್",
      bulkQuotes: "ಬಲ್ಕ್ ಕೋಟೇಷನ್",
      trackNow: "ಟ್ರ್ಯಾಕ್ ಮಾಡಿ",
      popularCategories: "ಜನಪ್ರಿಯ ವಿಭಾಗಗಳು",
      recommendedTitle: "ಶಿಫಾರಸು ಮಾಡಿದ ಉತ್ಪನ್ನಗಳು",
      recentTitle: "ಇತ್ತೀಚೆಗೆ ಸೇರಿಸಿದ ಕರಕುಶಲಗಳು",
      addedCartToast: "ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ!",
    },
    artisanDash: {
      titlePrefix: "ಸ್ಟುಡಿಯೋ ಅವಲೋಕನ ·",
      artisanFallback: "ಕಲಾವಿದರು",
      subtitle: "ಉತ್ಪನ್ನಗಳು, ಆರ್ಡರ್‌ಗಳು, ಬಲ್ಕ್ ಕೋಟೇಷನ್ ಮತ್ತು ನಿಜವಾದ ಮಾರಾಟದ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್.",
      verificationBadge: "ಪರಿಶೀಲನೆ: ಪೈಲಟ್ ಸಿದ್ಧ",
      quickAdd: "ಹೊಸ ಉತ್ಪನ್ನ ಸೇರಿಸಿ",
      totalProducts: "ಒಟ್ಟು ಉತ್ಪನ್ನಗಳು",
      activeProducts: "ಸಕ್ರಿಯ ಉತ್ಪನ್ನಗಳು",
      newOrders: "ಹೊಸ ಆರ್ಡರ್‌ಗಳು",
      pendingBulk: "ಬಾಕಿ ಬಲ್ಕ್",
      totalSales: "ಒಟ್ಟು ಮಾರಾಟ",
      fulfilmentTitle: "ಆರ್ಡರ್ ಪೂರೈಕೆ ವಿವರ",
      liveDbCount: "ಲೈವ್ DB ಸಂಖ್ಯೆ:",
      noOrdersYet: "ಇನ್ನೂ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ — ಖರೀದಿದಾರರು ಆರ್ಡರ್ ಮಾಡಿದಾಗ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.",
      stages: { placed: "ನೀಡಲಾಗಿದೆ", preparing: "ಸಿದ್ಧವಾಗುತ್ತಿದೆ", shipped: "ರವಾನಿಸಲಾಗಿದೆ", delivered: "ತಲುಪಿದೆ" },
    },
    categories: {
      "handloom-saree": "ಕೈಮಗ್ಗ ಸೀರೆಗಳು",
      terracotta: "ಮಣ್ಣಿನ ಪಾತ್ರೆಗಳು",
      "bamboo-craft": "ಬಿದಿರಿನ ಕರಕುಶಲ",
      embroidery: "ಕಸೂತಿ ಕಲೆ",
      "wooden-craft": "ಮರದ ಕಲಾಕೃತಿಗಳು",
      "traditional-painting": "ಸಾಂಪ್ರದಾಯಿಕ ಚಿತ್ರಕಲೆ",
      "handmade-jewellery": "ಕೈಯಿಂದ ಮಾಡಿದ ಆಭರಣಗಳು",
      "home-decor": "ಮನೆಯ ಅಲಂಕಾರ",
    },
  },
  "hi-IN": {
    header: {
      brandSubtitle: "आपकी कला, दुनिया का बाज़ार",
      home: "होम",
      marketplace: "बाज़ार",
      categories: "श्रेणियाँ",
      artisans: "कारीगर",
      bulkOrders: "थोक ऑर्डर",
      about: "हमारे बारे में",
      aiAssistant: "AI सहायक",
      easy: "आसान",
      customerLogin: "ग्राहक लॉगिन",
      joinArtisan: "कारीगर बनें",
      dashboard: "डैशबोर्ड",
      shop: "खरीदें",
      login: "लॉगिन",
      logout: "लॉगआउट",
      cartAria: "शॉपिंग कार्ट",
    },
    footer: {
      tagline: "भारतीय हस्तशिल्प को दुनिया से जोड़ते हुए। ग्रामीण कारीगरों को सीधे ग्राहकों और थोक खरीदारों से मिलाते हैं।",
      explore: "खोजें",
      support: "सहायता",
      legal: "कानूनी",
      portals: "पोर्टल और सोशल",
      aboutLink: "कलासेतु के बारे में",
      marketplaceLink: "बाज़ार",
      meetArtisans: "कारीगरों से मिलें",
      bulkOrdersLink: "थोक ऑर्डर",
      learningCenter: "शिक्षण केंद्र",
      contact: "संपर्क",
      helpCentre: "सहायता केंद्र",
      shipping: "शिपिंग जानकारी",
      returns: "रिटर्न नीति",
      privacy: "गोपनीयता नीति",
      terms: "नियम और शर्तें",
      customerDash: "ग्राहक डैशबोर्ड",
      artisanStudio: "कारीगर स्टूडियो",
      adminConsole: "एडमिन कंसोल",
      coordinatorDesk: "समन्वयक डेस्क",
      copyright: "कलासेतु। भारतीय ग्रामीण कारीगरों के लिए निर्मित।",
    },
    home: {
      heroBadge: "कलासेतु · आपकी कला, आपकी भाषा, आपका बाज़ार",
      heroTitle: "जहाँ भारतीय शिल्प दुनिया से मिलता है",
      heroDesc: "असली हस्तनिर्मित उत्पाद खोजें, ग्रामीण कारीगरों का समर्थन करें और पारंपरिक कला को अपने जीवन का हिस्सा बनाएं।",
      exploreCta: "बाज़ार देखें",
      becomeArtisanCta: "कारीगर बनें",
      catEyebrow: "चयनित विरासत",
      catTitle: "प्रमुख श्रेणियाँ",
      browseAllCrafts: "सभी शिल्प देखें",
      prodEyebrow: "लाइव बाज़ार उत्पाद",
      prodTitle: "प्रमुख हस्तनिर्मित उत्पाद",
      prodSubtitle: "सत्यापित ग्रामीण कारीगरों से सीधे — पारदर्शी कीमत, बिना बिचौलियों के।",
      exploreAll: "सभी देखें",
      available: "उपलब्ध",
      viewProduct: "उत्पाद देखें",
      addToCart: "कार्ट में जोड़ें",
      byLabel: "कारीगर:",
      artisanEyebrow: "कला के पीछे के हाथ",
      artisanTitle: "हमारे कारीगरों से मिलें",
      exploreAllArtisans: "सभी कारीगर देखें",
      yrsExp: "वर्षों का अनुभव",
      viewStudio: "स्टूडियो देखें",
      bulkBadge: "थोक और B2B खरीद",
      bulkTitle: "गाँव के स्टूडियो से सीधे थोक ऑर्डर",
      bulkDesc: "होटल, दुकानों और कार्यक्रमों के लिए कारीगरों से सीधे उचित कीमत पर थोक उत्पाद मंगाएं।",
      bulkSegments: ["थोक खरीदार", "होटल और रिसॉर्ट", "खुदरा दुकानें", "कॉर्पोरेट गिफ्टिंग", "इवेंट आयोजक"],
      bulkBoxText: "न्यूनतम 10 पीस का अनुरोध। कारीगर से आधिकारिक कोटेशन, डिलीवरी शुल्क और समय सीमा प्राप्त करें।",
      bulkCta: "थोक कोटेशन मांगें",
      aiBadge: "कला AI · आवाज़ और टेक्स्ट",
      aiTitle: "आपकी भाषा में आपका बाज़ार सहायक",
      aiDesc: "कन्नड़, अंग्रेज़ी, हिंदी या मराठी में पूछें — उत्पाद खोजें, ऑर्डर की स्थिति जानें या बोलकर उत्पाद जोड़ें।",
      aiCta: "कला AI खोलें",
      howTitle: "कलासेतु कैसे काम करता है",
      howSteps: [
        { num: "01", title: "कारीगर अपने हस्तनिर्मित उत्पाद दिखाते हैं", desc: "आसान मोड वॉइस गाइड एक फोटो और बोलकर दी गई जानकारी को लिस्टिंग में बदलता है।" },
        { num: "02", title: "ग्राहक उत्पाद खोजते और ऑर्डर करते हैं", desc: "असली शिल्प चुनें, कार्ट में जोड़ें, COD ऑर्डर करें या थोक कोटेशन मांगें।" },
        { num: "03", title: "कारीगर सीधे खरीदारों से जुड़ते हैं", desc: "पारदर्शी कीमत और सीधी ट्रैकिंग से उचित मूल्य हर गाँव तक पहुँचता है।" },
      ],
      trustItems: [
        { title: "सत्यापित कारीगर प्रक्रिया", desc: "एडमिन सत्यापन के बाद ही सत्यापित बैज दिखाया जाता है।" },
        { title: "कोई नकली समीक्षा नहीं", desc: "सिर्फ़ वास्तविक ग्राहक समीक्षाएँ और असली ऑर्डर ही दिखते हैं।" },
        { title: "ईमानदार भुगतान और ट्रैकिंग", desc: "नकद मिलने तक COD PENDING रहता है।" },
      ],
      toastLoginCart: "कार्ट में जोड़ने के लिए कृपया ग्राहक के रूप में लॉगिन करें।",
      toastAddedCart: "शॉपिंग कार्ट में जोड़ा गया!",
      toastLoginWish: "विशलिस्ट में सेव करने के लिए कृपया लॉगिन करें।",
      toastSavedWish: "विशलिस्ट में सेव हुआ!",
      toastRemovedWish: "विशलिस्ट से हटाया गया।",
    },
    customerNav: {
      badge: "ग्राहक शॉपिंग",
      subtitle: "हस्तनिर्मित खोज और ऑर्डर",
      dashboard: "डैशबोर्ड",
      exploreMarketplace: "बाज़ार देखें",
      myCart: "मेरा कार्ट",
      myOrders: "मेरे ऑर्डर",
      trackOrders: "ऑर्डर ट्रैक करें",
      bulkOrders: "थोक ऑर्डर",
      myQuotations: "मेरे कोटेशन",
      wishlist: "विशलिस्ट",
      messages: "संदेश",
      notificationsPayments: "सूचनाएँ और भुगतान",
      myProfile: "मेरी प्रोफ़ाइल",
      settings: "सेटिंग्स",
      aiAssistant: "AI शॉपिंग सहायक",
      logout: "लॉगआउट",
    },
    artisanNav: {
      badge: "कारीगर बिज़नेस स्टूडियो",
      subtitle: "स्टॉक, ऑर्डर और कमाई प्रबंधित करें",
      overview: "सारांश",
      myProducts: "मेरे उत्पाद",
      addNewProduct: "नया उत्पाद जोड़ें",
      inventory: "इन्वेंटरी",
      incomingOrders: "आने वाले ऑर्डर",
      bulkOrderRequests: "थोक ऑर्डर अनुरोध",
      submitQuotations: "कोटेशन भेजें",
      customerMessages: "ग्राहक संदेश",
      salesAnalytics: "बिक्री विश्लेषण",
      earnings: "कमाई",
      artisanProfile: "कारीगर प्रोफ़ाइल",
      verificationStatus: "सत्यापन स्थिति",
      settings: "सेटिंग्स",
      aiAssistant: "AI बिज़नेस सहायक",
      logout: "लॉगआउट",
    },
    customerDash: {
      titlePrefix: "फिर से स्वागत है,",
      shopperFallback: "ग्राहक",
      subtitle: "हमारे लाइव बाज़ार से असली भारतीय शिल्प खोजें।",
      searchPlaceholder: "साड़ी, मटका, बांस शिल्प खोजें...",
      searchBtn: "खोजें",
      unauthTitle: "ग्राहक शॉपिंग डैशबोर्ड",
      unauthHeading: "आपका हस्तनिर्मित शॉपिंग हब",
      unauthDesc: "असली ऑर्डर ट्रैक करने, पसंदीदा सेव करने और थोक कोटेशन मांगने के लिए लॉगिन करें।",
      createAccount: "खाता बनाएं",
      activeOrders: "सक्रिय ऑर्डर",
      cartItems: "कार्ट आइटम",
      savedWishlist: "विशलिस्ट",
      bulkQuotes: "थोक कोटेशन",
      trackNow: "ट्रैक करें",
      popularCategories: "लोकप्रिय श्रेणियाँ",
      recommendedTitle: "सुझाए गए हस्तनिर्मित उत्पाद",
      recentTitle: "हाल ही में जोड़े गए शिल्प",
      addedCartToast: "कार्ट में जोड़ा गया!",
    },
    artisanDash: {
      titlePrefix: "स्टूडियो सारांश ·",
      artisanFallback: "कारीगर",
      subtitle: "उत्पादों, आने वाले ऑर्डर, थोक कोटेशन और बिक्री का बिज़नेस डैशबोर्ड।",
      verificationBadge: "सत्यापन: पायलट तैयार",
      quickAdd: "नया उत्पाद जोड़ें",
      totalProducts: "कुल उत्पाद",
      activeProducts: "सक्रिय उत्पाद",
      newOrders: "नए ऑर्डर",
      pendingBulk: "लंबित थोक",
      totalSales: "कुल बिक्री",
      fulfilmentTitle: "ऑर्डर पूर्ति विवरण",
      liveDbCount: "लाइव DB संख्या:",
      noOrdersYet: "अभी कोई ऑर्डर नहीं है — ऑर्डर आते ही यहाँ स्थिति दिखेगी।",
      stages: { placed: "दिया गया", preparing: "तैयारी", shipped: "भेजा गया", delivered: "पहुँच गया" },
    },
    categories: {
      "handloom-saree": "हथकरघा साड़ियाँ",
      terracotta: "मिट्टी के बर्तन",
      "bamboo-craft": "बांस शिल्प",
      embroidery: "कढ़ाई और वस्त्र",
      "wooden-craft": "लकड़ी के शिल्प",
      "traditional-painting": "पारंपरिक चित्रकला",
      "handmade-jewellery": "हस्तनिर्मित आभूषण",
      "home-decor": "गृह सज्जा",
    },
  },
  "mr-IN": {
    header: {
      brandSubtitle: "तुमची कला, जगाची बाजारपेठ",
      home: "मुख्यपृष्ठ",
      marketplace: "बाजारपेठ",
      categories: "प्रकार",
      artisans: "कारागीर",
      bulkOrders: "बल्क ऑर्डर",
      about: "आमच्याबद्दल",
      aiAssistant: "AI मदतनीस",
      easy: "सोपे",
      customerLogin: "ग्राहक लॉगिन",
      joinArtisan: "कारागीर व्हा",
      dashboard: "डॅशबोर्ड",
      shop: "खरेदी",
      login: "लॉगिन",
      logout: "लॉगआउट",
      cartAria: "शॉपिंग कार्ट",
    },
    footer: {
      tagline: "भारतीय हस्तकला जगाशी जोडत आहोत. ग्रामीण कारागिरांना थेट ग्राहक आणि घाऊक खरेदीदारांशी जोडतो.",
      explore: "पहा",
      support: "मदत",
      legal: "कायदेशीर",
      portals: "पोर्टल आणि सोशल",
      aboutLink: "कलासेतू बद्दल",
      marketplaceLink: "बाजारपेठ",
      meetArtisans: "कारागिरांना भेटा",
      bulkOrdersLink: "बल्क ऑर्डर",
      learningCenter: "शिक्षण केंद्र",
      contact: "संपर्क",
      helpCentre: "मदत केंद्र",
      shipping: "शिपिंग माहिती",
      returns: "परतावा धोरण",
      privacy: "गोपनीयता धोरण",
      terms: "अटी आणि शर्ती",
      customerDash: "ग्राहक डॅशबोर्ड",
      artisanStudio: "कारागीर स्टुडिओ",
      adminConsole: "अॅडमिन कन्सोल",
      coordinatorDesk: "समन्वयक डेस्क",
      copyright: "कलासेतू. भारतीय ग्रामीण कारागिरांसाठी निर्मित.",
    },
    home: {
      heroBadge: "कलासेतू · तुमची कला, तुमची भाषा, तुमची बाजारपेठ",
      heroTitle: "जिथे भारतीय हस्तकला जगाला भेटते",
      heroDesc: "अस्सल हस्तनिर्मित वस्तू शोधा, ग्रामीण कारागिरांना पाठिंबा द्या आणि पारंपरिक कला तुमच्या जीवनात आणा.",
      exploreCta: "बाजारपेठ पहा",
      becomeArtisanCta: "कारागीर व्हा",
      catEyebrow: "निवडलेला वारसा",
      catTitle: "प्रमुख प्रकार",
      browseAllCrafts: "सर्व कला पहा",
      prodEyebrow: "लाईव्ह बाजारपेठ वस्तू",
      prodTitle: "प्रमुख हस्तनिर्मित उत्पादने",
      prodSubtitle: "पडताळणी केलेल्या ग्रामीण कारागिरांकडून थेट — पारदर्शक किंमत, मध्यस्थांशिवाय.",
      exploreAll: "सर्व पहा",
      available: "उपलब्ध",
      viewProduct: "माहिती पहा",
      addToCart: "कार्टमध्ये जोडा",
      byLabel: "कारागीर:",
      artisanEyebrow: "कलेमागील हात",
      artisanTitle: "आमच्या कारागिरांना भेटा",
      exploreAllArtisans: "सर्व कारागीर पहा",
      yrsExp: "वर्षांचा अनुभव",
      viewStudio: "स्टुडिओ पहा",
      bulkBadge: "बल्क आणि घाऊक खरेदी",
      bulkTitle: "गावच्या स्टुडिओमधून थेट बल्क ऑर्डर",
      bulkDesc: "हॉटेल्स, दुकाने आणि कार्यक्रमांसाठी कारागिरांकडून थेट योग्य किमतीत घाऊक खरेदी करा.",
      bulkSegments: ["घाऊक खरेदीदार", "हॉटेल्स व रिसॉर्ट्स", "किरकोळ दुकाने", "कॉर्पोरेट गिफ्टिंग", "इव्हेंट आयोजक"],
      bulkBoxText: "किमान 10 नगांची विनंती. कारागिराकडून अधिकृत कोटेशन, डिलिव्हरी खर्च आणि मुदत मिळवा.",
      bulkCta: "बल्क कोटेशन मागा",
      aiBadge: "कला AI · आवाज आणि मजकूर",
      aiTitle: "तुमच्या भाषेत तुमचा बाजारपेठ मदतनीस",
      aiDesc: "कन्नड, इंग्रजी, हिंदी किंवा मराठीत विचारा — वस्तू शोधा, ऑर्डर स्थिती पहा किंवा बोलून वस्तू जोडा.",
      aiCta: "कला AI उघडा",
      howTitle: "कलासेतू कसे कार्य करते",
      howSteps: [
        { num: "01", title: "कारागीर त्यांच्या हस्तकला दाखवतात", desc: "सोपे मोड व्हॉइस गाईड फोटो आणि बोललेल्या माहितीचे लिस्टिंग तयार करते." },
        { num: "02", title: "ग्राहक वस्तू शोधतात आणि ऑर्डर करतात", desc: "अस्सल कला निवडा, कार्टमध्ये जोडा, COD किंवा बल्क ऑर्डर करा." },
        { num: "03", title: "कारागीर थेट खरेदीदारांशी जोडले जातात", desc: "पारदर्शक किंमत आणि थेट ट्रॅकिंगमुळे योग्य मोबदला गावात पोहोचतो." },
      ],
      trustItems: [
        { title: "पडताळणी केलेली प्रक्रिया", desc: "अॅडमिन पडताळणीनंतरच व्हेरिफाईड बॅज दाखवला जातो." },
        { title: "खोटी पुनरावलोकने नाहीत", desc: "फक्त खरी ग्राहक मते आणि ऑर्डरच दिसतात." },
        { title: "प्रामाणिक पेमेंट व ट्रॅकिंग", desc: "रोख मिळेपर्यंत COD PENDING राहतो." },
      ],
      toastLoginCart: "कार्टमध्ये जोडण्यासाठी कृपया ग्राहक म्हणून लॉगिन करा.",
      toastAddedCart: "शॉपिंग कार्टमध्ये जोडले!",
      toastLoginWish: "विशलिस्टमध्ये जतन करण्यासाठी कृपया लॉगिन करा.",
      toastSavedWish: "विशलिस्टमध्ये जतन केले!",
      toastRemovedWish: "विशलिस्टमधून काढले.",
    },
    customerNav: {
      badge: "ग्राहक खरेदी",
      subtitle: "हस्तनिर्मित शोध आणि ऑर्डर",
      dashboard: "डॅशबोर्ड",
      exploreMarketplace: "बाजारपेठ पहा",
      myCart: "माझे कार्ट",
      myOrders: "माझे ऑर्डर",
      trackOrders: "ऑर्डर ट्रॅक करा",
      bulkOrders: "बल्क ऑर्डर",
      myQuotations: "माझी कोटेशन",
      wishlist: "विशलिस्ट",
      messages: "संदेश",
      notificationsPayments: "सूचना व पेमेंट",
      myProfile: "माझी प्रोफाईल",
      settings: "सेटिंग्ज",
      aiAssistant: "AI खरेदी मदतनीस",
      logout: "लॉगआउट",
    },
    artisanNav: {
      badge: "कारागीर बिझनेस स्टुडिओ",
      subtitle: "स्टॉक, ऑर्डर आणि कमाई व्यवस्थापित करा",
      overview: "आढावा",
      myProducts: "माझी उत्पादने",
      addNewProduct: "नवीन उत्पादन जोडा",
      inventory: "स्टॉक",
      incomingOrders: "येणारे ऑर्डर",
      bulkOrderRequests: "बल्क ऑर्डर विनंत्या",
      submitQuotations: "कोटेशन पाठवा",
      customerMessages: "ग्राहक संदेश",
      salesAnalytics: "विक्री विश्लेषण",
      earnings: "कमाई",
      artisanProfile: "कारागीर प्रोफाईल",
      verificationStatus: "पडताळणी स्थिती",
      settings: "सेटिंग्ज",
      aiAssistant: "AI बिझनेस मदतनीस",
      logout: "लॉगआउट",
    },
    customerDash: {
      titlePrefix: "पुन्हा स्वागत,",
      shopperFallback: "ग्राहक",
      subtitle: "आमच्या लाईव्ह बाजारपेठेतून अस्सल भारतीय कला शोधा.",
      searchPlaceholder: "साडी, मडके, बांबू शोधा...",
      searchBtn: "शोधा",
      unauthTitle: "ग्राहक खरेदी डॅशबोर्ड",
      unauthHeading: "तुमचे हस्तनिर्मित खरेदी केंद्र",
      unauthDesc: "ऑर्डर ट्रॅक करण्यासाठी, आवडत्या वस्तू जतन करण्यासाठी आणि बल्क कोटेशनसाठी लॉगिन करा.",
      createAccount: "खाते तयार करा",
      activeOrders: "सक्रिय ऑर्डर",
      cartItems: "कार्ट वस्तू",
      savedWishlist: "विशलिस्ट",
      bulkQuotes: "बल्क कोटेशन",
      trackNow: "ट्रॅक करा",
      popularCategories: "लोकप्रिय प्रकार",
      recommendedTitle: "सुचवलेली उत्पादने",
      recentTitle: "नुकत्याच जोडलेल्या कला",
      addedCartToast: "कार्टमध्ये जोडले!",
    },
    artisanDash: {
      titlePrefix: "स्टुडिओ आढावा ·",
      artisanFallback: "कारागीर",
      subtitle: "उत्पादने, ऑर्डर, बल्क कोटेशन आणि विक्रीचा बिझनेस डॅशबोर्ड.",
      verificationBadge: "पडताळणी: पायलट तयार",
      quickAdd: "नवीन उत्पादन जोडा",
      totalProducts: "एकूण उत्पादने",
      activeProducts: "सक्रिय उत्पादने",
      newOrders: "नवीन ऑर्डर",
      pendingBulk: "प्रलंबित बल्क",
      totalSales: "एकूण विक्री",
      fulfilmentTitle: "ऑर्डर पूर्तता तपशील",
      liveDbCount: "लाईव्ह DB संख्या:",
      noOrdersYet: "अजून ऑर्डर नाहीत — खरेदीदारांनी ऑर्डर देताच येथे दिसेल.",
      stages: { placed: "दिलेला", preparing: "तयारी", shipped: "पाठवला", delivered: "पोहोचला" },
    },
    categories: {
      "handloom-saree": "हातमाग साड्या",
      terracotta: "मातीची भांडी",
      "bamboo-craft": "बांबू कला",
      embroidery: "भरतकाम आणि वस्त्र",
      "wooden-craft": "लाकडी कलाकृती",
      "traditional-painting": "पारंपरिक चित्रकला",
      "handmade-jewellery": "हस्तनिर्मित दागिने",
      "home-decor": "गृह सजावट",
    },
  },
};

export function getPortalText(lang: LanguageCode): PortalLocale {
  return PORTAL_STRINGS[lang] || PORTAL_STRINGS["en-IN"];
}

export function getCategoryLabel(
  cat: { id: string; name_en: string; name_kn: string },
  lang: LanguageCode
): string {
  const dict = getPortalText(lang).categories;
  return dict[cat.id] || (lang === "kn-IN" ? cat.name_kn : cat.name_en);
}
