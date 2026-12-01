import { useEffect, useRef, type RefObject } from "react";

/** Chama `frame(dt)` (segundos) só enquanto o elemento está na tela e a aba está visível. */
export function useVisibleLoop(
  ref: RefObject<HTMLElement | null>,
  frame: (dt: number) => void,
  { enabled = true }: { enabled?: boolean } = {},
) {
  const callback = useRef(frame);
  useEffect(() => {
    callback.current = frame;
  }, [frame]);

  useEffect(() => {
    const element = ref.current;
    if (!element || !enabled) return undefined;
    let id = 0;
    let last = 0;
    let visible = false;
    const tick = (time: number) => {
      // dt limitado: depois de uma pausa a simulação não dá um salto.
      const dt = last ? Math.min(1 / 30, (time - last) / 1000) : 1 / 60;
      last = time;
      callback.current(dt);
      id = requestAnimationFrame(tick);
    };
    const sync = () => {
      const run = visible && !document.hidden;
      if (run && !id) {
        last = 0;
        id = requestAnimationFrame(tick);
      } else if (!run && id) {
        cancelAnimationFrame(id);
        id = 0;
      }
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      if (id) cancelAnimationFrame(id);
    };
  }, [ref, enabled]);
}
