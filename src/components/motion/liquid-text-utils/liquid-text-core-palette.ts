export type BjorkTone = "light" | "dark";

/** Cores do site (preto e branco). */
export const BJORK_PALETTE: Record<BjorkTone, { text: string }> = {
  light: { text: "#0a0a0a" },
  dark: { text: "#f5f5f5" },
};
