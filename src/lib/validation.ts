/**
 * Strict server & client shared validation helpers for Kalaasetu.
 * Supports Unicode letters across Kannada, English, Hindi, and Marathi scripts.
 */

export interface ValidationResult<T = string> {
  ok: boolean;
  value?: T;
  error?: string;
}

/**
 * Full name validation:
 * - Accepts letters from any Unicode script (English, Kannada, Hindi/Devanagari, Marathi)
 * - Accepts combining marks (vowel signs/matras in Indic scripts), spaces, `.`, `'`, `-`
 * - Rejects empty strings, names < 2 chars, and names containing only numbers/punctuation
 */
export function validateFullName(raw: unknown): ValidationResult<string> {
  if (typeof raw !== "string") {
    return { ok: false, error: "Full name is required." };
  }
  const cleaned = raw.trim().replace(/\s+/g, " ");
  if (cleaned.length < 2) {
    return { ok: false, error: "Name must be at least 2 characters." };
  }
  if (cleaned.length > 100) {
    return { ok: false, error: "Name must be under 100 characters." };
  }
  if (/^[0-9\s.'-]+$/.test(cleaned)) {
    return { ok: false, error: "Name cannot consist only of numbers or symbols." };
  }
  if (!/^[\p{L}\p{M}\s.'-]+$/u.test(cleaned)) {
    return {
      ok: false,
      error: "Name can only contain letters (Kannada/English/Hindi/Marathi), spaces, and . ' -",
    };
  }
  if (!/\p{L}/u.test(cleaned)) {
    return { ok: false, error: "Name must contain at least one letter." };
  }
  return { ok: true, value: cleaned };
}

export function validateEmail(raw: unknown, required = true): ValidationResult<string> {
  if (typeof raw !== "string" || raw.trim() === "") {
    if (!required) return { ok: true, value: "" };
    return { ok: false, error: "Email address is required." };
  }
  const email = raw.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  return { ok: true, value: email };
}

/**
 * Normalizes Indian mobile numbers to a 10-digit string (never stored as integer).
 * Accepts "+91 98450 11223", "919845011223", "09845011223", or "9845011223".
 */
export function normalizeIndianPhone(raw: unknown): string {
  if (typeof raw !== "string") return "";
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return digits;
}

export function validateIndianPhone(raw: unknown): ValidationResult<string> {
  const digits = normalizeIndianPhone(raw);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      ok: false,
      error: "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.",
    };
  }
  return { ok: true, value: digits };
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: "Very weak" | "Weak" | "Fair" | "Strong" | "Very strong";
  feedback: string[];
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  const feedback: string[] = [];
  let score = 0;
  if (password.length >= 8) score += 1;
  else feedback.push("Use at least 8 characters");
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  else feedback.push("Mix uppercase and lowercase letters");
  if (/\d/.test(password)) score += 1;
  else feedback.push("Include at least one number");
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  else feedback.push("Add a symbol (e.g. @, #, !)");

  const clamped = Math.min(4, Math.max(0, score)) as 0 | 1 | 2 | 3 | 4;
  const labels: PasswordStrength["label"][] = [
    "Very weak",
    "Weak",
    "Fair",
    "Strong",
    "Very strong",
  ];
  return { score: clamped, label: labels[clamped], feedback };
}

export function validatePassword(raw: unknown): ValidationResult<string> {
  if (typeof raw !== "string" || raw.length < 8) {
    return { ok: false, error: "Password must be at least 8 characters long." };
  }
  if (raw.length > 128) {
    return { ok: false, error: "Password must be under 128 characters." };
  }
  return { ok: true, value: raw };
}

export function validatePrice(raw: unknown): ValidationResult<number> {
  const num = typeof raw === "string" ? Number(raw.replace(/[₹,\s]/g, "")) : Number(raw);
  if (!Number.isFinite(num) || num <= 0) {
    return { ok: false, error: "Price must be a positive rupee amount." };
  }
  if (num > 10_000_000) {
    return { ok: false, error: "Price exceeds maximum allowed value." };
  }
  return { ok: true, value: Math.round(num * 100) / 100 };
}

export function validateQuantity(raw: unknown, min = 1, max = 100_000): ValidationResult<number> {
  const num = Number(raw);
  if (!Number.isInteger(num) || num < min) {
    return { ok: false, error: `Quantity must be a whole number of at least ${min}.` };
  }
  if (num > max) {
    return { ok: false, error: `Quantity cannot exceed ${max}.` };
  }
  return { ok: true, value: num };
}

export function validatePincode(raw: unknown): ValidationResult<string> {
  if (typeof raw !== "string") {
    return { ok: false, error: "PIN code is required." };
  }
  const clean = raw.replace(/\D/g, "");
  if (!/^[1-9]\d{5}$/.test(clean)) {
    return { ok: false, error: "Enter a valid 6-digit Indian PIN code." };
  }
  return { ok: true, value: clean };
}

export interface AddressInput {
  label?: string;
  recipient_name: string;
  phone: string;
  village: string;
  street: string;
  district: string;
  state: string;
  pincode: string;
}

export function validateAddress(input: Partial<AddressInput>): ValidationResult<AddressInput> {
  const nameRes = validateFullName(input.recipient_name);
  if (!nameRes.ok) return { ok: false, error: `Recipient: ${nameRes.error}` };

  const phoneRes = validateIndianPhone(input.phone);
  if (!phoneRes.ok) return { ok: false, error: phoneRes.error };

  const village = (input.village || "").trim();
  const street = (input.street || "").trim();
  const district = (input.district || "").trim();
  const state = (input.state || "").trim();
  if (village.length < 2) return { ok: false, error: "Village / Town is required." };
  if (street.length < 3) return { ok: false, error: "Street / Landmark is required." };
  if (district.length < 2) return { ok: false, error: "District is required." };
  if (state.length < 2) return { ok: false, error: "State is required." };

  const pinRes = validatePincode(input.pincode);
  if (!pinRes.ok) return { ok: false, error: pinRes.error };

  return {
    ok: true,
    value: {
      label: (input.label || "Home").trim().slice(0, 32),
      recipient_name: nameRes.value!,
      phone: phoneRes.value!,
      village,
      street,
      district,
      state,
      pincode: pinRes.value!,
    },
  };
}

export function sanitizeText(raw: string, maxLen = 1000): string {
  return raw
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

export function formatINR(amount: number): string {
  return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
}
