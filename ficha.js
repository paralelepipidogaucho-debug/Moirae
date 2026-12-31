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
  dnd: { nome: "D&D 5e", formato: "barra", vida: "Vida", defesa: "CA", temp: true },
  vampiro: { nome: "Vampiro: A Máscara", ...VAMPIRO },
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
    recursos: [
      { chave: "pe", rotulo: "PE" }, { chave: "peMax", rotulo: "PE máx." },
      { chave: "san", rotulo: "Sanidade" }, { chave: "sanMax", rotulo: "Sanidade máx." }
    ]
  },
  cthulhu: {
    nome: "Chamado de Cthulhu", formato: "barra", vida: "PV",
    recursos: [{ chave: "san", rotulo: "Sanidade" }, { chave: "pm", rotulo: "Pontos de Magia" }]
  }
};

export const EMOJIS = {
  Agarrado: "✊", Amedrontado: "😱", Atordoado: "💫", Caído: "⬇️", Cego: "🙈",
  Contido: "⛓️", Enfeitiçado: "💕", Envenenado: "🤢", Incapacitado: "🚫", Inconsciente: "💤",
  Invisível: "👻", Paralisado: "⚡", Petrificado: "🗿", Surdo: "🙉", Concentrando: "🔮",
  Exaustão: "😩"
};
export const CONDICOES = Object.keys(EMOJIS).filter(nome => nome !== "Exaustão");

export function sistema(ficha) {
  return Object.hasOwn(SISTEMAS, ficha.sistema) ? ficha.sistema : "dnd";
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
  return { atual: numero(ficha[chave]), max: numero(ficha[`${chave}Max`]) };
}

export function marcasMojuba(ficha) {
  const lidas = Array.isArray(ficha.marcas) ? ficha.marcas : [];
  return MARCAS_MOJUBA.map(marca => marca.nome).filter(nome => lidas.includes(nome));
}

// ---- Importação -----------------------------------------------------------

export function extrairIdMaxRPG(link) {
  const url = new URL(link);
  const rota = /^\/personagens\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i.exec(url.pathname);
  if (url.origin !== "https://maxrpg.io" || url.username || url.password || !rota) throw new Error();
  return rota[1];
}

export function prepararImportacao(origem) {
  const importado = {};
  if (typeof origem?.nome === "string" && origem.nome.trim()) importado.nome = origem.nome.trim();
  for (const chave of ["hp", "hpMax", "temp", "ca"]) {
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
  return { ...importado, sistema: "dnd" };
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

  const tem = (...chaves) => chaves.some(chave => achado[chave] !== undefined);
  let tipo;
  if (tem("axe", "ejo")) tipo = "mojuba";
  else if (tem(...REGIOES.map(regiao => regiao.chave))) tipo = "anoum";
  else if (tem("vitalidade", "sangue", "vontade")) {
    tipo = sistemaAtual === "trevas" || limpo.includes("idade das trevas") ? "trevas" : "vampiro";
  } else if (tem("hp", "ca", "temp")) tipo = "dnd";
  if (!tipo) throw new Error("Não encontrei atributos da ficha nesse texto. Copie a linha de resumo da ficha no Moirae.");

  // Só o resumo em linha única começa pelo nome do personagem.
  const linha = texto.split("\n").find(trecho => trecho.includes("·") && /\d+\s*\/\s*\d+/.test(trecho));
  const nome = linha?.split("·")[0].replace(/^[\s▶►▸▾▼]+/, "").trim();
  if (nome && !/\d/.test(nome)) achado.nome = nome;
  return { ...achado, sistema: tipo };
}

// Um campo só para texto do Moirae ou código JSON da ficha.
export function lerTextoOuCodigo(texto, sistemaAtual) {
  if (!texto.trim().startsWith("{")) return lerTextoMoirae(texto, sistemaAtual);
  let origem;
  try {
    origem = JSON.parse(texto);
  } catch {
    throw new Error("Código inválido. Cole o código completo da ficha.");
  }
  return prepararImportacao(origem);
}
