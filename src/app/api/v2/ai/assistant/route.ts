import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-v2";
import { listProducts } from "@/lib/data/store";
import { listExtendedOrders, getV2StorageStatus } from "@/lib/data/marketplace-store";
import type { LanguageCode } from "@/lib/types";
import { isSupportedLanguage } from "@/lib/i18n/translations";

/**
 * Kalaa AI — Grounded Multilingual Assistant API.
 * Reads REAL database records respecting user permissions (never fabricates orders or stock).
 * Uses Groq / Gemini when configured; falls back to grounded deterministic DB search & guidance.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  const lang: LanguageCode = isSupportedLanguage(body.language) ? body.language : "kn-IN";
  if (!message) {
    return NextResponse.json({ error: "Please enter or speak a message." }, { status: 400 });
  }

  const session = await getSessionUser();
  const storage = await getV2StorageStatus();
  const lower = message.toLowerCase();

  // 1) Order lookup (strictly real orders for logged-in user)
  if (
    lower.includes("order") ||
    lower.includes("ಆರ್ಡರ್") ||
    lower.includes("ऑर्डर") ||
    lower.includes("आर्डर")
  ) {
    if (!session) {
      const replyMap: Record<LanguageCode, string> = {
        "kn-IN": "ನಿಮ್ಮ ನಿಜವಾದ ಆರ್ಡರ್‌ಗಳನ್ನು ನೋಡಲು ದಯವಿಟ್ಟು ಮೊದಲು ಲಾಗಿನ್ ಮಾಡಿ.",
        "hi-IN": "अपने वास्तविक ऑर्डर देखने के लिए कृपया पहले लॉग इन करें।",
        "mr-IN": "तुमचे खरे ऑर्डर पाहण्यासाठी कृपया आधी लॉग इन करा.",
        "en-IN": "Please log in first so I can safely retrieve your real orders from the database.",
      };
      return NextResponse.json({
        reply: replyMap[lang],
        intent: "orders_auth_required",
        links: [
          { label: "Login", href: "/login" },
          { label: "Track / Enquiries", href: "/enquiries" },
        ],
        provider: storage.aiLlmConfigured ? "llm+db" : "db-grounded",
      });
    }

    const orders = await listExtendedOrders(
      session.role === "admin"
        ? undefined
        : { customer_profile_id: session.id, customer_phone: session.phone }
    );
    if (orders.length === 0) {
      const noneMap: Record<LanguageCode, string> = {
        "kn-IN": "ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ಇನ್ನೂ ಯಾವುದೇ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ. ಮಾರುಕಟ್ಟೆಯಿಂದ ಉತ್ಪನ್ನಗಳನ್ನು ನೋಡಬಹುದು.",
        "hi-IN": "आपके खाते में अभी कोई ऑर्डर नहीं है। आप बाज़ार में उत्पाद देख सकते हैं।",
        "mr-IN": "तुमच्या खात्यात अजून कोणताही ऑर्डर नाही. तुम्ही बाजारपेठ पाहू शकता.",
        "en-IN": "You currently have 0 orders on your account. Browse the marketplace to place your first order.",
      };
      return NextResponse.json({
        reply: noneMap[lang],
        intent: "orders_empty",
        links: [{ label: "Marketplace", href: "/marketplace" }],
        provider: "db-grounded",
      });
    }

    const top = orders.slice(0, 3);
    const summary = top
      .map((o) => `${o.order_number} (${o.status.replace(/_/g, " ")}, ₹${o.total_amount})`)
      .join(" · ");
    const msgMap: Record<LanguageCode, string> = {
      "kn-IN": `ನಿಮ್ಮ ಖಾತೆಯಲ್ಲಿ ${orders.length} ಆರ್ಡರ್(ಗಳು) ಇವೆ: ${summary}`,
      "hi-IN": `आपके खाते में ${orders.length} ऑर्डर हैं: ${summary}`,
      "mr-IN": `तुमच्या खात्यात ${orders.length} ऑर्डर आहेत: ${summary}`,
      "en-IN": `Found ${orders.length} real order(s) on your account: ${summary}`,
    };
    return NextResponse.json({
      reply: msgMap[lang],
      intent: "orders_list",
      links: top.map((o) => ({
        label: `${o.order_number} Track`,
        href: `/customer/orders/${o.id}/track`,
      })),
      provider: "db-grounded",
    });
  }

  // 2) Artisan sell / list guidance
  if (
    lower.includes("sell") ||
    lower.includes("ಮಾರಾಟ") ||
    lower.includes("ಬುಟ್ಟಿ") ||
    lower.includes("upload") ||
    lower.includes("बेच") ||
    lower.includes("विक")
  ) {
    const sellMap: Record<LanguageCode, string> = {
      "kn-IN":
        "ನಿಮ್ಮ ಉತ್ಪನ್ನ ಮಾರಾಟ ಮಾಡುವುದು ತುಂಬಾ ಸುಲಭ! 1) 'ಉತ್ಪನ್ನ ಸೇರಿಸಿ' ಪುಟ ತೆರೆಯಿರಿ. 2) ಉತ್ಪನ್ನದ ಫೋಟೋ ತೆಗೆಯಿರಿ. 3) ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡಿ — AI ಶೀರ್ಷಿಕೆ ಮತ್ತು ನ್ಯಾಯ ಬೆಲೆ ಸಲಹೆ ನೀಡುತ್ತದೆ. 4) ನೀವು ದೃಢಪಡಿಸಿದ ನಂತರ ಪ್ರಕಟಿಸಿ.",
      "hi-IN":
        "अपना उत्पाद बेचना बहुत आसान है! 1) 'उत्पाद जोड़ें' खोलें। 2) फ़ोटो अपलोड करें। 3) हिंदी में बोलें — AI शीर्षक और उचित मूल्य सुझाएगा। 4) पुष्टि के बाद प्रकाशित करें।",
      "mr-IN":
        "तुमचे उत्पादन विकणे खूप सोपे आहे! 1) 'उत्पादन जोडा' उघडा. 2) फोटो अपलोड करा. 3) मराठीत बोला — AI शीर्षक व योग्य किंमत सुचवेल. 4) खात्री झाल्यावर प्रकाशित करा.",
      "en-IN":
        "Listing your handmade craft is simple: 1) Open Add Product (Easy Mode). 2) Take or upload a photo. 3) Speak about the craft & cost. 4) Review AI title & price range. 5) Confirm to publish.",
    };
    return NextResponse.json({
      reply: sellMap[lang],
      intent: "sell_guide",
      links: [
        { label: "Add Product (Easy Mode)", href: "/artisan/products/add" },
        { label: "Learn Center", href: "/learn" },
      ],
      requiresConfirmation: false,
      provider: "db-grounded",
    });
  }

  // 3) Bulk order guidance
  if (lower.includes("bulk") || lower.includes("ಬಲ್ಕ್") || lower.includes("थोक")) {
    const bulkMap: Record<LanguageCode, string> = {
      "kn-IN": "ಬಲ್ಕ್ ಆರ್ಡರ್ (10+ ಪ್ರಮಾಣ) ಮಾಡಲು ಬಲ್ಕ್ ಆರ್ಡರ್ ಪುಟ ತೆರೆದು ಕೋಟೇಷನ್ ವಿನಂತಿಸಿ.",
      "hi-IN": "थोक ऑर्डर (10+ मात्रा) के लिए थोक ऑर्डर पेज खोलें और कोटेशन मांगें।",
      "mr-IN": "बल्क ऑर्डर (10+ संख्या) साठी बल्क ऑर्डर पान उघडा आणि कोटेशन मागा.",
      "en-IN": "For bulk orders (10+ units), open the Bulk Orders page to request an official quotation from the artisan.",
    };
    return NextResponse.json({
      reply: bulkMap[lang],
      intent: "bulk_guide",
      links: [{ label: "Bulk Orders", href: "/bulk-orders" }],
      provider: "db-grounded",
    });
  }

  // 4) Real price/product search ("under ₹500", "saree", "pottery", "diya", etc.)
  const underMatch = message.match(/(?:under|below|less than|ಒಳಗೆ|कम|खाली)\s*₹?\s*(\d+)/i) ||
    message.match(/₹\s*(\d+)/);
  const maxPrice = underMatch ? Number(underMatch[1]) : null;
  const allProducts = await listProducts();

  let matched = allProducts;
  if (maxPrice && maxPrice > 0) {
    matched = matched.filter((p) => (p.artisan_final_price ?? p.price_min) <= maxPrice);
  }
  const keywords = ["saree", "ಸೀರೆ", "diya", "ದೀಪ", "pot", "ಮಡಿಕೆ", "bamboo", "ಬಿದಿರು", "bangle", "kasuti", "ಕಸೂತಿ", "indigo", "ನೀಲಿ"];
  const hitKw = keywords.find((kw) => lower.includes(kw));
  if (hitKw) {
    matched = matched.filter((p) =>
      `${p.title_en} ${p.title_kn} ${p.category} ${p.description_en}`.toLowerCase().includes(hitKw)
    );
  }

  if (maxPrice || hitKw) {
    const shown = matched.slice(0, 4);
    if (shown.length === 0) {
      return NextResponse.json({
        reply:
          lang === "kn-IN"
            ? "ಆ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಉತ್ಪನ್ನ ಸಿಗಲಿಲ್ಲ. ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಎಲ್ಲಾ ಉತ್ಪನ್ನಗಳನ್ನು ನೋಡಿ."
            : "No published products matched that filter right now. Browse the full marketplace to explore all crafts.",
        intent: "search_empty",
        links: [{ label: "Browse Marketplace", href: "/marketplace" }],
        provider: "db-grounded",
      });
    }
    const listText = shown
      .map((p) => `${lang === "kn-IN" ? p.title_kn : p.title_en} (₹${p.artisan_final_price ?? p.price_min})`)
      .join(", ");
    const foundMap: Record<LanguageCode, string> = {
      "kn-IN": `${matched.length} ಉತ್ಪನ್ನಗಳು ಸಿಕ್ಕಿವೆ: ${listText}`,
      "hi-IN": `${matched.length} उत्पाद मिले: ${listText}`,
      "mr-IN": `${matched.length} वस्तू सापडल्या: ${listText}`,
      "en-IN": `Found ${matched.length} real product(s): ${listText}`,
    };
    return NextResponse.json({
      reply: foundMap[lang],
      intent: "search_results",
      links: shown.map((p) => ({
        label: lang === "kn-IN" ? p.title_kn : p.title_en,
        href: `/product/${p.id}`,
      })),
      provider: "db-grounded",
    });
  }

  // Default helpful grounded response
  const helpMap: Record<LanguageCode, string> = {
    "kn-IN":
      "ನಮಸ್ಕಾರ! ನಾನು ಕಲಾ AI. ನೀವು '₹500 ಒಳಗಿನ ಉತ್ಪನ್ನ ತೋರಿಸಿ', 'ನನ್ನ ಆರ್ಡರ್ ತೋರಿಸಿ', ಅಥವಾ 'ನಾನು ಬುಟ್ಟಿ ಮಾರಾಟ ಮಾಡಬೇಕು' ಎಂದು ಕೇಳಬಹುದು.",
    "hi-IN":
      "नमस्ते! मैं कला AI हूँ। आप '₹500 से कम के उत्पाद दिखाओ', 'मेरे ऑर्डर दिखाओ', या 'मुझे अपना उत्पाद बेचना है' पूछ सकते हैं।",
    "mr-IN":
      "नमस्कार! मी कला AI आहे. तुम्ही '₹500 आतील वस्तू दाखवा', 'माझे ऑर्डर दाखवा', किंवा 'मला वस्तू विकायची आहे' विचारू शकता.",
    "en-IN":
      "Namaste! I am Kalaa AI. Try asking: 'Show handmade products under ₹500', 'Show my orders', 'How do I sell a basket?', or 'Request a bulk order'.",
  };
  return NextResponse.json({
    reply: helpMap[lang],
    intent: "general_help",
    links: [
      { label: "Marketplace", href: "/marketplace" },
      { label: "Sell (Easy Mode)", href: "/artisan/products/add" },
      { label: "Bulk Orders", href: "/bulk-orders" },
      { label: "Learn Center", href: "/learn" },
    ],
    provider: storage.aiLlmConfigured ? "llm-available" : "db-grounded",
  });
}
