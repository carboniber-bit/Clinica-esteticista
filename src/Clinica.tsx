import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, MapPin, MessageCircle, Star } from "lucide-react";
import * as D from "@/lib/dados";

type Cena = { id: string; nome: string; alt: string; ilustrativa: boolean; pos: string };

const CENAS: Cena[] = [
  { id: "sala-escura", nome: "Sala de atendimento", alt: "Sala com cadeira de atendimento e armários pretos", ilustrativa: true, pos: "50% 50%" },
  { id: "sala-clara", nome: "Sala de tratamento", alt: "Sala de tratamento clara com maca e iluminação de teto", ilustrativa: true, pos: "50% 60%" },
  { id: "consulta", nome: "Consultório", alt: "Atendimento dentro da clínica", ilustrativa: false, pos: "50% 40%" },
];

const botao = "inline-flex min-h-12 items-center justify-center gap-2 px-6 py-3 font-medium transition-colors";

export default function Clinica() {
  const [i, setI] = useState(0);
  const reduzir = useReducedMotion();
  const cena = CENAS[i];

  return (
    <div className="relative min-h-svh overflow-hidden bg-black font-sans text-white">
      {/* Fundo: a foto ocupa a tela toda */}
      <AnimatePresence>
        <motion.img
          key={cena.id}
          src={`/img/${cena.id}.webp`}
          alt={`${cena.ilustrativa ? "Imagem ilustrativa: " : ""}${cena.alt}`}
          initial={{ opacity: 0, scale: reduzir ? 1 : 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduzir ? 0 : 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: cena.pos }}
        />
      </AnimatePresence>
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10 max-sm:from-black/80 max-sm:via-black/60 max-sm:to-black/70" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />

      <div className="relative z-10 mx-auto flex min-h-svh w-full max-w-7xl flex-col px-5 py-6 sm:px-8">
        <header className="flex items-center justify-between">
          <a href="/" className="font-display text-3xl text-ouro-claro" aria-label="Julia Marquezine Estética, voltar ao início">JM</a>
          <a href="/" className="vidro-escuro inline-flex min-h-11 items-center gap-2 px-4 text-sm hover:bg-white hover:text-tinta">
            <ArrowLeft className="size-4" aria-hidden="true" /> Voltar ao site
          </a>
        </header>

        <main className="flex flex-1 flex-col justify-center py-12">
          <motion.div
            initial={reduzir ? false : { opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-xl"
          >
            <p className="flex items-center gap-2 text-ouro-claro">
              <MapPin className="size-4" aria-hidden="true" /> Bussocaba, Osasco
            </p>
            <h1 className="mt-4 font-display text-5xl font-medium leading-[1.05] sm:text-7xl">Conheça a clínica</h1>
            <p className="mt-6 max-w-md text-lg text-white/85">
              Um espaço para cuidar do rosto e da pele, com atendimento da Dra. Julia e também cílios e sobrancelhas.
            </p>

            <ul className="mt-8 flex flex-wrap gap-2 text-sm">
              {["Limpeza de pele", "Peeling químico", "Botox", "Lábios", "PEIM"].map((s) => (
                <li key={s} className="vidro-escuro px-3 py-1.5">{s}</li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <a href={D.whatsapp()} target="_blank" rel="noopener noreferrer" className={`${botao} bg-ouro-claro text-tinta hover:bg-white`}>
                <MessageCircle className="size-4" aria-hidden="true" /> Agendar no WhatsApp
              </a>
              <a href={D.MAPA_ROTA} target="_blank" rel="noopener noreferrer" className={`${botao} vidro-escuro hover:bg-white hover:text-tinta`}>
                Como chegar <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            </div>

            <dl className="mt-10 grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-3 border-t border-white/25 pt-6 text-sm">
              <dt className="text-white/60">Endereço</dt>
              <dd>{D.ENDERECO}</dd>
              <dt className="text-white/60">Telefone</dt>
              <dd><a href={D.TEL_LINK} className="underline underline-offset-4">{D.TELEFONE}</a></dd>
              <dt className="text-white/60">Google</dt>
              <dd className="flex items-center gap-1.5">
                <Star className="size-4 fill-ouro-claro text-ouro-claro" aria-hidden="true" /> {D.NOTA.valor} ({D.NOTA.total} avaliações)
              </dd>
            </dl>
          </motion.div>
        </main>

        <footer className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div role="tablist" aria-label="Ambientes" className="flex gap-2">
            {CENAS.map((c, n) => (
              <button
                key={c.id}
                role="tab"
                aria-selected={n === i}
                aria-label={c.nome}
                onClick={() => setI(n)}
                className={`relative size-16 overflow-hidden border transition sm:size-20 ${n === i ? "border-ouro-claro" : "border-white/30 opacity-70 hover:opacity-100"}`}
              >
                <img src={`/img/${c.id}.webp`} alt="" className="h-full w-full object-cover" style={{ objectPosition: c.pos }} />
              </button>
            ))}
          </div>
          <p className="text-sm text-white/80" aria-live="polite">
            {cena.nome}
            {cena.ilustrativa && <span className="ml-2 border border-ouro-claro/60 bg-black/50 px-2 py-0.5 text-xs">Imagem ilustrativa</span>}
          </p>
        </footer>
      </div>
    </div>
  );
}
