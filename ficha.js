// Dados e regras das fichas. Sem DOM e sem Owlbear: o painel, os marcadores do
// token e a prévia usam este mesmo módulo.
export const CHAVE = "app.netlify.custom-rpg-extension/ficha";
export const MARCA = "app.netlify.custom-rpg-extension/marca";
export const SALA = "app.netlify.custom-rpg-extension/emojis";

// Níveis de dano da Vitalidade, na ordem de gravidade usada pelo Moirae.
export const DANOS = [
  { nome: "Ileso", cor: null },
  { nome: "Contusão", cor: "#2fbf86" },
  { nome: "Letal", cor: "#8a63c9" },
  { nome: "Agravado", cor: "#e5394c" }
];
export const NIVEIS_VITALIDADE = [
  "Ileso", "Escoriado", "Machucado · −1", "Ferido · −1", "Ferido gravemente · −2", "Espancado · −2",
  "Aleijado · −5", "Incapacitado"
];

export const REGIOES = [
  { chave: "cabeca", nome: "Cabeça", sigla: "C" },
  { chave: "torso", nome: "Torso", sigla: "T" },
  { chave: "bracoE", nome: "Braço esquerdo", sigla: "BE" },
  { chave: "bracoD", nome: "Braço direito", sigla: "BD" },
  { chave: "pernaE", nome: "Perna esquerda", sigla: "PE" },
  { chave: "pernaD", nome: "Perna direita", sigla: "PD" }
];

export const MARCAS_MOJUBA = [
  { nome: "Ferido", efeito: "−1 Ipá", sigla: "F" },
  { nome: "Lento", efeito: "−1 Ginga", sigla: "L" },
  { nome: "Confuso", efeito: "−1 Ori", sigla: "C" },
  { nome: "Abalado", efeito: "−1 Gan", sigla: "A" }
];

const VAMPIRO = {
  formato: "vitalidade",
  trilhas: [
    { chave: "vontade", max: "vontadeMax", rotulo: "Força de Vontade", padrao: 5, cor: "#f1ca85", forma: "losango" },
    { chave: "sangue", max: "sangueMax", rotulo: "Pontos de Sangue", padrao: 10, cor: "#c8203f", forma: "gota" }
  ]
};

export const SISTEMAS = {
  dnd: { nome: "D&D 5e (2014)", formato: "barra", vida: "Vida", defesa: "CA", temp: true, desloc: true, percepcao: true },
  dnd55: { nome: "D&D 5.5e (2024)", formato: "barra", vida: "Vida", defesa: "CA", temp: true, desloc: true, percepcao: true },
  vampiro: { nome: "Vampiro: A Máscara · V20", ...VAMPIRO },
  trevas: { nome: "Vampiro: A Idade das Trevas", ...VAMPIRO },
  anoum: { nome: "Ano Um: Apocalipse", formato: "regioes" },
  mojuba: {
    nome: "Mojubá", formato: "mojuba",
    trilhas: [
      { chave: "axe", max: "axeMax", rotulo: "Axé", padrao: 4, cor: "#3fc08d", forma: "circulo" },
      { chave: "ejo", max: "ejoMax", rotulo: "Ejó", padrao: 6, inicial: 0, cor: "#e88a2c", forma: "circulo" }
    ]
  },
  ordem: {
    nome: "Ordem Paranormal", formato: "barra", vida: "PV", defesa: "Defesa",
    // Barras no token, abaixo da vida. Os valores são os campos de `recursos`.
    barras: [
      { chave: "pe", max: "peMax", sigla: "PE", nome: "Pontos de Esforço", cor: "#a8741a" },
      { chave: "san", max: "sanMax", sigla: "SAN", nome: "Sanidade", cor: "#2f6fc4" }
    ],
    recursos: [
      { chave: "pe", rotulo: "PE" }, { chave: "peMax", rotulo: "PE máx." },
      { chave: "san", rotulo: "Sanidade" }, { chave: "sanMax", rotulo: "Sanidade máx." }
    ]
  },
  cthulhu: {
    nome: "Chamado de Cthulhu", formato: "barra", vida: "PV",
    barras: [
      { chave: "san", max: "sanMax", maxPadrao: 99, sigla: "SAN", nome: "Sanidade", cor: "#8a63c9" },
      { chave: "pm", max: "pmMax", maxPadrao: 20, sigla: "PM", nome: "Pontos de Magia", cor: "#3d9cff" }
    ],
    recursos: [
      { chave: "san", rotulo: "Sanidade" }, { chave: "sanMax", rotulo: "Sanidade máx.", padrao: 99 },
      { chave: "pm", rotulo: "Pontos de Magia" }, { chave: "pmMax", rotulo: "Pontos de Magia máx.", padrao: 20 }
    ]
  },
  tormenta: {
    nome: "Tormenta20", formato: "barra", vida: "PV", defesa: "Defesa", temp: true,
    trilhas: [{ chave: "pm", max: "pmMax", rotulo: "Pontos de Mana", padrao: 3, cor: "#3d9cff", forma: "losango" }]
  },
  mutant: {
    nome: "Mutant: Ano Zero", formato: "trilhas",
    trilhas: [
      { chave: "forca", max: "forcaMax", rotulo: "Força", padrao: 4, cor: "#e5394c", forma: "circulo" },
      { chave: "agilidade", max: "agilidadeMax", rotulo: "Agilidade", padrao: 4, cor: "#3fc08d", forma: "circulo" },
      { chave: "raciocinio", max: "raciocinioMax", rotulo: "Raciocínio", padrao: 4, cor: "#3d9cff", forma: "circulo" },
      { chave: "empatia", max: "empatiaMax", rotulo: "Empatia", padrao: 4, cor: "#f1ca85", forma: "circulo" },
      { chave: "mutacao", max: "mutacaoMax", rotulo: "Pontos de Mutação", padrao: 10, inicial: 0, cor: "#8a63c9", forma: "losango", extra: true },
      { chave: "podridao", max: "podridaoMax", rotulo: "Podridão", padrao: 10, inicial: 0, cor: "#e88a2c", forma: "gota", extra: true }
    ]
  },
  livre: {
    nome: "Ficha livre · d100", formato: "barra", vida: "Vida",
    trilhas: [{ chave: "recurso", max: "recursoMax", rotulo: "Recurso", padrao: 10, cor: "#8a63c9", forma: "circulo" }]
  },
  oblivio: { nome: "Oblívio RPG", formato: "regioes", estresse: true }
};

export const GRUPOS_SISTEMA = [
  { chave: "dnd", nome: "D&D", fichas: [{ chave: "dnd", nome: "5e (2014)" }, { chave: "dnd55", nome: "5.5e (2024)" }] },
  { chave: "vampiro", nome: "Vampiro", fichas: [{ chave: "vampiro", nome: "A Máscara · V20" }, { chave: "trevas", nome: "Idade das Trevas" }] },
  { chave: "anoum", nome: "Ano Um", fichas: [{ chave: "anoum", nome: "Apocalipse" }] },
  { chave: "mojuba", nome: "Mojubá", fichas: [{ chave: "mojuba", nome: "Mojubá" }] },
  { chave: "ordem", nome: "Ordem", fichas: [{ chave: "ordem", nome: "Ordem Paranormal" }] },
  { chave: "cthulhu", nome: "Cthulhu", fichas: [{ chave: "cthulhu", nome: "Chamado de Cthulhu" }] },
  { chave: "tormenta", nome: "Tormenta", fichas: [{ chave: "tormenta", nome: "Tormenta20" }] },
  { chave: "mutant", nome: "Mutant", fichas: [{ chave: "mutant", nome: "Ano Zero" }] },
  { chave: "livre", nome: "Ficha livre", fichas: [{ chave: "livre", nome: "d100" }] },
  { chave: "oblivio", nome: "Oblívio", fichas: [{ chave: "oblivio", nome: "Oblívio RPG" }] }
];

export function ehDnd(ficha) {
  return ["dnd", "dnd55"].includes(sistema(ficha));
}

export const EMOJIS = {
  Abençoado: "✨", Acelerado: "💨", Agarrado: "✊", Amedrontado: "😱", Atordoado: "💫", Caído: "⬇️", Cego: "🙈",
  Contido: "⛓️", Enfeitiçado: "💕", Envenenado: "🤢", Incapacitado: "🚫", Inconsciente: "💤",
  "Em Fúria": "😡", Escondido: "🥷", Esquivando: "🤸", Invisível: "👻",
  Paralisado: "⚡", Petrificado: "🗿", Surdo: "🙉", Concentrando: "🔮", Voando: "🪽",
  Exaustão: "😩"
};
export const CONDICOES = Object.keys(EMOJIS).filter(nome => nome !== "Exaustão");
export const FAVOR = ["Abençoado", "Acelerado", "Concentrando", "Em Fúria", "Escondido", "Esquivando", "Invisível", "Voando"];
export const CONTRA = CONDICOES.filter(nome => !FAVOR.includes(nome));

// D&D 5e (2014). Cada nível soma os efeitos dos anteriores.
export const NIVEIS_EXAUSTAO = [
  "Desvantagem em testes de habilidade",
  "Deslocamento reduzido à metade",
  "Desvantagem em ataques e salvaguardas",
  "Máximo de pontos de vida reduzido à metade",
  "Deslocamento reduzido a 0",
  "Morte"
];
export const NIVEIS_EXAUSTAO_2024 = [
  "−2 nos testes de d20 e −1,5 m de deslocamento",
  "−4 nos testes de d20 e −3 m de deslocamento",
  "−6 nos testes de d20 e −4,5 m de deslocamento",
  "−8 nos testes de d20 e −6 m de deslocamento",
  "−10 nos testes de d20 e −7,5 m de deslocamento",
  "Morte"
];
export const SEM_DESLOCAMENTO = ["Agarrado", "Atordoado", "Contido", "Inconsciente", "Paralisado", "Petrificado"];

export const nivelExaustao = ficha => Math.max(0, Math.min(6, Math.round(numero(ficha.exaust) ?? 0)));
export const niveisExaustao = ficha => sistema(ficha) === "dnd55" ? NIVEIS_EXAUSTAO_2024 : NIVEIS_EXAUSTAO;

export function condicoesAtivas(ficha) {
  const lidas = Array.isArray(ficha.cond) ? ficha.cond : [];
  return CONDICOES.filter(nome => lidas.includes(nome));
}

export function condicoesExtras(ficha) {
  return [["extraFavor", "favor"], ["extraContra", "contra"]].flatMap(([chave, tipo]) =>
    (Array.isArray(ficha[chave]) ? ficha[chave] : []).map(nome => ({ nome, tipo, chave })));
}

export function vidaMaxima(ficha) {
  const base = numero(ficha.hpMax);
  if (base === null || sistema(ficha) !== "dnd" || nivelExaustao(ficha) < 4) return base;
  return Math.floor(base / 2);
}

export function maximoBarra(ficha, barra) {
  return numero(ficha[barra.max]) ?? barra.maxPadrao ?? null;
}

export function limitarVida(ficha, mudancas) {
  const nova = { ...ficha, ...mudancas };
  const max = vidaMaxima(nova);
  const reduzido = max !== null && max < numero(nova.hpMax);
  const resultado = reduzido && numero(nova.hp) > max ? { ...mudancas, hp: max } : { ...mudancas };
  if (ehDnd(nova) && numero(nova.hp) > 0) {
    resultado.salvamentosSucesso = 0;
  }
  return resultado;
}

export function salvamentosMorte(ficha) {
  return {
    sucesso: inteiro(ficha.salvamentosSucesso, 0, 3, 0),
    falha: inteiro(ficha.salvamentosFalha, 0, 3, 0)
  };
}

export function deslocamento(ficha) {
  const base = numero(ficha.desloc);
  if (base === null) return null;
  const nivel = nivelExaustao(ficha);
  const causas = condicoesAtivas(ficha).filter(nome => SEM_DESLOCAMENTO.includes(nome));
  if (sistema(ficha) === "dnd55" && nivel > 0) {
    const reduzido = Math.max(0, Math.round((base - nivel * 1.5) * 2) / 2);
    causas.push(`Exaustão ${nivel}`);
    return { base, atual: causas.some(causa => !causa.startsWith("Exaustão")) ? 0 : reduzido, causas };
  }
  if (nivel >= 5) causas.push(`Exaustão ${nivel}`);
  if (causas.length) return { base, atual: 0, causas };
  if (nivel >= 2) return { base, atual: Math.round(base * 5) / 10, causas: [`Exaustão ${nivel}`] };
  return { base, atual: base, causas };
}

export function sistema(ficha) {
  return Object.hasOwn(SISTEMAS, ficha.sistema) ? ficha.sistema : "dnd";
}

export function temFichaSalva(ficha) {
  return Boolean(ficha && typeof ficha === "object" && !Array.isArray(ficha) && Object.keys(ficha).length);
}

export function modoVisibilidade(ficha) {
  return ["barra", "oculto"].includes(ficha.visibilidade) ? ficha.visibilidade : "completo";
}

export function numero(valor) {
  if (typeof valor !== "number" && (typeof valor !== "string" || !valor.trim())) return null;
  const convertido = Number(valor);
  return Number.isFinite(convertido) ? convertido : null;
}

export function proporcao(vida, maximo) {
  return maximo > 0 && vida !== null ? Math.max(0, Math.min(1, vida / maximo)) : 0;
}

function inteiro(valor, minimo, maximo, padrao) {
  const lido = numero(valor);
  return lido === null ? padrao : Math.max(minimo, Math.min(maximo, Math.round(lido)));
}

// ---- Vitalidade -----------------------------------------------------------

// Sempre 7 quadrados. A posição de cada dano é mantida, como no Moirae.
export function vitalidade(ficha) {
  const lidos = Array.isArray(ficha.vitalidade) ? ficha.vitalidade : [];
  return Array.from({ length: 7 }, (_, i) => inteiro(lidos[i], 0, 3, 0));
}

// O dano ocupa os quadrados livres. Sem espaço, agrava o menos grave.
export function ferir(quadros, tipo, quantidade) {
  const novos = [...quadros];
  for (let i = 0; i < Math.min(quantidade, 21); i++) {
    const menor = Math.min(...novos);
    if (menor >= 3) break;
    novos[novos.indexOf(menor)] = Math.max(tipo, menor + (menor ? 1 : 0));
  }
  return novos;
}

// Cura apenas o tipo escolhido, do último quadrado para o primeiro.
export function curarVitalidade(quadros, tipo, quantidade) {
  const novos = [...quadros];
  for (let i = 0; i < Math.min(quantidade, 7); i++) {
    const alvo = novos.lastIndexOf(tipo);
    if (alvo < 0) break;
    novos[alvo] = 0;
  }
  return novos;
}

export function lerTrilha(ficha, trilha) {
  const max = inteiro(ficha[trilha.max], 0, 99, trilha.padrao);
  return { atual: inteiro(ficha[trilha.chave], 0, max, Math.min(max, trilha.inicial ?? max)), max };
}

export function lerRegiao(ficha, chave) {
  const atual = numero(ficha[chave]);
  const max = numero(ficha[`${chave}Max`]);
  const zerado = SISTEMAS[sistema(ficha)].estresse && atual === null && max !== null;
  return { atual: zerado ? 0 : atual, max };
}

export function marcasMojuba(ficha) {
  const lidas = Array.isArray(ficha.marcas) ? ficha.marcas : [];
  return MARCAS_MOJUBA.map(marca => marca.nome).filter(nome => lidas.includes(nome));
}

// ---- Importação -----------------------------------------------------------

export function prepararImportacao(origem, tipo = "dnd") {
  const importado = {};
  if (typeof origem?.nome === "string" && origem.nome.trim()) importado.nome = origem.nome.trim();
  for (const chave of ["hp", "hpMax", "temp", "ca", "desloc", "percepcao"]) {
    const valor = numero(origem?.[chave]);
    if (valor !== null) importado[chave] = valor;
  }
  const exaustao = numero(origem?.exaust);
  if (Number.isInteger(exaustao) && exaustao >= 0 && exaustao <= 6) importado.exaust = exaustao;
  if (Array.isArray(origem?.cond)) {
    const nomes = origem.cond.filter(valor => typeof valor === "string").map(nome => nome.trim());
    importado.cond = [...new Set(nomes.map(nome => nome === "Impedido" ? "Contido" : nome))]
      .filter(nome => CONDICOES.includes(nome));
    const niveis = nomes.map(nome => /^Exaustão ([1-6])$/i.exec(nome)).filter(Boolean);
    importado.exaust ??= Math.max(0, ...niveis.map(nivel => Number(nivel[1])));
  }
  if (!Object.keys(importado).length) throw new Error("A ficha não contém atributos compatíveis.");
  return { ...importado, sistema: tipo };
}

const semAcento = texto => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

// Lê o resumo copiado do Moirae, como "Chubaca · Mestre · Sangue 7/10 · 🟢🟢🟣🔴○○○".
// Aceita os rótulos em qualquer ordem e devolve só o que encontrou.
export function lerTextoMoirae(texto, sistemaAtual) {
  const limpo = semAcento(texto);
  const achado = {};
  // Também aceita o par separado por linha ou por rótulos curtos ("PV: 24 / 30").
  const par = (rotulos, chave, chaveMax) => {
    const busca = new RegExp(`(?:^|[^a-z])(?:${rotulos})\\s*:?\\s*(\\d+)(?:\\s*(?:/|de)\\s*(\\d+))?`).exec(limpo);
    if (!busca) return;
    achado[chave] = Number(busca[1]);
    if (busca[2] !== undefined && chaveMax) achado[chaveMax] = Number(busca[2]);
  };

  // A legenda do site traz uma bolinha de cada cor; a ficha traz sete seguidas.
  const bolinhas = /(?:[○◯⚪🟢🟣🔴][\uFE0E\uFE0F]?\s*){7}/u.exec(texto);
  if (bolinhas) {
    achado.vitalidade = [...bolinhas[0]].filter(c => "○◯⚪🟢🟣🔴".includes(c))
      .map(c => ({ "🟢": 1, "🟣": 2, "🔴": 3 })[c] ?? 0);
  }
  par("forca de vontade|vontade", "vontade", "vontadeMax");
  par("pontos de sangue|sangue", "sangue", "sangueMax");
  par("axe", "axe", "axeMax");
  par("ejo", "ejo", "ejoMax");
  for (const { chave, nome } of REGIOES) par(semAcento(nome), chave, `${chave}Max`);
  par("vida temporaria|vida temp\\.?|pv temporarios?|pv temp\\.?", "temp");
  par("pontos de vida|vida|pv", "hp", "hpMax");
  par("classe de armadura|ca", "ca");
  const desloc = /(?:^|[^a-z])(?:deslocamento|desloc\.?)\s*:?\s*(\d+(?:[.,]\d+)?)/.exec(limpo);
  if (desloc) achado.desloc = Number(desloc[1].replace(",", "."));
  par("percepcao passiva|percepcao", "percepcao");

  const contexto = (id, termo) => sistemaAtual === id || limpo.includes(termo);
  if (contexto("tormenta", "tormenta")) par("pontos de mana|mana|pm", "pm", "pmMax");
  if (contexto("mutant", "mutant")) {
    for (const [rotulo, chave] of [["forca", "forca"], ["agilidade", "agilidade"], ["raciocinio|inteligencia", "raciocinio"], ["empatia", "empatia"],
      ["pontos de mutacao|mutacao", "mutacao"], ["podridao", "podridao"]]) par(rotulo, chave, `${chave}Max`);
  }

  const tem = (...chaves) => chaves.some(chave => achado[chave] !== undefined);
  let tipo;
  if (tem("forca", "agilidade", "raciocinio", "empatia", "mutacao", "podridao")) tipo = "mutant";
  else if (tem("axe", "ejo")) tipo = "mojuba";
  else if (tem(...REGIOES.map(regiao => regiao.chave))) tipo = contexto("oblivio", "oblivio") ? "oblivio" : "anoum";
  else if (tem("vitalidade", "sangue", "vontade")) {
    tipo = sistemaAtual === "trevas" || limpo.includes("idade das trevas") ? "trevas" : "vampiro";
  } else if (tem("hp", "ca", "temp", "desloc", "pm")) {
    tipo = limpo.includes("tormenta") ? "tormenta"
      : ["ordem", "cthulhu", "tormenta", "livre"].includes(sistemaAtual) ? sistemaAtual
        : sistemaAtual === "dnd55" ? "dnd55" : "dnd";
  }
  if (!tipo) throw new Error("Não encontrei atributos da ficha nesse texto. Copie a linha de resumo da ficha no Moirae.");

  // Só o resumo em linha única começa pelo nome do personagem.
  const linha = texto.split("\n").find(trecho => trecho.includes("·") && /\d+\s*\/\s*\d+/.test(trecho));
  const nome = linha?.split("·")[0].replace(/^[\s▶►▸▾▼]+/, "").trim();
  if (nome && !/\d/.test(nome)) achado.nome = nome;
  return { ...achado, sistema: tipo };
}

// Ficha de qualquer sistema vinda de um link ou código. Só passa o que conhecemos.
function prepararFicha(origem) {
  const tipo = origem?.sistema;
  if (!tipo || tipo === "dnd" || tipo === "dnd55" || !Object.hasOwn(SISTEMAS, tipo)) {
    return prepararImportacao(origem, tipo === "dnd55" ? "dnd55" : "dnd");
  }
  const modelo = SISTEMAS[tipo];
  const chaves = [
    "hp", "hpMax", "temp", "ca", "desloc", "percepcao",
    ...(modelo.trilhas || []).flatMap(({ chave, max }) => [chave, max]),
    ...(modelo.recursos || []).map(({ chave }) => chave),
    ...REGIOES.flatMap(({ chave }) => [chave, `${chave}Max`])
  ];
  const importado = {};
  if (typeof origem.nome === "string" && origem.nome.trim()) importado.nome = origem.nome.trim();
  for (const chave of chaves) {
    const valor = numero(origem[chave]);
    if (valor !== null) importado[chave] = valor;
  }
  if (Array.isArray(origem.vitalidade)) importado.vitalidade = vitalidade(origem);
  if (Array.isArray(origem.marcas)) importado.marcas = marcasMojuba(origem);
  if (!Object.keys(importado).length) throw new Error("A ficha não contém atributos compatíveis.");
  return { ...importado, sistema: tipo };
}

// Um campo só para o link da ficha, o resumo do Moirae ou o código JSON.
export function lerTextoOuCodigo(texto, sistemaAtual) {
  const entrada = texto.trim();
  const ehLink = /^https?:\/\/\S+$/i.test(entrada);
  if (!ehLink && !entrada.startsWith("{")) return lerTextoMoirae(texto, sistemaAtual);
  let codigo = entrada;
  if (ehLink) {
    codigo = /[#?&]ficha=([^&]+)/.exec(entrada)?.[1];
    if (!codigo) throw new Error("Esse link não traz os dados da ficha. Cole o link de exportação ou a linha de resumo.");
  }
  let origem;
  try {
    origem = JSON.parse(ehLink ? decodeURIComponent(codigo) : codigo);
  } catch {
    throw new Error(ehLink ? "Link incompleto. Copie o link inteiro da ficha." : "Código inválido. Cole o código completo da ficha.");
  }
  return prepararFicha(origem);
}
