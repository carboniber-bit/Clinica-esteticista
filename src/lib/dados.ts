// Todos os dados de contato e do negócio ficam aqui.
const WHATSAPP = "5511989613702";

export const whatsapp = (msg = "Olá, Julia! Vim pelo site e gostaria de agendar um horário.") =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

export const TELEFONE = "(11) 98961-3702";
export const TEL_LINK = "tel:+5511989613702";
export const ENDERECO = "R. Treze de Setembro, 20B, Bussocaba, Osasco - SP, 06053-050";
const BUSCA = encodeURIComponent("Clinica Estetica Julia Marquezine, R. Treze de Setembro, 20, Bussocaba, Osasco - SP, 06053-050");
export const MAPA_ROTA = `https://maps.google.com/?daddr=${BUSCA}`;
export const MAPA_EMBED = `https://maps.google.com/maps?q=${BUSCA}&z=16&output=embed`;

export const NOTA = { valor: "5,0", total: 39 };

// Avaliações do Google enviadas junto com o pedido (texto original).
export const AVALIACOES = [
  { nome: "Isabel Cristina Palma", texto: "Ambiente agradável e profissional excelente!" },
  { nome: "David C Jordan", texto: "Minha esposa gostou muito! Ambiente agradável e funcionários muito prestativos. Recomendo sem dúvidas." },
  { nome: "Cleber Marquezine", texto: "Ótimo atendimento, e serviços oferecidos de qualidade." },
];

export type Servico = { nome: string; texto: string; msg: string; foto: string; alt: string; ajuste?: "contain"; posicao?: string };

export const SERVICOS: Servico[] = [
  { nome: "Limpeza de pele", texto: "Cuidado com a pele do rosto, com atenção ao que ela precisa no dia.", msg: "limpeza de pele", foto: "limpeza-caixa", alt: "Pele do nariz em detalhe, em registro de limpeza de pele" },
  { nome: "Peeling químico", texto: "Indicado somente depois de avaliar a sua pele e tirar as suas dúvidas. Imagem ilustrativa.", msg: "peeling químico", foto: "peeling", alt: "Imagem ilustrativa: mulher deitada com produto no rosto, ao lado de um frasco de peeling" },
  { nome: "Botox", texto: "Aplicação de toxina botulínica, com avaliação antes do procedimento. Imagem ilustrativa.", msg: "toxina botulínica (Botox)", foto: "botox-frasco", alt: "Imagem ilustrativa: mão com luva segura um frasco de Botox e uma seringa" },
  { nome: "Lábios", texto: "Procedimento labial planejado em conversa com você. Veja os registros de antes e depois.", msg: "procedimento nos lábios", foto: "labios", alt: "Lábios após o procedimento" },
  { nome: "PEIM", texto: "Procedimento estético injetável para microvasos. Imagem ilustrativa.", msg: "PEIM (microvasos)", foto: "peim-aplicacao", alt: "Imagem ilustrativa: aplicação injetável no rosto de uma mulher" },
];
