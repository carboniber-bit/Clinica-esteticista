import { useState } from "react";
import { ChevronsLeftRight } from "lucide-react";

/* Arraste para comparar. As duas fotos foram só recortadas para alinhar a boca. */
export function Comparador({ id, legenda }: { id: string; legenda: string }) {
  const [pos, setPos] = useState(50);
  const etiqueta = "pointer-events-none absolute bottom-2 border border-ouro-claro/50 bg-black/45 px-2 py-0.5 text-xs text-white backdrop-blur-md sm:bottom-3 sm:px-3 sm:py-1 sm:text-sm";
  return (
    <figure>
      <div className="comparador relative aspect-[8/5] select-none overflow-hidden border border-ouro-claro/50 bg-black">
        <img src={`/img/${id}-depois.webp`} alt={`Depois: ${legenda}`} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        <img
          src={`/img/${id}-antes.webp`}
          alt={`Antes: ${legenda}`}
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        />
        <span className={`${etiqueta} left-2 sm:left-3`}>Antes</span>
        <span className={`${etiqueta} right-2 sm:right-3`}>Depois</span>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-white/80" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/90 bg-black/25 text-white backdrop-blur-[2px] sm:size-8">
            <ChevronsLeftRight className="size-3.5 sm:size-4" strokeWidth={1.5} />
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`Comparar antes e depois: ${legenda}`}
          aria-valuetext={`${pos}% da foto de antes visível`}
          className="absolute inset-0 h-full w-full cursor-ew-resize"
        />
      </div>
      <figcaption className="mt-3 text-white/70">{legenda}</figcaption>
    </figure>
  );
}
