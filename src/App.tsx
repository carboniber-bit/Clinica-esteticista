import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { cubicBezier, motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Menu, MessageCircle, Star, X } from "lucide-react";
import AnimatedContentJs from "@/components/motion/AnimatedContent";
import FluxLinesJs from "@/components/motion/FluxLines";
import { LiquidText } from "@/components/motion/liquid-text";
import { ZoomLayers, type ZoomLayer } from "@/components/motion/zoom-parallax";
import { Comparador } from "@/components/Comparador";
import { FerrisWheelGallery, type FerrisWheelItem } from "@/components/ui/ferris-wheel-gallery";
import * as D from "@/lib/dados";

const AnimatedContent = AnimatedContentJs as ComponentType<Record<string, unknown>>;
const FluxLines = FluxLinesJs as ComponentType<Record<string, unknown>>;

const nav = [
  { href: "#servicos", label: "Serviços" },
  { href: "#resultados", label: "Resultados" },
  { href: "#clinica", label: "Clínica" },
  { href: "#sobre", label: "Sobre" },
  { href: "#avaliacoes", label: "Avaliações" },
  { href: "#contato", label: "Contato" },
];

const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const titulo = "font-display text-4xl font-medium leading-[1.1] sm:text-6xl";
const botao = "inline-flex min-h-12 items-center justify-center gap-2 px-6 py-3 font-medium transition-colors";
const botaoEscuro = `${botao} bg-tinta text-white hover:bg-ouro`;

type RevealProps = { children: ReactNode; delay?: number; className?: string; mount?: boolean; distance?: number; threshold?: number };

const Reveal = ({ children, delay = 0, className, mount = false, distance = 50, threshold = 0.1 }: RevealProps) => (
  <AnimatedContent distance={distance} duration={0.9} ease="power3.out" blur={8} stagger={0.12} threshold={threshold} delay={delay} trigger={mount ? "mount" : "scroll"} className={className}>
    {children}
  </AnimatedContent>
);

const Fora = ({ href, className, children }: { href: string; className?: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
    {children}
  </a>
);

function useMedia(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const update = () => setMatch(m.matches);
    update();
    m.addEventListener("change", update);
    return () => m.removeEventListener("change", update);
  }, [query]);
  return match;
}

function Header() {
  const [aberto, setAberto] = useState(false);
  const [secao, setSecao] = useState(-1);

  useEffect(() => {
    const onScroll = () => {
      let atual = -1;
      nav.forEach(({ href }, i) => {
        const el = document.querySelector(href);
        if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) atual = i;
      });
      setSecao(atual);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 border-b border-ouro-claro/40 ${aberto ? "bg-white" : "bg-white/80 backdrop-blur-xl"}`}>
      <div className={`${container} flex h-20 items-center justify-between`}>
        <a href="#inicio" aria-label="Julia Marquezine Estética, início" className="font-display text-4xl leading-none text-ouro">
          JM
        </a>
        <nav aria-label="Principal" className="hidden lg:block">
          <ul className="flex gap-4 xl:gap-8">
            {nav.map((n, i) => (
              <li key={n.href}>
                <a
                  href={n.href}
                  aria-current={i === secao ? "location" : undefined}
                  className="block px-1 py-2 text-sm uppercase transition-colors hover:bg-black hover:text-ouro-claro aria-[current]:bg-black aria-[current]:text-ouro-claro"
                >
                  [{n.label}]
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          className="grid size-11 place-items-center lg:hidden"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          aria-expanded={aberto}
          onClick={() => setAberto(!aberto)}
        >
          {aberto ? <X /> : <Menu />}
        </button>
      </div>
      {aberto && (
        <nav aria-label="Menu" className="flex max-h-[calc(100dvh-5rem)] flex-col overflow-y-auto bg-parede px-5 pb-6 lg:hidden">
          {nav.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setAberto(false)} className="border-t border-tinta/10 py-4 font-display text-3xl">
              {n.label}
            </a>
          ))}
          <Fora href={D.whatsapp()} className={`${botaoEscuro} mt-4`}>Agendar horário</Fora>
        </nav>
      )}
    </header>
  );
}

/* Quatro pétalas douradas e a estrela: os pontos de cor sobre a foto em preto e branco */
const Petalas = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
    <path fill="currentColor" d="M47 47C19 47 5 33 5 5c28 0 42 14 42 42ZM53 47C53 19 67 5 95 5c0 28-14 42-42 42ZM47 53c0 28-14 42-42 42 0-28 14-42 42-42ZM53 53c28 0 42 14 42 42-28 0-42-14-42-42Z" />
  </svg>
);

const Estrela = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 100 100" aria-hidden="true" className={className}>
    <path fill="currentColor" d="m50 0 4 38 21-27-13 31 33-16-29 22 34 2-34 5 29 21-33-14 14 33-22-28-4 33-4-33-22 28 14-33-33 14 29-21-34-5 34-2L5 26l33 16-13-31 21 27Z" />
  </svg>
);

function Hero() {
  const estreito = useMedia("(max-width: 639px)");
  return (
    <section id="inicio" className="brilho relative isolate overflow-hidden pt-20">
      <div className="relative mx-auto max-w-[1440px] lg:h-[max(41rem,min(calc(100svh-5rem),58vw,52rem))]">
        <h1 className="relative px-2 pt-2 lg:px-[3%]">
          <span className="sr-only">Julia Marquezine Estética, em Bussocaba, Osasco</span>
          <Reveal mount>
          <div aria-hidden="true">
            <LiquidText
              key={estreito ? "m" : "d"}
              text={estreito ? "JULIA\nMARQUEZINE" : "JULIA MARQUEZINE"}
              align="center"
              autoplay={false}
              tone="light"
              color="#0a0a0a"
              highlight="#d8b865"
              fontSize={estreito ? 170 : 290}
              fontWeight={400}
              fontFamily="Anton"
            />
          </div>
          </Reveal>
        </h1>
        <Reveal mount delay={0.15}>
          <p className="px-5 pt-2 text-right text-xs font-semibold uppercase tracking-[0.55em] sm:text-sm lg:px-[4%]">[ Estética ]</p>
        </Reveal>

        {/* A foto passa na frente do nome */}
        <div className="pointer-events-none relative z-10 mx-auto mt-1 w-full max-w-[34rem] sm:-mt-6 lg:absolute lg:bottom-0 lg:left-[48%] lg:mt-0 lg:h-[79%] lg:w-auto lg:max-w-none lg:-translate-x-1/2">
          <img
            src="/img/julia-recorte.webp"
            alt="Julia Marquezine de jaleco branco"
            width={578}
            height={496}
            fetchPriority="high"
            className="entra recorte h-auto w-full lg:h-full lg:w-auto lg:max-w-none"
            style={{ animationDelay: ".2s" }}
          />
        </div>

        <div className="relative grid gap-8 px-5 pb-10 pt-12 sm:px-8 md:grid-cols-2 lg:static lg:block lg:p-0">
          <div className="entra relative lg:absolute lg:left-[7%] lg:top-[53%] lg:w-[30%]" style={{ animationDelay: ".4s" }}>
            <Petalas className="gira absolute -top-8 right-4 size-16 text-[#b8912f] lg:-top-20 lg:right-[16%] lg:size-20" />
            <ul className="vidro px-5 py-6 font-cartaz text-2xl uppercase leading-[1.55] xl:text-3xl">
              {["Limpeza de pele", "Peeling químico", "Botox", "PEIM"].map((t, i) => (
                <li key={t}>
                  <Reveal mount delay={0.4 + i * 0.12} distance={24}>[ {t} ]</Reveal>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:absolute lg:z-20 lg:right-[3.5%] lg:top-[47%] lg:w-[24%]">
            <Reveal mount delay={0.5}>
            <p className="max-w-md font-mono text-sm leading-7 xl:text-base xl:leading-7">
              Aqui, cada cuidado começa com uma conversa. Conte o que incomoda e o que você espera, e conheça os procedimentos para{" "}
              <mark className="whitespace-nowrap bg-black px-1 text-ouro-claro">o rosto e a pele</mark>.
            </p>
            <Fora href={D.whatsapp()} className={`${botao} mt-6 bg-black font-mono text-sm text-white hover:bg-ouro`}>Agendar pelo WhatsApp</Fora>
            </Reveal>
          </div>

          <a href="#resultados" className="group py-1 uppercase lg:absolute lg:bottom-7 lg:left-[3.5%]">
            <Reveal mount delay={0.8} distance={24}>
              <span className="flex items-center gap-2 text-sm">
                Antes e depois <ArrowUpRight className="size-4 transition-transform group-hover:rotate-45" aria-hidden="true" />
              </span>
              <span className="mt-1 block font-semibold">Ver registros</span>
            </Reveal>
          </a>
          <a href="#avaliacoes" className="uppercase leading-7 md:pr-20 md:text-right lg:z-20 lg:pr-0 lg:absolute lg:bottom-7 lg:right-20 xl:right-28">
            <Reveal mount delay={0.9} distance={24}>
              <span className="block">{D.NOTA.valor} no Google</span>
              <span className="block">{D.NOTA.total} avaliações</span>
              <span className="block">Bussocaba, Osasco</span>
            </Reveal>
          </a>
        </div>
        <Estrela className="gira absolute -bottom-16 left-[17%] hidden size-32 text-[#b8912f] lg:block" />
      </div>
    </section>
  );
}

/* Faixa corrida com os serviços */
function Faixa() {
  const itens = [...D.SERVICOS.map((s) => s.nome), "Cílios", "Sobrancelhas"];
  return (
    <div aria-hidden="true" className="relative z-20 overflow-hidden border-y border-ouro-claro bg-white py-5 text-tinta">
      <div className="correr flex w-max">
        {[0, 1].map((g) => (
          <ul key={g} className="flex">
            {[...itens, ...itens].map((t, i) => (
              <li key={i} className="flex items-center gap-10 whitespace-nowrap pr-10 font-display text-2xl">
                {t}
                <span className="size-2 rotate-45 bg-[#b8912f]" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

const RODA: FerrisWheelItem[] = D.SERVICOS.map((s) => ({
  id: s.nome,
  title: s.nome,
  description: s.texto,
  src: `/img/${s.foto}.webp`,
  alt: s.alt,
  fit: s.ajuste,
  position: s.posicao,
  href: D.whatsapp(`Olá, Julia! Vim pelo site e quero saber sobre ${s.msg}.`),
}));

function Servicos() {
  return (
    <section id="servicos" className="brilho overflow-hidden">
      <div className={`${container} py-24 lg:py-32`}>
        <Reveal>
          <h2 className={`${titulo} max-w-3xl`}>Procedimentos com a Dra.&nbsp;Julia</h2>
          <p className="mt-5 max-w-xl text-lg text-tinta/75">Gire a roda ou toque em uma caixa para conhecer cada procedimento.</p>
        </Reveal>
        <FerrisWheelGallery items={RODA} aria-label="Procedimentos" className="mt-12" />
        <Reveal>
        <p className="mt-12 max-w-2xl text-lg">
          No espaço você também encontra cuidados com cílios e sobrancelhas.{" "}
          <Fora href={D.whatsapp("Olá! Vim pelo site e quero saber sobre cílios e sobrancelhas.")} className="font-medium text-ouro underline underline-offset-4">
            Perguntar sobre cílios e sobrancelhas
          </Fora>
        </p>
        </Reveal>
      </div>
    </section>
  );
}

function Resultados() {
  return (
    <section id="resultados" className="brilho bg-black py-24 text-white lg:py-32">
      <div className={container}>
        <Reveal>
          <h2 className={titulo}>Antes e depois</h2>
          <p className="mt-5 max-w-xl text-lg text-white/75">Arraste a linha sobre a foto para comparar os registros de lábios feitos na clínica.</p>
        </Reveal>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          <Comparador id="labios1" legenda="Lábios, registro 1" />
          <Comparador id="labios2" legenda="Lábios, registro 2" />
        </div>
        <Reveal>
        <p className="mt-8 max-w-2xl text-sm text-white/65">
          Fotos recortadas para facilitar a comparação. Ângulo e luz podem variar. Os resultados mudam de pessoa para pessoa e dependem de avaliação profissional.
        </p>
        </Reveal>
      </div>
    </section>
  );
}

function Sobre() {
  return (
    <section id="sobre" className={`${container} grid items-center gap-12 py-24 lg:grid-cols-2 lg:gap-20 lg:py-32`}>
      <Reveal>
        <img src="/img/consulta.webp" alt="Julia conversando com uma cliente na sala de atendimento" width={896} height={1111} loading="lazy" className="mx-auto w-full max-w-[30rem]" />
      </Reveal>
      <Reveal delay={0.12}>
        <h2 className={titulo}>Primeiro, a conversa</h2>
        <p className="mt-6 max-w-lg text-lg leading-relaxed">
          Na Julia Marquezine Estética, você pode contar o que incomoda e o que espera antes de decidir por qualquer procedimento.
        </p>
        <ol className="mt-10">
          {[
            ["Chame no WhatsApp", "Diga o que procura e combine o melhor horário."],
            ["Avaliação", "A Dra. Julia conhece a sua pele, o seu histórico e o seu objetivo."],
            ["Procedimento e cuidados", "Você tira as dúvidas e recebe as orientações para depois."],
          ].map(([t, d], i) => (
            <li key={t} className="border-t border-tinta/20 py-5">
              <Reveal delay={i * 0.12} className="grid grid-cols-[3rem_1fr] gap-2">
                <span aria-hidden="true" className="font-display text-4xl leading-none text-ouro">{i + 1}</span>
                <div>
                  <h3 className="text-xl font-medium">{t}</h3>
                  <p className="text-tinta/70">{d}</p>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

const foto = (nome: string, alt: string, pos = "center"): ZoomLayer => ({
  node: <img src={`/img/${nome}.webp`} alt={alt} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: pos }} />,
});
/* Ambientes que não são da clínica levam a etiqueta na própria foto */
const ilustrativa = (nome: string, alt: string, pos = "center"): ZoomLayer => ({
  node: (
    <figure className="relative h-full w-full">
      <img src={`/img/${nome}.webp`} alt={`Imagem ilustrativa: ${alt}`} loading="lazy" className="h-full w-full object-cover" style={{ objectPosition: pos }} />
      <figcaption className="absolute bottom-0 left-0 bg-black/65 px-1 text-[8px] leading-4 text-white sm:text-[10px]">Ilustrativa</figcaption>
    </figure>
  ),
});
const bloco = (texto: string, cor: string): ZoomLayer => ({
  node: <div className={`grid h-full w-full place-items-center p-2 text-center font-display text-[4.5vw] leading-tight sm:text-[2.4vw] ${cor}`}>{texto}</div>,
});

const camadas: ZoomLayer[] = [
  foto("julia", "Julia Marquezine diante do letreiro da clínica", "50% 55%"),
  foto("produtos", "Produtos usados no atendimento"),
  foto("consulta", "Atendimento na clínica", "50% 40%"),
  bloco("Bussocaba, Osasco", "bg-black text-ouro-claro"),
  ilustrativa("sala-clara", "sala de atendimento clara com maca", "50% 65%"),
  ilustrativa("sala-escura", "sala com cadeira de atendimento e armários pretos"),
  bloco("Nota 5,0 no Google", "bg-ouro-claro text-tinta"),
];

/* Zoom parallax controlado pela rolagem: percurso curto, principalmente no celular */
function Zoom() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const suave = useSpring(scrollYProgress, { stiffness: 220, damping: 34, mass: 0.25 });
  const progresso = useTransform(suave, [0, 0.85], [0, 1], { ease: cubicBezier(0.4, 0, 0.6, 1) });
  const legenda = useTransform(suave, [0.75, 0.92], [0, 1]);
  return (
    <div ref={ref} className="relative h-[210vh] md:h-[260vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <ZoomLayers images={camadas} progress={progresso} />
        <motion.p style={{ opacity: legenda }} className="absolute bottom-6 left-5 z-10 max-w-[75%] border border-ouro-claro/60 bg-black/65 backdrop-blur-md px-4 py-3 text-sm text-white sm:left-8">
          {D.ENDERECO}
        </motion.p>
      </div>
    </div>
  );
}

const SALAS = [
  { id: "sala-escura", alt: "sala de atendimento com cadeira e armários pretos", pos: "50% 50%" },
  { id: "sala-clara", alt: "sala de tratamento clara com maca", pos: "50% 60%" },
];

function Clinica() {
  const reduzir = useReducedMotion();
  return (
    <section id="clinica" aria-labelledby="titulo-clinica" className="scroll-mt-20 bg-black py-20 text-white lg:py-28">
      <div className={container}>
        <Reveal>
          <h2 id="titulo-clinica" className={titulo}>Assim é por dentro</h2>
          <p className="mt-4 max-w-xl text-white/80">Um espaço pensado para o seu atendimento, em Bussocaba, Osasco.</p>
        </Reveal>
        <div className="mt-10 grid gap-4 md:grid-cols-2 md:[&:hover>figure:not(:hover)_img]:brightness-50 md:[&:hover>figure:not(:hover)_img]:grayscale">
          {SALAS.map((sala, n) => (
            <motion.figure
              key={sala.id}
              className="group relative overflow-hidden border border-ouro-claro/50 transition-shadow duration-500 hover:border-ouro-claro hover:shadow-[0_0_40px_-8px_rgba(216,184,101,0.6)]"
              initial={reduzir ? false : { clipPath: "inset(12% 12% 12% 12%)", opacity: 0, scale: 0.94 }}
              whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 1.1, delay: n * 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={`/img/${sala.id}.webp`} alt={`Imagem ilustrativa: ${sala.alt}`} loading="lazy" className="aspect-[4/5] w-full object-cover transition duration-700 ease-out motion-reduce:transition-none md:aspect-[3/4] md:group-hover:scale-110" style={{ objectPosition: sala.pos }} />
              <figcaption className="absolute bottom-3 left-3 border border-ouro-claro/60 bg-black/55 px-2 py-0.5 text-xs backdrop-blur-md transition-colors group-hover:bg-ouro-claro group-hover:text-tinta">Imagem ilustrativa</figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

function Espaco() {
  const reduzir = useReducedMotion();
  return (
    <section aria-labelledby="titulo-espaco" className="border-t border-ouro-claro/50 pt-24">
      <div className={container}>
        <Reveal>
          <h2 id="titulo-espaco" className={titulo}>Por dentro da clínica</h2>
          <p className="mt-4 text-sm text-tinta/70">As fotos marcadas como “Ilustrativa” não mostram o espaço da clínica.</p>
        </Reveal>
      </div>
      {reduzir ? (
        <div className={`${container} mt-10 grid gap-4 pb-24 sm:grid-cols-3`}>
          {["julia", "consulta", "produtos"].map((n) => (
            <img key={n} src={`/img/${n}.webp`} alt="" className="aspect-[4/5] w-full object-cover" />
          ))}
        </div>
      ) : (
        <Zoom />
      )}
    </section>
  );
}

function Avaliacoes() {
  return (
    <section id="avaliacoes" className={`${container} py-24 lg:py-32`}>
      <Reveal className="flex flex-wrap items-end justify-between gap-8">
        <h2 className={`${titulo} max-w-2xl`}>O que dizem sobre a clínica</h2>
        <p className="flex items-center gap-4">
          <span className="font-display text-8xl leading-none">{D.NOTA.valor}</span>
          <span>
            <span className="flex gap-1" role="img" aria-label="5 de 5 estrelas">
              {[0, 1, 2, 3, 4].map((i) => (
                <Star key={i} className="size-5 fill-ouro-claro text-ouro" aria-hidden="true" />
              ))}
            </span>
            <span className="mt-1 block text-sm">{D.NOTA.total} avaliações no Google</span>
          </span>
        </p>
      </Reveal>
      <ul className="mt-14 grid gap-10 lg:grid-cols-3">
        {D.AVALIACOES.map((a, i) => (
          <li key={a.nome}>
            <Reveal delay={i * 0.1}>
              <figure className="vidro h-full p-7">
                <blockquote className="font-display text-2xl italic leading-relaxed">“{a.texto}”</blockquote>
                <figcaption className="mt-5 text-ouro font-medium">{a.nome}</figcaption>
              </figure>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Contato() {
  const reduzir = useReducedMotion();
  return (
    <section id="contato" className="relative isolate overflow-hidden bg-black py-24 text-white lg:py-32">
      {!reduzir && (
        <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-50">
          <FluxLines colors={["#5c4612", "#b8912f", "#f0dca0"]} glow={1.3} rimWidth={0.2} lineWidth={1} flowDirection="down" mouseInteraction clickSwirl speed={0.25} turbulence={0.6} shimmer={1} />
        </div>
      )}
      <div className={`${container} grid gap-14 lg:grid-cols-2`}>
        <Reveal>
          <p aria-hidden="true" className="letreiro w-fit font-display text-8xl">JM</p>
          <h2 className={`${titulo} mt-6`}>Vamos agendar o seu horário?</h2>
          <p className="mt-6 max-w-md text-lg text-white/85">Mande uma mensagem para tirar dúvidas e consultar os horários disponíveis.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Fora href={D.whatsapp()} className={`${botao} bg-ouro-claro text-tinta hover:bg-white`}>
              <MessageCircle className="size-4" aria-hidden="true" /> Chamar no WhatsApp
            </Fora>
            <a href={D.TEL_LINK} className={`${botao} vidro-escuro hover:bg-white hover:text-tinta`}>Ligar para {D.TELEFONE}</a>
          </div>
        </Reveal>
        <Reveal delay={0.12} className="vidro-escuro self-start p-4">
          <iframe title="Mapa da clínica" src={D.MAPA_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="h-96 w-full border-0 bg-marmore grayscale" />
          <p className="mt-5 max-w-md">{D.ENDERECO}</p>
          <Fora href={D.MAPA_ROTA} className="mt-2 inline-flex items-center gap-1 py-2 font-medium underline underline-offset-4">
            Como chegar <ArrowUpRight className="size-4" aria-hidden="true" />
          </Fora>
        </Reveal>
      </div>
    </section>
  );
}

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Faixa />
        <Espaco />
        <Clinica />
        <Servicos />
        <Resultados />
        <Sobre />
        <Avaliacoes />
        <Contato />
      </main>
      <footer className={`${container} py-10 pb-24 text-sm text-tinta/70`}>
        <Reveal threshold={0} distance={20} className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Julia Marquezine Estética.</p>
          <p>O conteúdo deste site não substitui uma avaliação profissional.</p>
        </Reveal>
      </footer>
      <a
        href={D.whatsapp()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chamar no WhatsApp"
        className="fixed bottom-4 right-4 z-40 grid size-14 place-items-center rounded-full border border-ouro-claro bg-black/70 text-ouro-claro shadow-lg backdrop-blur-md transition-transform hover:scale-105"
      >
        <MessageCircle aria-hidden="true" />
      </a>
    </>
  );
}
