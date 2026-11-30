import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number): string {
  return `Rs. ${Math.round(amount).toLocaleString("en-PK")}`;
}

export const FREE_SHIPPING_THRESHOLD = 3000;
export const FLAT_SHIPPING_FEE = 250;
export const ADVANCE_PAYMENT_DISCOUNT = 150;
export const CUSTOM_PRESCRIPTION_LENS_PRICE = 1500;

export function calculateShipping(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
}

export function normalizePakistanPhone(raw: string): string {
  const digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+92") && digits.length === 13) {
    return `0${digits.slice(3)}`;
  }
  if (digits.startsWith("92") && digits.length === 12) {
    return `0${digits.slice(2)}`;
  }
  return digits.replace(/\D/g, "");
}

export function isValidPakistanPhone(raw: string): boolean {
  const normalized = normalizePakistanPhone(raw);
  return /^03\d{9}$/.test(normalized);
}

export function maskPhone(phone: string): string {
  const clean = normalizePakistanPhone(phone);
  if (clean.length < 7) return "****";
  return `${clean.slice(0, 4)}-****${clean.slice(-3)}`;
}

export function maskAddress(address: string, city?: string): string {
  const trimmed = (address || "").trim();
  if (!trimmed) return city || "Protected Address";
  const prefix = trimmed.slice(0, Math.min(4, trimmed.length));
  return `${prefix}•••••••${city ? `, ${city}` : ""}`;
}

export const PAKISTAN_CITIES = [
  "Mianwali (Local Delivery)",
  "Bhakkar",
  "Khushab / Jauharabad",
  "Sargodha",
  "Rawalpindi",
  "Islamabad",
  "Lahore",
  "Faisalabad",
  "Multan",
  "Peshawar",
  "Gujranwala",
  "Sialkot",
  "Gujrat",
  "Bahawalpur",
  "Rahim Yar Khan",
  "Dera Ismail Khan (D.I. Khan)",
  "Dera Ghazi Khan (D.G. Khan)",
  "Karachi",
  "Hyderabad",
  "Sukkur",
  "Quetta",
  "Abbottabad",
  "Muzaffarabad",
  "Other City in Pakistan",
];
