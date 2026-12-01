import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type SlideTab = { href: string; label: string };

type Position = { left: number; width: number; opacity: number };

export function SlideTabs({
  tabs,
  selected,
  onSelect,
  className,
}: {
  tabs: SlideTab[];
  /** Índice do botão marcado; -1 quando nenhum está. */
  selected: number;
  onSelect?: (index: number) => void;
  className?: string;
}) {
  const [position, setPosition] = useState<Position>({ left: 0, width: 0, opacity: 0 });
  const [hovered, setHovered] = useState<number | null>(null);
  const tabsRef = useRef<(HTMLLIElement | null)[]>([]);
  const current = hovered ?? selected;

  const place = useCallback(() => {
    const tab = tabsRef.current[current];
    if (tab) setPosition({ left: tab.offsetLeft, width: tab.offsetWidth, opacity: 1 });
    else setPosition((p) => ({ ...p, opacity: 0 }));
  }, [current]);

  useEffect(() => {
    place();
    // A largura dos botões muda quando a fonte carrega ou a janela é redimensionada.
    document.fonts?.ready.then(place);
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [place]);

  return (
    <ul
      onMouseLeave={() => setHovered(null)}
      className={cn(
        "relative isolate flex w-fit rounded-full bg-white/70 p-1 shadow-[0_2px_8px_rgba(0,0,0,0.1),inset_2px_2px_1px_-2px_rgba(0,0,0,0.8),inset_-2px_-2px_1px_-2px_rgba(0,0,0,0.8),inset_0_0_6px_3px_rgba(0,0,0,0.1)] backdrop-blur-md",
        className,
      )}
    >
      {tabs.map((tab, i) => (
        <li
          key={tab.href}
          ref={(el) => {
            tabsRef.current[i] = el;
          }}
          onMouseEnter={() => setHovered(i)}
          className="relative z-10 text-white mix-blend-difference"
        >
          <a
            href={tab.href}
            aria-current={i === selected ? "location" : undefined}
            onClick={() => onSelect?.(i)}
            onFocus={() => setHovered(i)}
            onBlur={() => setHovered(null)}
            className="block whitespace-nowrap rounded-full px-3 py-2.5 text-xs font-semibold uppercase xl:px-5"
          >
            {tab.label}
          </a>
        </li>
      ))}
      <motion.li
        aria-hidden="true"
        initial={false}
        animate={position}
        className="absolute bottom-1 top-1 z-0 rounded-full bg-black"
      />
    </ul>
  );
}
