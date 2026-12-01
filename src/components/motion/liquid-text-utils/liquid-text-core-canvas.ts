import { useEffect, useState, type RefObject } from "react";

/** Limita a resolução do canvas; em telas de toque o limite é menor para poupar bateria. */
export function defaultMaxDpr() {
  return window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2;
}

/** Ajusta o tamanho do canvas e devolve a densidade de pixels usada. */
export function sizeCanvas(canvas: HTMLCanvasElement, width: number, height: number, max: number) {
  const dpr = Math.min(window.devicePixelRatio || 1, max);
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  return dpr;
}

export function useElementSize(ref: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => {
      const width = element.clientWidth;
      const height = element.clientHeight;
      setSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    measure();
    return () => observer.disconnect();
  }, [ref]);
  return size;
}
