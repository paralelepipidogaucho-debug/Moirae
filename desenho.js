// Transforma uma ficha em formas vetoriais ao redor do token. Não depende do
// Owlbear: marcadores.js cria os objetos da cena e previa.js gera um SVG, e os
// dois mostram exatamente o mesmo desenho.
//
// Todas as coordenadas são relativas ao canto superior esquerdo do token.
import {
  SISTEMAS, EMOJIS, DANOS, REGIOES, MARCAS_MOJUBA, sistema, modoVisibilidade, numero, proporcao,
  vitalidade, lerTrilha, lerRegiao, marcasMojuba, deslocamento, condicoesExtras, nivelExaustao, vidaMaxima, maximoBarra,
  salvamentosMorte, ehDnd
} from "./ficha.js";

// Mesmos códigos do enum Command do SDK do Owlbear.
const M = 0, L = 1, C = 4, Z = 5;
const FUNDO = "#140d22";
const CONTORNO = "#151827";
const CLARO = "#fff5e6";

// Traços em uma grade de 3 x 4. Desenhar os caracteres evita depender de fonte
// e do ciclo de atualização dos objetos de texto do Owlbear.
const TRACOS = {
  "0": "0,1 1,0 2,0 3,1 3,3 2,4 1,4 0,3 0,1",
  "1": "0.5,1 1.5,0 1.5,4|0.5,4 2.5,4",
  "2": "0,1 1,0 2,0 3,1 3,1.5 0,4 3,4",
  "3": "0,0 3,0 2.1,2 3,2.5 3,3 2,4 1,4 0,3.5",
  "4": "2,0 0,2.75 3,2.75|2.5,1.5 2.5,4",
  "5": "3,0 0,0 0,2 2,2 3,2.7 3,3.2 2,4 0,4",
  "6": "2.7,0 1,0 0,1.2 0,3 1,4 2,4 3,3 3,2.6 2,1.85 1,1.85 0,2.6",
  "7": "0,0 3,0 1.25,4",
  "8": "0,1 0.9,0 2.1,0 3,1 2.1,2 0.9,2 0,3 0.9,4 2.1,4 3,3 2.1,2 0.9,2 0,1",
  "9": "3,1 2,0 1,0 0,1 0,1.4 1,2.15 2,2.15 3,1.4|3,1 3,2.8 2,4 0.3,4",
  X: "0,0 3,4|3,0 0,4",
  "/": "0.25,4 2.75,0",
  ".": "1.35,4 1.65,4",
  "-": "0.25,2 2.75,2",
  "+": "0.25,2 2.75,2|1.5,0.75 1.5,3.25",
  e: "0.4,2.7 2.75,2.7 2.75,2.2 2.1,1.65 0.9,1.65 0.4,2.25 0.4,3.4 1,4 2.5,4",
  A: "0,4 1.5,0 3,4|0.6,2.6 2.4,2.6",
  B: "0,0 0,4 2.2,4 3,3.4 3,2.6 2.2,2 0,2|0,0 2,0 2.7,0.5 2.7,1.5 2.1,2",
  C: "3,0.6 2.3,0 0.7,0 0,0.8 0,3.2 0.7,4 2.3,4 3,3.4",
  D: "0,0 1.8,0 3,1.2 3,2.8 1.8,4 0,4 0,0",
  E: "3,0 0,0 0,4 3,4|0,2 2.3,2",
  F: "3,0 0,0 0,4|0,2 2.3,2",
  L: "0,0 0,4 3,4",
  N: "0,4 0,0 3,4 3,0",
  S: "3,0.6 2.3,0 0.7,0 0,0.6 0,1.4 0.7,2 2.3,2 3,2.6 3,3.4 2.3,4 0.7,4 0,3.4",
  P: "0,4 0,0 2.2,0 3,0.7 3,1.5 2.2,2.2 0,2.2",
  T: "0,0 3,0|1.5,0 1.5,4"
};

const larguraTexto = texto => texto.length * 4.3 - 1.3;

function retangulo(x, y, largura, altura, raio = Infinity) {
  const r = Math.min(raio, largura / 2, altura / 2);
  const c = r * (1 - 0.55228475);
  const d = x + largura;
  const b = y + altura;
  return [
    [M, x + r, y], [L, d - r, y], [C, d - c, y, d, y + c, d, y + r],
    [L, d, b - r], [C, d, b - c, d - c, b, d - r, b],
    [L, x + r, b], [C, x + c, b, x, b - c, x, b - r],
    [L, x, y + r], [C, x, y + c, x + c, y, x + r, y], [Z]
  ];
}

const FORMAS = {
  circulo: (x, y, r) => retangulo(x - r, y - r, 2 * r, 2 * r),
  losango: (x, y, r) => [[M, x, y - r], [L, x + r * 0.86, y], [L, x, y + r], [L, x - r * 0.86, y], [Z]],
  gota: (x, y, r) => [
    [M, x, y - r],
    [C, x + r * 0.15, y - r * 0.45, x + r * 0.8, y - r * 0.1, x + r * 0.8, y + r * 0.3],
    [C, x + r * 0.8, y + r * 0.72, x + r * 0.44, y + r, x, y + r],
    [C, x - r * 0.44, y + r, x - r * 0.8, y + r * 0.72, x - r * 0.8, y + r * 0.3],
    [C, x - r * 0.8, y - r * 0.1, x - r * 0.15, y - r * 0.45, x, y - r], [Z]
  ]
};

function escrever(texto, x, y, unidade) {
  return [...texto].flatMap((letra, indice) =>
    (TRACOS[letra] || TRACOS["-"]).split("|").flatMap(traco =>
      traco.split(" ").map((par, ponto) => {
        const [px, py] = par.split(",").map(Number);
        return [ponto ? L : M, x + (px + indice * 4.3) * unidade, y + py * unidade];
      })
    )
  );
}

export function sinaisCondicoes(ficha, emojis = {}) {
  if (!ehDnd(ficha)) return "";
  const sinais = (Array.isArray(ficha.cond) ? ficha.cond : [])
    .filter(nome => nome !== "Exaustão" && Object.hasOwn(EMOJIS, nome))
    .map(nome => emojis[nome] || EMOJIS[nome]);
  for (const { nome, tipo } of condicoesExtras(ficha)) sinais.push(`${tipo === "favor" ? "✨" : "⚠️"}${nome}`);
  return sinais.join(" ");
}

export function desenhar(ficha, { largura, altura }) {
  const t = Math.min(largura, altura);
  const modelo = SISTEMAS[sistema(ficha)];
  const modo = modoVisibilidade(ficha);
  const formas = [];
  if (!(t > 0) || modo === "oculto") return formas;

  const borda = t * 0.012;
  const esquerda = (largura - t) / 2;
  const completo = modo === "completo";

  const pintar = (tipo, nome, comandos, cor, { contorno = CONTORNO, traco = 0, opacidade = 1 } = {}) => {
    if (comandos.length) formas.push({ tipo, nome, comandos, cor, opacidade, contorno, traco });
  };
  const tracar = (tipo, nome, comandos, unidade, cor = CLARO) => {
    if (comandos.length) formas.push({ tipo, nome, comandos, cor, opacidade: 0, contorno: cor, traco: unidade * 0.63 });
  };
  const centralizar = (tipo, nome, texto, caixa) => {
    const unidade = Math.min(caixa.altura * 0.15, caixa.largura * 0.76 / larguraTexto(texto));
    const x = caixa.x + (caixa.largura - larguraTexto(texto) * unidade) / 2;
    tracar(tipo, nome, escrever(texto, x, caixa.y + (caixa.altura - 4 * unidade) / 2, unidade), unidade);
  };

  function barraDeVida() {
    const hpMax = vidaMaxima(ficha);
    const lido = numero(ficha.hp);
    const hp = lido === null || hpMax === null || hpMax === numero(ficha.hpMax) ? lido : Math.min(lido, hpMax);
    const defesa = modelo.defesa ? numero(ficha.ca) : null;
    const temp = modelo.temp ? Math.max(0, numero(ficha.temp) ?? 0) : 0;
    const a = t * 0.12;
    const barra = { x: largura * 0.05, y: altura - a * 0.84, largura: largura * 0.9, altura: a };
    const selo = t * 0.2;

    if (hp !== null || hpMax !== null) {
      // A vida continua vermelha; a temporária só a envolve em azul enquanto existir.
      if (temp > 0) {
        const e = t * 0.028;
        pintar("temp-anel", "Vida temporária",
          retangulo(barra.x - e, barra.y - e, barra.largura + 2 * e, a + 2 * e), "#3d9cff", { traco: borda });
      }
      pintar("vida-fundo", "Barra de vida", retangulo(barra.x, barra.y, barra.largura, a), "#30202c", { traco: temp ? 0 : borda });
      const parte = proporcao(hp, hpMax);
      const m = borda * 1.2;
      if (parte > 0) {
        pintar("vida-preenchimento", "Vida restante",
          retangulo(barra.x + m, barra.y + m, (barra.largura - 2 * m) * parte, a - 2 * m), "#c63c52");
      }
      if (completo) {
        centralizar("vida-numero", "Pontos de vida", hpMax === null ? String(hp) : `${hp ?? "-"}/${hpMax}`, barra);
      }
      if (temp > 0 && completo) {
        const caixa = { x: barra.x, y: barra.y - selo - t * 0.04, largura: selo * 1.25, altura: selo };
        pintar("temp-fundo", "Vida temporária", retangulo(caixa.x, caixa.y, caixa.largura, selo), "#1f6fc4", { traco: borda });
        centralizar("temp-numero", "Valor da vida temporária", `+${temp}`, caixa);
      }
    }
    const desloc = modelo.desloc && completo ? deslocamento(ficha) : null;
    if (desloc) {
      const l = selo * 1.4;
      const caixa = { x: barra.x + (barra.largura - l) / 2, y: barra.y - selo - t * 0.04, largura: l, altura: selo };
      pintar("desloc-fundo", "Deslocamento", retangulo(caixa.x, caixa.y, l, selo),
        desloc.atual < desloc.base ? "#a32639" : "#2c7a5b", { traco: borda });
      centralizar("desloc-numero", "Valor do deslocamento", String(desloc.atual), caixa);
    }
    if (defesa !== null) {
      const caixa = { x: barra.x + barra.largura - selo, y: barra.y - selo - t * (temp ? 0.04 : 0.017), largura: selo, altura: selo };
      pintar("ca-fundo", modelo.defesa, retangulo(caixa.x, caixa.y, selo, selo), "#54638f", { traco: borda });
      centralizar("ca-numero", `Valor de ${modelo.defesa}`, String(defesa), caixa);
    }
  }

  // Uma fileira de marcas abaixo do token. `valores` traz a cor de cada marca,
  // ou null quando está vazia. Devolve a altura ocupada.
  function fileira(chave, nome, valores, y, passoMaximo, forma) {
    const passo = Math.min(passoMaximo, 0.98 / valores.length) * t;
    const raio = passo * 0.4;
    const a = passo + t * 0.02;
    const total = passo * valores.length;
    const inicio = esquerda + (t - total) / 2;
    pintar(`${chave}-fundo`, nome, retangulo(inicio - t * 0.01, y, total + t * 0.02, a), FUNDO, { opacidade: 0.82 });
    const grupos = new Map();
    valores.forEach((cor, i) => {
      const comandos = FORMAS[forma](inicio + passo * (i + 0.5), y + a / 2, raio);
      grupos.set(cor, [...(grupos.get(cor) || []), ...comandos]);
    });
    for (const [cor, comandos] of grupos) {
      if (cor) pintar(`${chave}-${cor}`, nome, comandos, cor, { contorno: CLARO, traco: raio * 0.13 });
      else pintar(`${chave}-vazio`, `${nome} (vazio)`, comandos, FUNDO, { contorno: "#d9c9a6", traco: raio * 0.2 });
    }
    return a + t * 0.012;
  }

  function trilhaNoToken(trilha, y) {
    const { atual, max } = lerTrilha(ficha, trilha);
    if (!max) return 0;
    if (max <= 10) {
      return fileira(trilha.chave, trilha.rotulo, Array.from({ length: max }, (_, i) => i < atual ? trilha.cor : null), y, 0.098, trilha.forma);
    }
    // Acima de 10 as marcas ficariam pequenas demais: vira uma barra com número.
    const caixa = { x: esquerda + t * 0.01, y, largura: t * 0.98, altura: t * 0.12 };
    pintar(`${trilha.chave}-fundo`, trilha.rotulo, retangulo(caixa.x, y, caixa.largura, caixa.altura), FUNDO, { traco: borda });
    if (atual > 0) {
      const cor = trilha.chave === "vontade" ? "#8f6a26" : trilha.cor;
      pintar(`${trilha.chave}-barra`, trilha.rotulo,
        retangulo(caixa.x + borda, y + borda, (caixa.largura - 2 * borda) * atual / max, caixa.altura - 2 * borda), cor);
    }
    centralizar(`${trilha.chave}-numero`, trilha.rotulo, `${atual}/${max}`, caixa);
    return caixa.altura + t * 0.012;
  }

  function barraNoToken({ chave, max, maxPadrao, sigla, nome, cor }, y) {
    const atual = numero(ficha[chave]);
    const maximo = maximoBarra(ficha, { max, maxPadrao });
    if (atual === null && maximo === null) return 0;
    const x = largura * 0.05;
    const l = largura * 0.9;
    const a = t * 0.11;
    pintar(`${chave}-fundo`, nome, retangulo(x, y, l, a), FUNDO, { traco: borda });
    const parte = proporcao(atual, maximo);
    if (parte > 0) pintar(`${chave}-barra`, nome, retangulo(x + borda, y + borda, (l - 2 * borda) * parte, a - 2 * borda), cor);
    const unidade = a * 0.15;
    const valor = maximo === null ? String(atual) : `${atual ?? "-"}/${maximo}`;
    const base = y + (a - 4 * unidade) / 2;
    tracar(`${chave}-numero`, nome, [
      ...escrever(sigla, x + l * 0.05, base, unidade),
      ...escrever(valor, x + l * 0.95 - larguraTexto(valor) * unidade, base, unidade)
    ], unidade);
    return a + t * 0.012;
  }

  const topo = altura + t * 0.02;

  if (modelo.formato === "barra") {
    barraDeVida();
    let y = altura + t * 0.06;
    const salvamentos = salvamentosMorte(ficha);
    if (ehDnd(ficha) && numero(ficha.hp) !== null && (numero(ficha.hp) <= 0 || salvamentos.falha > 0) && completo) {
      const valores = [
        ...Array.from({ length: 3 }, (_, i) => numero(ficha.hp) <= 0 && i < salvamentos.sucesso ? "#2fbf86" : null),
        ...Array.from({ length: 3 }, (_, i) => i < salvamentos.falha ? "#e5394c" : null)
      ];
      y += fileira("salvamentos-morte", "Salvaguardas contra a morte", valores, y, 0.14, "circulo");
    }
    if (completo) for (const trilha of modelo.trilhas || []) y += trilhaNoToken(trilha, y);
    if (completo) for (const barra of modelo.barras || []) y += barraNoToken(barra, y);
  }

  if (modelo.formato === "trilhas") {
    let y = topo;
    for (const trilha of modelo.trilhas) if (completo || !trilha.extra) y += trilhaNoToken(trilha, y);
  }

  if (modelo.formato === "vitalidade") {
    let y = topo + fileira("vitalidade", "Vitalidade", vitalidade(ficha).map(dano => DANOS[dano].cor), topo, 0.14, "circulo");
    if (completo) for (const trilha of modelo.trilhas) y += trilhaNoToken(trilha, y);
  }

  if (completo) {
    const centroX = esquerda + t / 2;
    const centroY = altura / 2;
    for (const trilha of modelo.orbitalTrilhas || []) {
      const { atual, max } = lerTrilha(ficha, trilha);
      const raioOrbita = t * (trilha.orbital === 0 ? 0.53 : 0.62);
      const raioPonto = t * 0.016;
      const comandosCheios = [];
      const comandosVazios = [];
      for (let i = 0; i < max; i++) {
        const angulo = -Math.PI / 2 + i * Math.PI * 2 / max;
        const comandos = FORMAS.circulo(
          centroX + Math.cos(angulo) * raioOrbita,
          centroY + Math.sin(angulo) * raioOrbita,
          raioPonto
        );
        (i < atual ? comandosCheios : comandosVazios).push(...comandos);
      }
      pintar(`${trilha.chave}-orbitas-vazias`, `${trilha.rotulo} vazia`, comandosVazios, FUNDO,
        { contorno: trilha.cor, traco: raioPonto * 0.5 });
      pintar(`${trilha.chave}-orbitas-cheias`, trilha.rotulo, comandosCheios, trilha.cor,
        { contorno: CLARO, traco: raioPonto * 0.2 });
    }
  }

  if (modelo.formato === "mojuba") {
    let y = topo + trilhaNoToken(modelo.trilhas[0], topo);
    if (completo) {
      y += trilhaNoToken(modelo.trilhas[1], y);
      const ativas = marcasMojuba(ficha);
      const passo = t / 4;
      const a = t * 0.13;
      const unidade = a * 0.15;
      const caixas = { ligada: [], desligada: [] };
      const letras = { ligada: [], desligada: [] };
      MARCAS_MOJUBA.forEach(({ nome, sigla }, i) => {
        const estado = ativas.includes(nome) ? "ligada" : "desligada";
        const x = esquerda + passo * i;
        caixas[estado].push(...retangulo(x + t * 0.01, y, passo - t * 0.02, a, t * 0.03));
        letras[estado].push(...escrever(sigla, x + (passo - 3 * unidade) / 2, y + (a - 4 * unidade) / 2, unidade));
      });
      pintar("marcas-desligadas", "Condições livres", caixas.desligada, FUNDO, { opacidade: 0.82 });
      pintar("marcas-ligadas", "Condições ativas", caixas.ligada, "#b23a1e", { contorno: CLARO, traco: borda * 0.7 });
      tracar("letras-desligadas", "Condições livres", letras.desligada, unidade, "#9c91b3");
      tracar("letras-ligadas", "Condições ativas", letras.ligada, unidade);
    }
  }

  if (modelo.formato === "regioes") {
    const lidas = REGIOES.map(regiao => ({ ...regiao, ...lerRegiao(ficha, regiao.chave) }));
    if (lidas.every(({ atual, max }) => atual === null && max === null)) return formas;
    const a = t * 0.135;
    const l = t * 0.49;
    const cores = { "#2c8f68": [], "#b87a1d": [], "#a32639": [] };
    const fundos = [];
    const textos = [];
    lidas.forEach(({ sigla, atual, max }, i) => {
      const x = esquerda + (i % 2) * (t - l);
      const y = topo + Math.floor(i / 2) * (a + t * 0.015);
      const parte = proporcao(atual, max);
      // Região zerada fica toda vermelha.
      // No Estresse é o contrário: vermelho quando enche.
      const cor = modelo.estresse
        ? (parte >= 1 ? "#a32639" : parte >= 0.5 ? "#b87a1d" : "#2c8f68")
        : atual !== null && atual <= 0 ? "#a32639" : parte > 0.5 ? "#2c8f68" : "#b87a1d";
      const cheia = cor === "#a32639" ? 1 : parte;
      fundos.push(...retangulo(x, y, l, a, t * 0.03));
      if (cheia > 0) cores[cor].push(...retangulo(x + borda, y + borda, (l - 2 * borda) * cheia, a - 2 * borda, t * 0.02));
      textos.push({ x, y, sigla, valor: max === null ? String(atual ?? "-") : `${atual ?? "-"}/${max}` });
    });
    pintar("regioes-fundo", "Saúde por região", fundos, FUNDO, { traco: borda });
    for (const [cor, comandos] of Object.entries(cores)) pintar(`regioes-${cor}`, "Saúde por região", comandos, cor);
    // Um tamanho só para a tabela inteira, definido pelo valor mais longo.
    const maior = Math.max(...textos.map(({ valor }) => larguraTexto(valor)));
    const unidade = Math.min(a * 0.14, l * 0.9 / (larguraTexto("BE") + 3 + maior));
    const comandos = textos.flatMap(({ x, y, sigla, valor }) => {
      const base = y + (a - 4 * unidade) / 2;
      return [
        ...escrever(sigla, x + l * 0.05, base, unidade),
        ...(completo ? escrever(valor, x + l * 0.95 - larguraTexto(valor) * unidade, base, unidade) : [])
      ];
    });
    tracar("regioes-texto", "Valores por região", comandos, unidade);
  }

  const exaustao = ehDnd(ficha) ? nivelExaustao(ficha) : 0;
  if (exaustao > 0) {
    const raio = t * 0.12;
    const x = esquerda + t * 1.045;
    const y = altura * 0.82;
    pintar("exaustao-fundo", "Exaustão", FORMAS.circulo(x, y, raio), "#e88a2c", { contorno: CONTORNO, traco: borda });
    const texto = `EX${exaustao}`;
    const unidade = Math.min(raio * 0.3, 2 * raio * 0.76 / larguraTexto(texto));
    tracar(
      "exaustao-texto",
      `Exaustão ${exaustao}`,
      escrever(texto, x - larguraTexto(texto) * unidade / 2, y - 2 * unidade, unidade),
      unidade,
      FUNDO
    );
  }
  return formas;
}
