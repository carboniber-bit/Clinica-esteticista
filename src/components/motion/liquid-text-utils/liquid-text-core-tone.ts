import type { BjorkTone } from "./liquid-text-core-palette";

/** O site é claro por padrão; blocos escuros informam `tone="dark"`. */
export function useBjorkTone(tone?: BjorkTone): BjorkTone {
  return tone ?? "light";
}
