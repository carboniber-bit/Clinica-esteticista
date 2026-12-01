import { useState } from "react";

/* Arraste para comparar. As duas fotos foram só recortadas para alinhar a boca. */
export function Comparador({ id, legenda }: { id: string; legenda: string }) {
  const [pos, setPos] = useState(50);
  const etiqueta = "pointer-events-none absolute bottom-3 border border-ouro-claro/50 bg-black/55 px-3 py-1 text-sm text-white backdrop-blur-md";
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
        <span className={`${etiqueta} left-3`}>Antes</span>
        <span className={`${etiqueta} right-3`}>Depois</span>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-ouro-claro bg-white/80 text-lg text-ouro shadow-lg backdrop-blur-md">
            ‹ ›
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
