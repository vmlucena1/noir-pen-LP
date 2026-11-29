/* All page copy in one place. Facts come from the original page; the FAQ only
   restates them. Copy is in Brazilian Portuguese; the name NOIR PEN, the
   model code NP-001 and technical designations (Al 6061-T6, 440C) stay as-is. */

export const PRICE = "US$ 280"

export const NAV_SECTIONS = [
  { href: "#mechanism", title: "Mecanismo", desc: "Peso, geometria e pena: três afirmações físicas." },
  { href: "#material", title: "Material", desc: "Alumínio aeroespacial, anodizado de dentro para fora." },
  { href: "#specifications", title: "Especificação", desc: "A caneta desmontada, peça por peça." },
]

export const HERO_SPECS = [
  { k: "Peso", v: "28 g" },
  { k: "Comprimento", v: "138 mm" },
  { k: "Empunhadura Ø", v: "12,0 mm" },
  { k: "Pena", v: "Ir 0,5", tip: "Pena de aço inoxidável com ponta de irídio, 0,5 mm." },
  { k: "Corpo", v: "Al 6061-T6", tip: "Alumínio aeroespacial, solubilizado e envelhecido artificialmente." },
  { k: "Acabamento", v: "Tipo II", tip: "Anodização Tipo II: uma camada de óxido que cresce 10–12 μm para dentro da superfície." },
]

export const HERO_DATA = ["Frete grátis para todo o mundo", "Garantia de 10 anos"]

export const PRINCIPLES = [
  {
    n: "01", title: "Peso", datum: "28 g",
    body: "Um viés de 15 g na ponta da empunhadura desloca o centro de massa três milímetros à frente do centro — equilíbrio sem precisar de um contrapeso na tampa.",
  },
  {
    n: "02", title: "Geometria", datum: "12,0 mm Ø",
    body: "Fina o bastante para a mão se fechar por completo. O leve afunilamento à frente — de 12,0 para 10,8 mm em 18 mm — acomoda os dedos sem ressalto nem quebra na seção de empunhadura.",
  },
  {
    n: "03", title: "Pena", datum: "Ir 0,5 mm",
    body: "Ponta de irídio de meio milímetro. Rígida o bastante para deslizar sem flexionar, suave o bastante para escrever em qualquer ângulo entre 40° e 60°. Apenas preto.",
  },
]

export const MATERIAL_TABS = [
  {
    id: "alloy", label: "Liga", datum: "Al 6061-T6",
    body: "Alumínio aeroespacial — não “alumínio premium” nem “de grau aeronáutico”. A têmpera 6061-T6 especifica com precisão o processo de tratamento e envelhecimento: solubilizado e, depois, envelhecido artificialmente até a dureza máxima. A mesma liga, com a mesma especificação, usada em quadros de bicicleta, painéis estruturais de aeronaves e corpos de câmeras.",
  },
  {
    id: "anodize", label: "Anodização", datum: "Tipo II · 10–12 μm",
    body: "A anodização Tipo II não é um revestimento. Ela cresce a partir da superfície do alumínio como uma camada de óxido de 10–12 μm de profundidade. A cor não é aplicada — fica presa dentro do material. Não pode descascar porque não é uma camada: é a própria superfície, transformada.",
  },
  {
    id: "clip", label: "Clipe", datum: "Inox 440C",
    body: "O clipe é de aço inoxidável 440C, temperado. Onde o corpo é de alumínio, o clipe é de aço: é a peça que precisa voltar à posição contra o bolso, todas as vezes.",
  },
]

/* exploded-view callouts, in the order they are pointed at */
export const PARTS = [
  { part: "nib", side: "above", title: "Pena", rows: [["Material da pena", "Aço inox, ponta de irídio"], ["Tamanho da pena", "0,5 mm"]] },
  { part: "grip", side: "below", title: "Empunhadura", rows: [["Diâmetro da empunhadura", "12,0 → 10,8 mm"]] },
  { part: "cartridge", side: "above", title: "Abastecimento", rows: [["Sistema de abastecimento", "Cartucho/conversor, padrão internacional"], ["Cor da tinta", "Apenas preto"]] },
  { part: "body", side: "below", title: "Corpo", rows: [["Material do corpo", "Al 6061-T6"], ["Tratamento de superfície", "Anodização Tipo II, preto fosco"], ["Comprimento, corpo", "138 mm"]] },
  { part: "cap", side: "below", title: "Tampa", rows: [["Diâmetro da tampa", "13,5 mm"], ["Comprimento, com tampa atrás", "154 mm"]] },
  { part: "clip", side: "above", title: "Clipe", rows: [["Clipe", "Inox 440C, temperado"]] },
] as const

/* full table; `imperial` is shown when the unit toggle is set to in / oz */
export const SPEC_TABLE: { k: string; v: string; imperial?: string }[] = [
  { k: "Modelo", v: "NOIR PEN NP-001" },
  { k: "Material do corpo", v: "Al 6061-T6" },
  { k: "Tratamento de superfície", v: "Anodização Tipo II, preto fosco" },
  { k: "Clipe", v: "Inox 440C, temperado" },
  { k: "Material da pena", v: "Aço inox, ponta de irídio" },
  { k: "Tamanho da pena", v: "0,5 mm", imperial: "0,020 in" },
  { k: "Sistema de abastecimento", v: "Cartucho/conversor, padrão internacional" },
  { k: "Comprimento, corpo", v: "138 mm", imperial: "5,43 in" },
  { k: "Comprimento, com tampa atrás", v: "154 mm", imperial: "6,06 in" },
  { k: "Diâmetro da empunhadura", v: "12,0 → 10,8 mm", imperial: "0,47 → 0,43 in" },
  { k: "Diâmetro da tampa", v: "13,5 mm", imperial: "0,53 in" },
  { k: "Peso, corpo", v: "21 g", imperial: "0,74 oz" },
  { k: "Peso, com tampa", v: "28 g", imperial: "0,99 oz" },
  { k: "Cor da tinta", v: "Apenas preto" },
]

export const QUOTES = [
  { q: "Depois de seis meses, parei de notá-la. É o maior elogio que conheço.", who: "Designer industrial", where: "São Paulo", initials: "SP" },
  { q: "Levo no bolso da camisa. Não é um objeto que carrego — é uma prática que tenho.", who: "Arquiteto", where: "Berlim", initials: "BE" },
  { q: "O clipe é a única coisa que eu mudaria. Eu não mudaria o clipe.", who: "Editor", where: "Tóquio", initials: "TK" },
  { q: "Ela escreve em preto. Tudo o que preciso escrever é preto.", who: "Calígrafo", where: "Kyoto", initials: "KY" },
]

export const FAQ = [
  {
    q: "Quando é enviada?",
    a: "Em até 48 horas após o pedido. O frete é grátis para todo o mundo.",
  },
  {
    q: "Qual tinta ela usa?",
    a: "Cartuchos padrão internacional, ou um conversor para tinta de frasco. A NOIR é feita para uma cor só: preto.",
  },
  {
    q: "O acabamento desgasta?",
    a: "A anodização Tipo II não é um revestimento. É uma camada de óxido que cresce 10–12 μm para dentro do próprio alumínio, então não há nada na superfície para descascar.",
  },
  {
    q: "Por que alumínio?",
    a: "O Al 6061-T6 mantém a caneta em 28 g com tampa, com o peso concentrado na empunhadura. É a mesma liga e têmpera usada em painéis estruturais de aeronaves e corpos de câmeras.",
  },
  {
    q: "O que a garantia cobre?",
    a: "Toda NP-001 tem garantia mecânica de dez anos.",
  },
]

export const COUNTRIES = [
  "África do Sul", "Alemanha", "Argentina", "Austrália", "Áustria", "Bélgica", "Brasil", "Canadá",
  "Chile", "China", "Colômbia", "Coreia do Sul", "Dinamarca", "Emirados Árabes Unidos", "Espanha",
  "Estados Unidos", "Finlândia", "França", "Grécia", "Hong Kong", "Índia", "Irlanda", "Israel",
  "Itália", "Japão", "México", "Noruega", "Nova Zelândia", "Países Baixos", "Polônia", "Portugal",
  "Reino Unido", "Singapura", "Suécia", "Suíça", "Taiwan", "Tchéquia",
]
