import OBR, { buildPath, buildText } from "./owlbear-sdk.js?v=1.0.4";
import { CHAVE, MARCA, SALA } from "./ficha.js";
import { desenhar, sinaisCondicoes } from "./desenho.js";

const DEBUG = false;
const log = (...args) => {
  if (DEBUG) console.debug("[Moirae:marcadores]", ...args);
};

// Cada nível fica em uma camada do Owlbear, para a ordem não depender do zIndex:
// fundos embaixo, cores no meio e números por cima.
function camada(tipo) {
  if (/(-numero|-texto)$|^letras-|^condicoes$/.test(tipo)) return "TEXT";
  if (/-fundo$|^temp-anel$|^marcas-desligadas$/.test(tipo)) return "ATTACHMENT";
  return "NOTE";
}

function criarMarcadores(item, limites, emojis, ordemBase) {
  const ficha = item.metadata?.[CHAVE];
  if (!ficha) return [];

  const { min, width, height } = limites;
  const marcadores = [];

  const adicionar = (tipo, nome, construtor) => {
    marcadores.push(
      construtor
        .attachedTo(item.id)
        .layer(camada(tipo))
        .locked(true)
        .disableHit(true)
        .disableAttachmentBehavior(["ROTATION"])
        .visible(Boolean(item.visible))
        .metadata({ [MARCA]: tipo })
        .name(`Moirae · ${nome}`)
        .zIndex(ordemBase + marcadores.length)
        .disableAutoZIndex(true)
        .build()
    );
  };

  const formas = desenhar(ficha, { largura: width, altura: height }) || [];
  for (const forma of formas) {
    // O contorno da vida temporária é só traço, para não cobrir a barra.
    const anel = forma.tipo === "temp-anel";
    adicionar(
      forma.tipo,
      forma.nome,
      buildPath()
        .commands(forma.comandos)
        .position({ x: min.x, y: min.y })
        .fillColor(forma.cor)
        .fillOpacity(anel ? 0 : forma.opacidade)
        .strokeColor(anel ? forma.cor : forma.contorno)
        .strokeWidth(anel ? Math.min(width, height) * 0.056 : forma.traco)
        .strokeOpacity(anel || forma.traco ? 1 : 0)
    );
  }

  const condicoes = sinaisCondicoes(ficha, emojis);
  if (condicoes) {
    adicionar(
      "condicoes",
      "Condições",
      buildText()
        .textType("PLAIN")
        .plainText(condicoes)
        .textAlign("CENTER")
        .textAlignVertical("TOP")
        .width(width)
        .height(height)
        .fontSize(width / 6)
        .position({ x: min.x, y: min.y })
    );
  }

  return marcadores;
}

const nossoAnexo = (item) =>
  Boolean(item?.attachedTo) && typeof item?.metadata?.[MARCA] === "string";

// A assinatura fica gravada em cada anexo. Assim não é preciso comparar objetos
// da cena (que o Owlbear pode devolver com campos em outra ordem).
const ASSINATURA = `${MARCA}/assinatura`;

function resumir(texto) {
  let h = 5381;
  for (let i = 0; i < texto.length; i++) h = ((h * 33) ^ texto.charCodeAt(i)) >>> 0;
  return `${texto.length}-${h.toString(36)}`;
}

let geracao = 0;

async function reconciliar(item, existentes, emojis, ciclo) {
  // getItemBounds devolve um único BoundingBox, não um array.
  const limites = await OBR.scene.items.getItemBounds([item.id]);
  if (ciclo !== geracao || !limites) return;
  const { min, width, height } = limites;
  if (!(Math.min(width, height) > 0)) return;

  // zIndex crescente a partir de agora: fundo, preenchimento e número, nessa ordem.
  const desejados = criarMarcadores(item, limites, emojis, Date.now());

  const arredondar = (n) => Math.round(n * 100) / 100;
  const assinatura = resumir(
    JSON.stringify([
      "camadas", // força o redesenho dos marcadores antigos
      desenhar(item.metadata[CHAVE], { largura: width, altura: height }),
      sinaisCondicoes(item.metadata[CHAVE], emojis),
      [min.x, min.y, width, height].map(arredondar),
      Boolean(item.visible),
    ])
  );

  const marcas = (lista) => lista.map((a) => a.metadata[MARCA]).sort().join("|");
  const intacto =
    existentes.length === desejados.length &&
    marcas(existentes) === marcas(desejados) &&
    existentes.every((a) => a.metadata[ASSINATURA] === assinatura);
  if (intacto || ciclo !== geracao) return;

  for (const d of desejados) d.metadata[ASSINATURA] = assinatura;

  // Troca o conjunto inteiro, para nenhum fundo ficar por cima de um número.
  // Adiciona antes de apagar, para o token não piscar.
  if (desejados.length) await OBR.scene.items.addItems(desejados);
  if (existentes.length) await OBR.scene.items.deleteItems(existentes.map((a) => a.id));
  log("redesenhado", item.id, desejados.length);
}

let eu;
let temporizador;
let emCurso = false;
let pendente = false;
let tentativas = 0;

function agendar(espera = 60) {
  clearTimeout(temporizador);
  temporizador = setTimeout(sincronizar, espera);
}

function escolherAutoridade(outros, jogadorAtual) {
  const mapa = new Map();
  for (const p of outros) {
    if (p?.connectionId) mapa.set(p.connectionId, p);
  }
  if (jogadorAtual?.connectionId) mapa.set(jogadorAtual.connectionId, jogadorAtual);

  const jogadores = [...mapa.values()];
  const ordenar = (a, b) => a.connectionId.localeCompare(b.connectionId);

  const gms = jogadores.filter((j) => j.role === "GM").sort(ordenar);
  if (gms.length) {
    return { mestre: gms[0], podeSincronizar: gms[0].connectionId === jogadorAtual.connectionId };
  }

  const minhasConexoes = jogadores.filter((j) => j.id === jogadorAtual.id).sort(ordenar);
  const primeira = minhasConexoes[0];
  return {
    mestre: null,
    podeSincronizar: Boolean(primeira && primeira.connectionId === jogadorAtual.connectionId),
  };
}

async function sincronizar() {
  if (!eu) return;
  if (emCurso) {
    pendente = true;
    return;
  }

  emCurso = true;
  const ciclo = geracao;
  let falhou = false;

  try {
    if (!(await OBR.scene.isReady())) return;

    const [itens, outros, metadadosSala] = await Promise.all([
      OBR.scene.items.getItems(),
      OBR.party.getPlayers(),
      OBR.room.getMetadata(),
    ]);

    if (ciclo !== geracao) return;

    const { mestre, podeSincronizar } = escolherAutoridade(outros, eu);
    if (!podeSincronizar) return;

    const anexosPorToken = new Map();
    for (const item of itens) {
      if (!nossoAnexo(item)) continue;
      const lista = anexosPorToken.get(item.attachedTo) || [];
      lista.push(item);
      anexosPorToken.set(item.attachedTo, lista);
    }

    const fichas = itens.filter(
      (item) => item.metadata?.[CHAVE] && (mestre || item.createdUserId === eu.id)
    );

    const emojis = metadadosSala?.[SALA] || {};

    for (const item of fichas) {
      if (ciclo !== geracao) break;

      try {
        await reconciliar(item, anexosPorToken.get(item.id) || [], emojis, ciclo);
      } catch (err) {
        falhou = true;
        console.warn("[Moirae:marcadores] erro ao reconciliar token", item.id, err);
      }
    }
  } catch (err) {
    falhou = true;
    console.warn("[Moirae:marcadores] erro geral em sincronizar", err);
  } finally {
    emCurso = false;
    if (!falhou) tentativas = 0;

    if (pendente) {
      pendente = false;
      agendar(60);
    } else if (falhou && tentativas < 2) {
      tentativas++;
      agendar(300 * tentativas);
    }
  }
}

async function iniciarMarcadores() {
  const [id, role, connectionId] = await Promise.all([
    OBR.player.getId(),
    OBR.player.getRole(),
    OBR.player.getConnectionId(),
  ]);
  eu = { id, role, connectionId };

  OBR.scene.onReadyChange(() => {
    geracao++;
    tentativas = 0;
    agendar(40);
  });

  OBR.scene.items.onChange(() => agendar(40));
  OBR.room.onMetadataChange(() => agendar(60));
  OBR.party.onChange(() => agendar(60));
  OBR.player.onChange((jogador) => {
    eu = {
      id: jogador.id ?? eu.id,
      role: jogador.role ?? eu.role,
      connectionId: jogador.connectionId ?? eu.connectionId,
    };
    agendar(60);
  });

  agendar(40);
  setInterval(() => agendar(40), 500);
}

if (OBR.isReady) iniciarMarcadores();
else OBR.onReady(iniciarMarcadores);
