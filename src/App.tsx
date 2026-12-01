import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { cubicBezier, motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Menu, MessageCircle, Star, X } from "lucide-react";
import AnimatedContentJs from "@/components/motion/AnimatedContent";
import FluxLinesJs from "@/components/motion/FluxLines";
import { LiquidText } from "@/components/motion/liquid-text";
import { SlideTabs } from "@/components/motion/slide-tabs";
import { ZoomLayers, type ZoomLayer } from "@/components/motion/zoom-parallax";
import { Comparador } from "@/components/Comparador";
import * as D from "@/lib/dados";

const AnimatedContent = AnimatedContentJs as ComponentType<Record<string, unknown>>;
const FluxLines = FluxLinesJs as ComponentType<Record<string, unknown>>;

const nav = [
  { href: "#servicos", label: "Serviços" },
  { href: "#resultados", label: "Resultados" },
  { href: "#sobre", label: "Sobre" },
  { href: "#avaliacoes", label: "Avaliações" },
  { href: "#contato", label: "Contato" },
];

const container = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const titulo = "font-display text-4xl font-medium leading-[1.1] sm:text-6xl";
const botao = "inline-flex min-h-12 items-center justify-center gap-2 px-6 py-3 font-medium transition-colors";
const botaoEscuro = `${botao} bg-tinta text-white hover:bg-vinho`;

const Reveal = ({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) => (
  <AnimatedContent distance={60} duration={0.9} ease="power3.out" threshold={0.1} delay={delay} className={className}>
    {children}
  </AnimatedContent>
);

const Fora = ({ href, className, children }: { href: string; className?: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
    {children}
  </a>
);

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
    <header className={`fixed inset-x-0 top-0 z-50 ${aberto ? "bg-parede" : "bg-parede/85 backdrop-blur-md"}`}>
      <div className={`${container} flex h-20 items-center justify-between`}>
        <a href="#inicio" className="flex items-center gap-3">
          <span aria-hidden="true" className="font-display text-3xl leading-none text-ouro">JM</span>
          <span className="text-xs uppercase leading-5 tracking-[0.3em]">Julia Marquezine</span>
        </a>
        <nav aria-label="Principal" className="hidden lg:block">
          <SlideTabs tabs={nav} selected={secao} />
        </nav>
        <div className="hidden lg:block">
          <Fora href={D.whatsapp()} className={botaoEscuro}>Agendar horário</Fora>
        </div>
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

function Hero() {
  return (
    <section id="inicio" className="relative isolate overflow-hidden pt-20">
      <div className={`${container} grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-8 pb-14 pt-6 lg:min-h-[max(40rem,calc(100svh-5rem))] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:content-center`}>
          <h1 className="entra min-w-0 lg:col-start-1 lg:row-start-1 lg:self-end">
            <span className="sr-only">Julia Marquezine Estética, em Osasco</span>
            <div aria-hidden="true" className="-mx-2">
              <LiquidText text={"Julia\nMarquezine"} align="left" autoplay={false} tone="light" color="#80601f" highlight="#e8cf8f" fontSize={230} fontWeight={500} fontFamily="Bodoni Moda Variable" />
            </div>
          </h1>
          <div className="entra order-last lg:order-none lg:col-start-1 lg:row-start-2 lg:self-start" style={{ animationDelay: ".35s" }}>
            <p className="mt-4 max-w-md text-2xl font-light leading-snug sm:text-3xl">
              Estética para o rosto e a pele, com atendimento em Bussocaba, Osasco.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Fora href={D.whatsapp()} className={botaoEscuro}>
                <MessageCircle className="size-4" aria-hidden="true" /> Agendar pelo WhatsApp
              </Fora>
              <a href="#resultados" className={`${botao} border border-tinta/30 hover:border-tinta hover:bg-white`}>Ver resultados</a>
            </div>
            <a href="#avaliacoes" className="mt-7 flex items-center gap-2">
              <Star className="size-5 fill-ouro-claro text-ouro" aria-hidden="true" />
              {D.NOTA.valor} no Google, com {D.NOTA.total} avaliações
            </a>
          </div>
        <div className="relative mx-auto w-full max-w-[34rem] pb-3 pr-3 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div aria-hidden="true" className="absolute inset-0 left-3 top-3 border border-ouro-claro" />
          <img src="/img/julia.webp" alt="Julia Marquezine, de jaleco branco, diante do letreiro dourado da clínica" width={768} height={768} fetchPriority="high" className="abre relative w-full" />
        </div>
      </div>
    </section>
  );
}

/* Faixa corrida com os serviços */
function Faixa() {
  const itens = [...D.SERVICOS.map((s) => s.nome), "Cílios", "Sobrancelhas"];
  return (
    <div aria-hidden="true" className="overflow-hidden bg-vinho py-5 text-ouro-claro">
      <div className="correr flex w-max">
        {[0, 1].map((g) => (
          <ul key={g} className="flex">
            {[...itens, ...itens].map((t, i) => (
              <li key={i} className="flex items-center gap-10 whitespace-nowrap pr-10 font-display text-2xl">
                {t}
                <span className="size-1.5 rotate-45 bg-current" />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

function Servicos() {
  const [ativo, setAtivo] = useState(0);
  return (
    <section id="servicos" className={`${container} py-24 lg:py-32`}>
      <Reveal>
        <h2 className={`${titulo} max-w-3xl`}>Procedimentos com a Dra.&nbsp;Julia</h2>
        <p className="mt-5 max-w-xl text-lg text-tinta/75">Toque em um procedimento para tirar dúvidas e agendar pelo WhatsApp.</p>
      </Reveal>
      <div className="mt-12 grid gap-12 lg:grid-cols-[1.25fr_1fr]">
        <ul className="border-t border-tinta">
          {D.SERVICOS.map((s, i) => (
            <li key={s.nome} className="border-b border-tinta/20" onMouseEnter={() => setAtivo(i)} onFocus={() => setAtivo(i)}>
              <Fora
                href={D.whatsapp(`Olá, Julia! Vim pelo site e quero saber sobre ${s.msg}.`)}
                className="group grid grid-cols-[4.5rem_1fr_auto] items-center gap-4 py-6 transition-colors hover:bg-white lg:grid-cols-[1fr_auto] lg:px-4"
              >
                <img src={`/img/${s.foto}.webp`} alt="" loading="lazy" className={`size-[4.5rem] bg-marmore lg:hidden ${s.ajuste ? "object-contain" : "object-cover"}`} />
                <span>
                  <h3 className="font-display text-2xl sm:text-4xl">{s.nome}</h3>
                  <span className="mt-2 block max-w-md leading-relaxed text-tinta/70">{s.texto}</span>
                </span>
                <ArrowUpRight className="size-7 text-ouro transition-transform group-hover:rotate-45" aria-hidden="true" />
              </Fora>
            </li>
          ))}
        </ul>
        <div className="hidden lg:block">
          <div className="sticky top-28 aspect-[4/5] overflow-hidden bg-marmore">
            {D.SERVICOS.map((s, i) => (
              <img
                key={s.nome}
                src={`/img/${s.foto}.webp`}
                alt={i === ativo ? s.alt : ""}
                aria-hidden={i !== ativo}
                loading="lazy"
                className={`absolute inset-0 h-full w-full transition-all duration-700 ${s.ajuste ? "object-contain p-8" : "object-cover"} ${i === ativo ? "scale-100 opacity-100" : "scale-110 opacity-0"}`}
              />
            ))}
          </div>
        </div>
      </div>
      <Reveal>
        <p className="mt-10 max-w-2xl text-lg">
          No espaço você também encontra cuidados com cílios e sobrancelhas.{" "}
          <Fora href={D.whatsapp("Olá! Vim pelo site e quero saber sobre cílios e sobrancelhas.")} className="font-medium text-ouro underline underline-offset-4">
            Perguntar sobre cílios e sobrancelhas
          </Fora>
        </p>
      </Reveal>
    </section>
  );
}

function Resultados() {
  return (
    <section id="resultados" className="bg-marmore py-24 lg:py-32">
      <div className={container}>
        <Reveal>
          <h2 className={titulo}>Antes e depois</h2>
          <p className="mt-5 max-w-xl text-lg text-tinta/75">Arraste a linha sobre a foto para comparar os registros de lábios feitos na clínica.</p>
        </Reveal>
        <div className="mt-12 grid gap-10 md:grid-cols-2">
          <Comparador id="labios1" legenda="Lábios, registro 1" />
          <Comparador id="labios2" legenda="Lábios, registro 2" />
        </div>
        <p className="mt-8 max-w-2xl text-sm text-tinta/70">
          Fotos recortadas para facilitar a comparação, sem retoque. Ângulo e luz podem variar. Os resultados mudam de pessoa para pessoa e dependem de avaliação profissional.
        </p>
      </div>
    </section>
  );
}

function Sobre() {
  return (
    <section id="sobre" className={`${container} grid items-center gap-12 py-24 lg:grid-cols-2 lg:gap-20 lg:py-32`}>
      <Reveal>
        <img src="/img/consulta.webp" alt="Julia conversando com uma cliente na sala de atendimento" width={475} height={600} loading="lazy" className="mx-auto w-full max-w-[30rem]" />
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
            <li key={t} className="grid grid-cols-[3rem_1fr] gap-2 border-t border-tinta/20 py-5">
              <span aria-hidden="true" className="font-display text-4xl leading-none text-ouro">{i + 1}</span>
              <div>
                <h3 className="text-xl font-medium">{t}</h3>
                <p className="text-tinta/70">{d}</p>
              </div>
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
const bloco = (texto: string, cor: string): ZoomLayer => ({
  node: <div className={`grid h-full w-full place-items-center p-2 text-center font-display text-[4.5vw] leading-tight sm:text-[2.4vw] ${cor}`}>{texto}</div>,
});

const camadas: ZoomLayer[] = [
  foto("julia", "Julia Marquezine diante do letreiro da clínica", "50% 55%"),
  foto("produtos", "Produtos usados no atendimento"),
  foto("consulta", "Atendimento na clínica", "50% 40%"),
  bloco("Bussocaba, Osasco", "bg-vinho text-white"),
  foto("limpeza", "", "50% 45%"),
  bloco("Cílios e sobrancelhas", "bg-marmore text-tinta"),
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
        <motion.p style={{ opacity: legenda }} className="absolute bottom-6 left-5 z-10 max-w-[75%] bg-tinta px-4 py-3 text-sm text-white sm:left-8">
          {D.ENDERECO}
        </motion.p>
      </div>
    </div>
  );
}

function Espaco() {
  const reduzir = useReducedMotion();
  return (
    <section aria-labelledby="titulo-espaco" className="border-t border-tinta/10 pt-24">
      <div className={container}>
        <Reveal>
          <h2 id="titulo-espaco" className={titulo}>Por dentro da clínica</h2>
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
              <figure className="border-t border-tinta pt-6">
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
    <section id="contato" className="relative isolate overflow-hidden bg-[#160d0f] py-24 text-white lg:py-32">
      {!reduzir && (
        <div aria-hidden="true" className="absolute inset-0 -z-10 opacity-50">
          <FluxLines colors={["#4a1f28", "#a8843f", "#e8cf8f"]} glow={1.3} rimWidth={0.2} lineWidth={1} flowDirection="down" mouseInteraction clickSwirl speed={0.25} turbulence={0.6} shimmer={1} />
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
            <a href={D.TEL_LINK} className={`${botao} border border-white/50 bg-black/30 hover:bg-white hover:text-tinta`}>Ligar para {D.TELEFONE}</a>
          </div>
        </Reveal>
        <Reveal delay={0.12}>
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
        <Servicos />
        <Resultados />
        <Sobre />
        <Espaco />
        <Avaliacoes />
        <Contato />
      </main>
      <footer className={`${container} flex flex-col gap-3 py-10 pb-24 text-sm text-tinta/70 sm:flex-row sm:justify-between sm:pb-24`}>
        <p>© {new Date().getFullYear()} Julia Marquezine Estética.</p>
        <p>O conteúdo deste site não substitui uma avaliação profissional.</p>
      </footer>
      <a
        href={D.whatsapp()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chamar no WhatsApp"
        className="fixed bottom-4 right-4 z-40 grid size-14 place-items-center rounded-full bg-[#25d366] text-black shadow-lg transition-transform hover:scale-105"
      >
        <MessageCircle aria-hidden="true" />
      </a>
    </>
  );
}
