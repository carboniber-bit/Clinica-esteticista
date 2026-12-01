"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, ChevronDown, ImageIcon, Pause, Play } from "lucide-react";

export interface FerrisWheelItem {
  id?: string;
  src: string;
  alt: string;
  title: string;
  year?: string | number;
  discipline?: string;
  description?: string;
  /** Link do botão da caixa em destaque (WhatsApp). */
  href?: string;
  fit?: "cover" | "contain";
  position?: string;
}

type DivProps = React.ComponentProps<"div">;

export interface FerrisWheelGalleryProps extends DivProps {
  items: FerrisWheelItem[];
  /** Zero-based item index. Omit to let the gallery own its selection. */
  active?: number;
  defaultActive?: number;
  onActiveChange?: (index: number) => void;
  /** Physical direction when moving to the next item. */
  direction?: "cw" | "ccw";
  /** Opt in only where wanted. Input or focus pauses automatic rotation. */
  autoplay?: boolean;
  interval?: number;
  ref?: DivProps["ref"];
}

const TURN_MS = 650;
const SWAY_MS = 340;

function wrap(index: number, total: number) {
  return total > 0 ? ((Math.trunc(Number.isFinite(index) ? index : 0) % total) + total) % total : 0;
}

function Photo({ item, thumbnail = false }: { item: FerrisWheelItem; thumbnail?: boolean }) {
  const [failed, setFailed] = React.useState("");
  const [loading, setLoading] = React.useState("");
  const [shown, setShown] = React.useState("");
  const image = React.useRef(null as HTMLImageElement | null);
  // Server markup stays visible; only a photo still downloading after mount waits behind a skeleton.
  React.useLayoutEffect(() => {
    const node = image.current;
    if (node && !(node.complete && node.naturalWidth > 0)) setLoading(item.src);
  }, [item.src]);
  const pending = loading === item.src && shown !== item.src && failed !== item.src;
  return (
    <>
      {pending && <span aria-hidden="true" data-photo-skeleton className="absolute inset-0 bg-muted motion-safe:animate-pulse" />}
      {failed !== item.src && <img ref={image} src={item.src} alt={thumbnail ? "" : item.alt} draggable={false} onLoad={() => setShown(item.src)} onError={() => setFailed(item.src)} data-photo-state={pending ? "loading" : "ready"} style={{ objectPosition: item.position }} className={`absolute inset-0 size-full ${item.fit === "contain" ? "bg-[#f7f5f6] object-contain" : "object-cover"} ${pending ? "opacity-0" : loading === item.src ? "opacity-100 transition-opacity duration-500 motion-reduce:transition-none" : ""}`} />}
      {failed === item.src && (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted text-muted-foreground" role={thumbnail ? undefined : "img"} aria-label={thumbnail ? undefined : `${item.alt}: imagem indisponível`}>
          <ImageIcon className={thumbnail ? "size-4" : "size-6"} aria-hidden="true" />
          {!thumbnail && <span className="text-xs">Imagem indisponível</span>}
        </span>
      )}
    </>
  );
}

/** A vertical wheel with upright gondolas. Remote image URLs are supplied by the host. */
export function FerrisWheelGallery({
  items,
  active,
  defaultActive = 0,
  onActiveChange,
  direction = "cw",
  autoplay = false,
  interval = 2600,
  className,
  ref,
  onKeyDown,
  onFocusCapture,
  ...rest
}: FerrisWheelGalleryProps) {
  const total = items.length;
  const [localActive, setLocalActive] = React.useState(() => wrap(defaultActive, total));
  const selected = wrap(active ?? localActive, total);
  const sign = direction === "cw" ? 1 : -1;
  const slot = total > 0 ? 360 / total : 0;
  // A motion-free first render is also safe for SSR and reduced-motion hydration.
  const [reducedMotion, setReducedMotion] = React.useState(true);
  const [paused, setPaused] = React.useState(false);
  const [phase, setPhase] = React.useState("idle");
  const [view, setView] = React.useState(() => ({ index: selected, previous: selected }));
  const [announcement, setAnnouncement] = React.useState("");
  const initialAngle = React.useRef(selected * slot * sign);
  const angle = React.useRef(initialAngle.current);
  const wheelRef = React.useRef(null as HTMLDivElement | null);
  const stageRef = React.useRef(null as HTMLDivElement | null);
  const counters = React.useRef([] as (HTMLDivElement | null)[]);
  const gondolas = React.useRef([] as (HTMLDivElement | null)[]);
  const photoRef = React.useRef(null as HTMLDivElement | null);
  const previousRef = React.useRef(null as HTMLDivElement | null);
  const captionRef = React.useRef(null as HTMLDivElement | null);
  const command = React.useRef(null as ((index: number) => void) | null);
  const requestRef = React.useRef(null as ((index: number, user?: boolean) => void) | null);
  const drag = React.useRef(null as { id: number; x: number; y: number; captured: boolean } | null);
  const suppressClickUntil = React.useRef(0);
  const latest = React.useRef({ selected, active, onActiveChange, items });
  latest.current = { selected, active, onActiveChange, items };
  const labelId = React.useId();
  const helpId = React.useId();

  React.useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  // One frame clock writes both transforms: counter-rotation cannot drift from
  // the wheel. A new destination is reached through complete, single-slot turns.
  React.useLayoutEffect(() => {
    let shown = latest.current.selected;
    let target = shown;
    let frame = 0;
    let sways: Animation[] = [];
    let settleTimer = 0;
    let disposed = false;

    const paint = (value: number) => {
      angle.current = value;
      if (wheelRef.current) wheelRef.current.style.transform = `rotate(${value}deg)`;
      counters.current.forEach((node) => {
        if (node) node.style.transform = `rotate(${-value}deg)`;
      });
    };
    const stopSway = () => {
      window.clearTimeout(settleTimer);
      sways.forEach((animation) => animation.cancel());
      sways = [];
    };
    const sway = (turn: number) => {
      // Two complete oscillations with a decaying amplitude, then exact zero.
      const swing = [0, -2.6, 0, 1.7, 0, -0.9, 0, 0.35, 0];
      sways = gondolas.current.flatMap((node) => node ? [node.animate(
        swing.map((value) => ({ transform: `rotate(${value * turn}deg)` })),
        { duration: SWAY_MS, easing: "ease-in-out" },
      )] : []);
      setPhase("settling");
      settleTimer = window.setTimeout(() => { if (!disposed) setPhase("idle"); }, SWAY_MS);
    };
    const announce = () => {
      const item = latest.current.items[shown];
      if (item) setAnnouncement(`${shown + 1} de ${total}: ${item.title}`);
    };
    const begin = () => {
      if (shown === target || total < 2) return;
      stopSway();
      let distance = wrap(target - shown, total);
      if (distance > total / 2) distance -= total;
      const step = Math.sign(distance);
      const next = wrap(shown + step, total);
      const from = angle.current;
      const to = from + step * slot * sign;
      const started = performance.now();
      setView({ index: next, previous: shown });
      setPhase("turning");
      const tick = (now: number) => {
        const progress = Math.min(1, (now - started) / TURN_MS);
        const tail = progress - 1;
        const spring = 1 + 2.2 * tail ** 3 + 1.2 * tail ** 2;
        paint(from + (to - from) * spring);
        if (progress < 1) {
          frame = requestAnimationFrame(tick);
          return;
        }
        frame = 0;
        paint(to);
        shown = next;
        if (shown !== target) begin();
        else { announce(); sway(step * sign); }
      };
      frame = requestAnimationFrame(tick);
    };
    paint(shown * slot * sign);
    setView({ index: shown, previous: shown });
    setPhase("idle");
    command.current = (index) => {
      target = wrap(index, total);
      if (reducedMotion) {
        cancelAnimationFrame(frame);
        frame = 0;
        stopSway();
        shown = target;
        paint(shown * slot * sign);
        setView({ index: shown, previous: shown });
        setPhase("idle");
        announce();
      } else if (!frame) begin();
    };
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      stopSway();
      command.current = null;
    };
  }, [total, slot, sign, reducedMotion]);

  React.useLayoutEffect(() => { command.current?.(selected); }, [selected, total, direction, reducedMotion]);

  React.useLayoutEffect(() => {
    if (reducedMotion || view.index === view.previous) return;
    const options = { duration: 360, easing: "ease-out" };
    const fades = [
      photoRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], options),
      previousRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], options),
      captionRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], options),
    ];
    return () => fades.forEach((animation) => animation?.cancel());
  }, [view, reducedMotion]);

  const request = (index: number, user = true) => {
    if (user) setPaused(true);
    const next = wrap(index, total);
    if (next === latest.current.selected || total < 2) return;
    if (latest.current.active === undefined) setLocalActive(next);
    latest.current.onActiveChange?.(next);
  };
  requestRef.current = request;

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage || total < 2) return;
    let lastWheel = -Infinity;
    let amount = 0;
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey) return;
      const forward = (Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX) > 0;
      if (forward ? latest.current.selected >= total - 1 : latest.current.selected <= 0) return;
      event.preventDefault();
      const now = performance.now();
      if (now - lastWheel < TURN_MS + 80) return;
      amount += (Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1);
      if (Math.abs(amount) < 14) return;
      requestRef.current?.(latest.current.selected + Math.sign(amount));
      amount = 0;
      lastWheel = now;
    };
    stage.addEventListener("wheel", wheel, { passive: false });
    return () => stage.removeEventListener("wheel", wheel);
  }, [total]);

  React.useEffect(() => {
    if (!autoplay || paused || reducedMotion || total < 2) return;
    const delay = Number.isFinite(interval) ? Math.max(TURN_MS + SWAY_MS, interval) : 2600;
    const timer = window.setInterval(() => requestRef.current?.(latest.current.selected + 1, false), delay);
    return () => window.clearInterval(timer);
  }, [autoplay, paused, reducedMotion, total, interval]);

  const current = items[wrap(view.index, total)];
  const previous = items[wrap(view.previous, total)];
  const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background";

  return (
    <div
      {...rest}
      ref={ref}
      data-ferris-gallery
      data-active={selected}
      data-visible={view.index}
      data-phase={phase}
      data-reduced-motion={reducedMotion}
      className={`@container/ferris w-full text-foreground ${className ?? ""}`}
      role="region"
      aria-roledescription="carrossel"
      aria-label={rest["aria-label"] ?? "Roda de procedimentos"}
      onFocusCapture={(event) => { onFocusCapture?.(event); if (!event.defaultPrevented && !(event.target instanceof Element && event.target.closest("[data-autoplay-control]"))) setPaused(true); }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
          event.preventDefault();
          request(selected + (event.key === "ArrowRight" ? 1 : -1));
        }
      }}
    >
      {!current ? <div className="flex min-h-72 items-center justify-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground" role="status">Nenhum procedimento cadastrado.</div> : (
        <div className="grid items-center gap-10 @min-[820px]/ferris:grid-cols-[1.35fr_1fr] @min-[900px]/ferris:gap-14">
          <div>
            <div
              ref={stageRef}
              data-wheel-stage
              tabIndex={0}
              aria-label="Girar os procedimentos"
              aria-describedby={helpId}
              className={`relative mx-auto w-full max-w-[580px] select-none overflow-hidden rounded-3xl ${focusRing}`}
              style={{ touchAction: "pan-y" }}
              onPointerDown={(event) => {
                if (!event.isPrimary || event.button !== 0) return;
                setPaused(true);
                drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, captured: false };
              }}
              onPointerMove={(event) => {
                const start = drag.current;
                if (!start || start.id !== event.pointerId) return;
                if (!start.captured && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) {
                  event.currentTarget.setPointerCapture(event.pointerId);
                  start.captured = true;
                }
              }}
              onPointerUp={(event) => {
                const start = drag.current;
                drag.current = null;
                if (!start || start.id !== event.pointerId) return;
                if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
                const x = event.clientX - start.x;
                const y = event.clientY - start.y;
                const delta = event.pointerType === "mouse" ? (Math.abs(x) >= Math.abs(y) ? x : y) : x;
                if (start.captured) suppressClickUntil.current = performance.now() + 300;
                if (Math.abs(delta) >= 30) request(selected - Math.sign(delta));
              }}
              onPointerCancel={() => { drag.current = null; }}
              onLostPointerCapture={(event) => { if (event.target === event.currentTarget) drag.current = null; }}
            >
              <div className="@container/stage relative aspect-[1/1.18]">
              <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center gap-1 text-muted-foreground">
                <span className="text-[10px] font-medium tracking-[0.22em]">EM DESTAQUE</span>
                <ChevronDown className="size-3" />
              </div>
              <svg aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 aspect-square w-full text-ouro/50" viewBox="0 0 400 400" fill="none">
                <path d="M200 184 146 362M200 184 254 362M124 362H276" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              <div ref={wheelRef} data-wheel className="absolute left-[15%] top-[11%] aspect-square w-[70%] rounded-full border-2 border-ouro-claro" style={{ transform: `rotate(${initialAngle.current}deg)` }}>
                <div aria-hidden="true" className="absolute inset-[6%] rounded-full border border-ouro-claro/50" />
                {Array.from({ length: 24 }, (_, light) => (
                  <span key={`light-${light}`} aria-hidden="true" data-rim-light className="absolute size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-chart-2/60" style={{ left: `${50 + Math.sin(light * Math.PI / 12) * 50}%`, top: `${50 - Math.cos(light * Math.PI / 12) * 50}%` }} />
                ))}
                {items.map((item, index) => {
                  const radians = -sign * index * slot * Math.PI / 180;
                  const isActive = index === view.index;
                  return (
                    <React.Fragment key={`${item.id ?? item.src}-${index}`}>
                      <span aria-hidden="true" className="absolute left-1/2 top-1/2 h-px w-1/2 origin-left bg-ouro-claro/45" style={{ transform: `rotate(${-90 - sign * index * slot}deg)` }} />
                      <div data-gondola-anchor={index} className="absolute z-10 w-[33%]" style={{ left: `${50 + Math.sin(radians) * 50}%`, top: `${50 - Math.cos(radians) * 50}%`, zIndex: isActive ? 20 : 10 }}>
                        <div ref={(node) => { counters.current[index] = node; }} data-counter={index} className="relative origin-top-left" style={{ transform: `rotate(${-initialAngle.current}deg)` }}>
                          <div className="absolute left-0 top-0 w-full -translate-x-1/2">
                            <div ref={(node) => { gondolas.current[index] = node; }} data-pendulum={index} className="relative origin-top">
                              <span aria-hidden="true" className="mx-auto block h-2.5 w-0.5 rounded-full bg-foreground/25" />
                              <button
                                type="button"
                                data-gondola={index}
                                aria-label={`Ver ${item.title}, ${index + 1} de ${total}`}
                                aria-current={isActive ? "true" : undefined}
                                aria-controls={labelId}
                                onClick={() => { if (performance.now() >= suppressClickUntil.current) request(index); }}
                                className={`relative block w-full rounded-lg border p-1 shadow-lg shadow-black/15 ${isActive ? "border-ouro-claro bg-black text-ouro-claro ring-4 ring-ouro-claro/30" : "border-ouro-claro/60 bg-white text-tinta hover:border-ouro"} ${focusRing}`}
                                style={{ transform: `scale(${isActive ? 1.12 : 1})`, transition: reducedMotion ? "none" : "transform 320ms ease" }}
                              >
                                <span className="relative block aspect-square overflow-hidden rounded-[5px] @min-[480px]/stage:aspect-[4/5] bg-muted"><Photo item={item} thumbnail /></span>
                                <span aria-hidden="true" className="flex min-h-[2.4em] items-center justify-center px-0.5 py-1 text-center font-display text-[length:clamp(0.65rem,2.7cqw,1.05rem)] leading-[1.1]">{item.title}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </React.Fragment>
                  );
                })}
              </div>
              </div>
            </div>
            <p id={helpId} className="mt-1 text-center text-[10px] tracking-wide text-muted-foreground">Arraste para o lado <span aria-hidden="true" className="px-1.5 text-ouro">/</span> role ou use ← →</p>
          </div>
          <div data-detail-panel id={labelId} className="vidro mx-auto flex w-full max-w-[370px] min-w-0 flex-col rounded-2xl p-3">
            <div className="relative aspect-[4/5] min-w-0 overflow-hidden rounded-xl bg-muted">
              {previous && view.previous !== view.index && <div ref={previousRef} data-previous-photo aria-hidden="true" className="absolute inset-0" style={{ opacity: 0 }}><Photo item={previous} /></div>}
              <div ref={photoRef} data-current-photo className="absolute inset-0"><Photo item={current} /></div>
              <span aria-hidden="true" className="absolute inset-0 rounded-xl ring-1 ring-inset ring-foreground/10" />
            </div>
            <div className="min-w-0 px-3 pb-2 pt-5">
              <div ref={captionRef} data-caption className="min-h-36">
                <h3 className="font-display text-3xl font-medium leading-tight">{current.title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{current.description ?? [current.discipline, current.year].filter(Boolean).join(", ")}</p>
              </div>
              {current.href && <a href={current.href} target="_blank" rel="noopener noreferrer" className={`mt-3 flex min-h-12 items-center justify-center bg-primary px-4 font-medium text-primary-foreground transition-colors hover:bg-ouro ${focusRing}`}>Agendar pelo WhatsApp</a>}
              <div className="mt-4 flex items-center gap-2">
                <button type="button" data-previous aria-label="Procedimento anterior" disabled={total < 2} onClick={() => request(selected - 1)} className={`flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-background hover:bg-accent disabled:opacity-40 ${focusRing}`}><ArrowLeft className="size-3.5" aria-hidden="true" /></button>
                <button type="button" data-next aria-label="Próximo procedimento" disabled={total < 2} onClick={() => request(selected + 1)} className={`flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-40 ${focusRing}`}><ArrowRight className="size-3.5" aria-hidden="true" /></button>
                <span aria-hidden="true" className="ml-auto font-mono text-[10px] tabular-nums text-muted-foreground">{String(view.index + 1).padStart(2, "0")}<span className="px-1 text-border">/</span>{String(total).padStart(2, "0")}</span>
                {autoplay && !reducedMotion && total > 1 && <button data-autoplay-control type="button" aria-label={paused ? "Retomar o giro automático" : "Pausar o giro automático"} onClick={() => setPaused(!paused)} className={`flex size-8 shrink-0 items-center justify-center rounded-full border border-border ${focusRing}`}>{paused ? <Play className="size-3" aria-hidden="true" /> : <Pause className="size-3" aria-hidden="true" />}</button>}
              </div>
            </div>
          </div>
        </div>
      )}
      <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">{announcement}</span>
    </div>
  );
}

export default FerrisWheelGallery;
