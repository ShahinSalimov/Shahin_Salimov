export const RED = "#E8202A";
export const GOLD = "#CDA866";
export const GOLD_LIGHT = "#F1DDAE";
export const BG = "#09090B";
export const CYAN = "#1EA7FF";
export const TEAL = "#22E6B8";

export const SANS = "Montserrat, sans-serif";
export const SERIF = "'Playfair Display', serif";

// Scene boundaries (frames @30fps). The soundtrack script mirrors these.
export const S = {
  intro: [0, 60],
  hook: [60, 165],
  logo: [165, 255],
  products: [255, 615],
  wall: [615, 780],
  cta: [780, 900],
} as const;

export const PRODUCT_LEN = 45;
