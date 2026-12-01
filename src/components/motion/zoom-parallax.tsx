"use client";

import type { ReactNode } from "react";
import { useTransform, motion, type MotionValue } from "framer-motion";

export type ZoomLayer = { src: string; alt?: string } | { node: ReactNode };

// Posição de cada imagem; a primeira fica no centro e cresce até ocupar a tela.
const positions = [
  "",
  "[&>div]:!-top-[30vh] [&>div]:!left-[5vw] [&>div]:!h-[30vh] [&>div]:!w-[35vw]",
  "[&>div]:!-top-[10vh] [&>div]:!-left-[25vw] [&>div]:!h-[45vh] [&>div]:!w-[20vw]",
  "[&>div]:!left-[27.5vw] [&>div]:!h-[25vh] [&>div]:!w-[25vw]",
  "[&>div]:!top-[27.5vh] [&>div]:!left-[5vw] [&>div]:!h-[25vh] [&>div]:!w-[20vw]",
  "[&>div]:!top-[27.5vh] [&>div]:!-left-[22.5vw] [&>div]:!h-[25vh] [&>div]:!w-[30vw]",
  "[&>div]:!top-[22.5vh] [&>div]:!left-[25vw] [&>div]:!h-[15vh] [&>div]:!w-[15vw]",
];

/**
 * Camadas do efeito ZoomParallax (máximo de 7 imagens). A rolagem é controlada
 * por quem usa o componente, por meio de `progress` (0 a 1).
 */
export function ZoomLayers({
  images,
  progress,
}: {
  images: ZoomLayer[];
  progress: MotionValue<number>;
}) {
  const scale4 = useTransform(progress, [0, 1], [1, 4]);
  const scale5 = useTransform(progress, [0, 1], [1, 5]);
  const scale6 = useTransform(progress, [0, 1], [1, 6]);
  const scale8 = useTransform(progress, [0, 1], [1, 8]);
  const scale9 = useTransform(progress, [0, 1], [1, 9]);

  const scales = [scale4, scale5, scale6, scale5, scale6, scale8, scale9];

  return (
    <>
      {images.map((layer, index) => {
        const scale = scales[index % scales.length] ?? scale4;

        return (
          <motion.div
            key={index}
            style={{ scale }}
            className={`absolute top-0 flex h-full w-full items-center justify-center ${positions[index] ?? ""}`}
          >
            <div className="relative h-[25vh] w-[25vw]">
              {"node" in layer ? (
                layer.node
              ) : (
                <img
                  src={layer.src}
                  alt={layer.alt ?? ""}
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </motion.div>
        );
      })}
    </>
  );
}
