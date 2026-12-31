import OBR, { buildPath, buildText } from "https://esm.sh/@owlbear-rodeo/sdk@3.1.0";
import { CHAVE, MARCA, SALA } from "./ficha.js";
import { desenhar, sinaisCondicoes } from "./desenho.js";

const DEBUG = false;
const log = (...args) => {
  if (DEBUG) console.debug("[Moirae:marcadores]", ...args);
};

function criarMarcadores(item, limites, emojis, ordemBase) {
  const ficha = item.metadata?.[CHAVE];
  if (!ficha) return [];

  const { min, width, height } = limites;
  const marcadores = [];

  const adicionar = (tipo, nome, construtor) => {
    marcadores.push(
      construtor
        .attachedTo(item.id)
        .layer("ATTACHMENT")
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
    adicionar(
      forma.tipo,
      forma.nome,
      buildPath()
        .commands(forma.comandos)
        .position({ x: min.x, y: min.y })
        .fillColor(forma.cor)
        .fillOpacity(forma.opacidade)
        .strokeColor(forma.contorno)
        .strokeWidth(forma.traco)
        .strokeOpacity(forma.traco ? 1 : 0)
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

function assinaturaItem(item, emojis) {
  return JSON.stringify({
    ficha: item.metadata?.[CHAVE] ?? null,
    emojis: emojis ?? {},
    visible: Boolean(item.visible),
    position: item.position ?? null,
    scale: item.scale ?? null,
    rotation: item.rotation ?? 0,
    image: item.image ?? null,
    grid: item.grid ?? null,
  });
}

function assinaturaAnexo(anexo) {
  return JSON.stringify({
    type: anexo.type,
    marca: anexo.metadata?.[MARCA] ?? null,
    name: anexo.name,
    visible: Boolean(anexo.visible),
    position: anexo.position,
    scale: anexo.scale,
    zIndex: anexo.zIndex,
    disableAutoZIndex: anexo.disableAutoZIndex,
    commands: anexo.commands ?? null,
    style: anexo.style ?? null,
    text: anexo.text ?? null,
  });
}

let geracao = 0;
// Guarda apenas o que foi efetivamente confirmado na cena para cada token.
const sincronizados = new Map();
// Evita tempestade de reconciliação no mesmo token em milissegundos.
const bloqueioToken = new Map();

function anexosValidosParaDesejados(existentes, desejados, visible) {
  if (!existentes.length || existentes.length !== desejados.length) return false;
  const vis = Boolean(visible);
  const contagemDesejada = new Map();
  for (const d of desejados) {
    const chave = `${d.type}::${d.metadata[MARCA]}`;
    contagemDesejada.set(chave, (contagemDesejada.get(chave) || 0) + 1);
  }
  const contagemAtual = new Map();
  for (const a of existentes) {
    if (Boolean(a.visible) !== vis) return false;
    if (a.type === "TEXT" && (!a.text || !a.text.plainText)) return false;
    const chave = `${a.type}::${a.metadata[MARCA]}`;
    contagemAtual.set(chave, (contagemAtual.get(chave) || 0) + 1);
  }
  if (contagemDesejada.size !== contagemAtual.size) return false;
  for (const [chave, qtd] of contagemDesejada.entries()) {
    if (contagemAtual.get(chave) !== qtd) return false;
  }
  return true;
}

async function reconciliar(item, existentes, emojis, ciclo) {
  const estado = assinaturaItem(item, emojis);
  const anterior = sincronizados.get(item.id);

  let limites;
  try {
    // getItemBounds devolve um único BoundingBox, não um array.
    limites = await OBR.scene.items.getItemBounds([item.id]);
  } catch (err) {
    log("getItemBounds falhou", item.id, err);
    throw err;
  }

  if (ciclo !== geracao || !limites) return;
  const { width, height } = limites;
  if (!(Math.min(width, height) > 0)) return;

  const zIndicesExistentes = existentes
    .map((a) => a.zIndex)
    .filter((z) => typeof z === "number" && Number.isFinite(z));
  const ordemBase = zIndicesExistentes.length ? Math.min(...zIndicesExistentes) : 1000;

  const desejados = criarMarcadores(item, limites, emojis, ordemBase);

  // Atalho seguro: só pula se o cache bate E os anexos atuais estão íntegros (inclusive texto).
  if (
    anterior?.estado === estado &&
    anexosValidosParaDesejados(existentes, desejados, item.visible)
  ) {
    return;
  }

  const adicionados = [];
  const atualizacoes = new Map();
  const restantes = [...existentes];

  for (const novo of desejados) {
    const idx = restantes.findIndex(
      (a) => a.type === novo.type && a.metadata?.[MARCA] === novo.metadata?.[MARCA]
    );
    if (idx < 0) {
      adicionados.push(novo);
    } else {
      const [atual] = restantes.splice(idx, 1);
      if (assinaturaAnexo(atual) !== assinaturaAnexo(novo)) {
        atualizacoes.set(atual.id, { atual, novo });
      }
    }
  }

  const obsoletos = restantes;

  if (adicionados.length) {
    if (ciclo !== geracao) return;
    await OBR.scene.items.addItems(adicionados);
    log("addItems", item.id, adicionados.map((a) => a.metadata[MARCA]));
  }

  if (atualizacoes.size) {
    if (ciclo !== geracao) return;
    const idsAtualizar = [...atualizacoes.keys()];
    await OBR.scene.items.updateItems(idsAtualizar, (itensCena) => {
      for (const alvo of itensCena) {
        const par = atualizacoes.get(alvo.id);
        if (!par) continue;
        const { novo } = par;
        alvo.metadata = novo.metadata;
        alvo.name = novo.name;
        alvo.visible = novo.visible;
        alvo.position = novo.position;
        alvo.scale = novo.scale;
        alvo.zIndex = novo.zIndex;
        alvo.disableAutoZIndex = novo.disableAutoZIndex;
        alvo.locked = novo.locked;
        alvo.disableHit = novo.disableHit;
        alvo.disableAttachmentBehavior = novo.disableAttachmentBehavior;
        if (novo.type === "PATH") {
          alvo.commands = novo.commands;
          alvo.style = novo.style;
        } else if (novo.type === "TEXT") {
          alvo.text = novo.text;
        }
      }
    });
    log("updateItems", item.id, idsAtualizar);
  }

  if (obsoletos.length) {
    if (ciclo !== geracao) return;
    const idsRemover = obsoletos.map((a) => a.id);
    await OBR.scene.items.deleteItems(idsRemover);
    log("deleteItems", item.id, idsRemover);
  }

  if (ciclo === geracao) {
    sincronizados.set(item.id, {
      estado,
      tipos: desejados.map((d) => `${d.type}::${d.metadata[MARCA]}`),
    });
  }
}

let eu;
let temporizador;
let emCurso = false;
let pendente = false;
let tentativas = 0;

function agendar(espera = 220) {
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

    const idsAtuais = new Set(fichas.map((f) => f.id));
    for (const id of sincronizados.keys()) {
      if (!idsAtuais.has(id)) sincronizados.delete(id);
    }

    const emojis = metadadosSala?.[SALA] || {};
    const agora = Date.now();

    for (const item of fichas) {
      if (ciclo !== geracao) break;

      const ultimoBloqueio = bloqueioToken.get(item.id) || 0;
      if (agora - ultimoBloqueio < 80) continue;

      try {
        await reconciliar(item, anexosPorToken.get(item.id) || [], emojis, ciclo);
      } catch (err) {
        falhou = true;
        bloqueioToken.set(item.id, Date.now() + 400);
        sincronizados.delete(item.id);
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
      agendar(220);
    } else if (falhou && tentativas < 2) {
      tentativas++;
      agendar(800 * tentativas);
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
    sincronizados.clear();
    bloqueioToken.clear();
    tentativas = 0;
    agendar(150);
  });

  OBR.scene.items.onChange(() => agendar(220));
  OBR.room.onMetadataChange(() => agendar(220));
  OBR.party.onChange(() => agendar(220));
  OBR.player.onChange((jogador) => {
    eu = {
      id: jogador.id ?? eu.id,
      role: jogador.role ?? eu.role,
      connectionId: jogador.connectionId ?? eu.connectionId,
    };
    agendar(220);
  });

  agendar(150);
}

if (OBR.isReady) iniciarMarcadores();
else OBR.onReady(iniciarMarcadores);
