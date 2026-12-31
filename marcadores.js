import OBR, { buildPath, buildText } from "https://esm.sh/@owlbear-rodeo/sdk@3.1.0";
import { CHAVE, MARCA, SALA } from "./ficha.js";
import { desenhar, sinaisCondicoes } from "./desenho.js";

function criarMarcadores(item, limites, emojis, ordem) {
  const ficha = item.metadata[CHAVE];
  const { min, width, height } = limites;
  const marcadores = [];
  const adicionar = (tipo, nome, construtor) => {
    marcadores.push(construtor.attachedTo(item.id).layer("ATTACHMENT").locked(true).disableHit(true)
      .disableAttachmentBehavior(["ROTATION"]).visible(item.visible)
      .metadata({ [MARCA]: tipo }).name(`Moirae · ${nome}`)
      .zIndex(ordem + marcadores.length).disableAutoZIndex(true).build());
  };
  for (const forma of desenhar(ficha, { largura: width, altura: height })) {
    adicionar(forma.tipo, forma.nome, buildPath().commands(forma.comandos).position({ x: min.x, y: min.y })
      .fillColor(forma.cor).fillOpacity(forma.opacidade)
      .strokeColor(forma.contorno).strokeWidth(forma.traco).strokeOpacity(forma.traco ? 1 : 0));
  }
  const condicoes = sinaisCondicoes(ficha, emojis);
  if (condicoes) {
    adicionar("condicoes", "Condições", buildText().textType("PLAIN").plainText(condicoes)
      .textAlign("CENTER").textAlignVertical("TOP").width(width).height(height)
      .fontSize(width / 6).position({ x: min.x, y: min.y }));
  }
  return marcadores;
}

const nossoAnexo = item => item.attachedTo && typeof item.metadata[MARCA] === "string";

function assinatura(item, emojis) {
  return JSON.stringify([item.metadata[CHAVE], emojis, item.visible, item.position, item.scale, item.rotation, item.image, item.grid]);
}

let geracao = 0;
// Último desenho confirmado de cada token: assinatura dos dados e tipos criados.
const sincronizados = new Map();

async function reconciliar(item, existentes, emojis, ciclo) {
  const estado = assinatura(item, emojis);
  const anterior = sincronizados.get(item.id);
  if (anterior?.estado === estado && existentes.length === anterior.tipos.length &&
      anterior.tipos.every(tipo => existentes.some(anexo =>
        anexo.metadata[MARCA] === tipo && anexo.visible === item.visible))) return;

  const ordem = existentes.length ? Math.min(...existentes.map(anexo => anexo.zIndex)) : Date.now();
  const limites = await OBR.scene.items.getItemBounds([item.id]);
  if (ciclo !== geracao || !(Math.min(limites.width, limites.height) > 0)) return;
  const desejados = criarMarcadores(item, limites, emojis, ordem);

  const adicionados = [];
  const atualizacoes = new Map();
  const obsoletos = [...existentes];
  for (const novo of desejados) {
    const indice = obsoletos.findIndex(anexo => anexo.type === novo.type && anexo.metadata[MARCA] === novo.metadata[MARCA]);
    if (indice < 0) adicionados.push(novo);
    else {
      const [anexo] = obsoletos.splice(indice, 1);
      const campos = ["metadata", "name", "visible", "position", "scale", "zIndex", "disableAutoZIndex",
        ...(novo.type === "PATH" ? ["commands", "style"] : ["text"])];
      const mudancas = campos.filter(campo => JSON.stringify(anexo[campo]) !== JSON.stringify(novo[campo]));
      if (mudancas.length) atualizacoes.set(anexo.id, { anexo, novo, mudancas });
    }
  }
  if (adicionados.length) await OBR.scene.items.addItems(adicionados);
  if (ciclo !== geracao) return;
  if (atualizacoes.size) {
    await OBR.scene.items.updateItems([...atualizacoes.values()].map(({ anexo }) => anexo), anexos => {
      for (const anexo of anexos) {
        const { novo, mudancas } = atualizacoes.get(anexo.id);
        for (const campo of mudancas) anexo[campo] = novo[campo];
      }
    });
  }
  if (ciclo !== geracao) return;
  if (obsoletos.length) await OBR.scene.items.deleteItems(obsoletos.map(anexo => anexo.id));
  sincronizados.set(item.id, { estado, tipos: desejados.map(novo => novo.metadata[MARCA]) });
}

let eu;
let temporizador;
let emCurso = false;
let pendente = false;
let tentativas = 0;

function agendar(espera = 120) {
  clearTimeout(temporizador);
  temporizador = setTimeout(sincronizar, espera);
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
    if (!await OBR.scene.isReady()) return;
    const [itens, outros, metadados] = await Promise.all([
      OBR.scene.items.getItems(), OBR.party.getPlayers(), OBR.room.getMetadata()
    ]);
    const jogadores = [...outros.filter(jogador => jogador.connectionId !== eu.connectionId), eu];
    const ordenar = (a, b) => a.connectionId.localeCompare(b.connectionId);
    const mestre = jogadores.filter(jogador => jogador.role === "GM").sort(ordenar)[0];
    if (mestre && mestre.connectionId !== eu.connectionId) return;
    const primeiraConexao = jogadores.filter(jogador => jogador.id === eu.id).sort(ordenar)[0];
    if (!mestre && primeiraConexao.connectionId !== eu.connectionId) return;
    const anexos = new Map();
    for (const item of itens.filter(nossoAnexo)) {
      if (!anexos.has(item.attachedTo)) anexos.set(item.attachedTo, []);
      anexos.get(item.attachedTo).push(item);
    }
    const fichas = itens.filter(item => item.metadata[CHAVE] && (mestre || item.createdUserId === eu.id));
    const idsAtuais = new Set(fichas.map(item => item.id));
    for (const id of sincronizados.keys()) {
      if (!idsAtuais.has(id)) sincronizados.delete(id);
    }
    for (const item of fichas) {
      if (ciclo !== geracao) break;
      try {
        await reconciliar(item, anexos.get(item.id) || [], metadados[SALA] || {}, ciclo);
      } catch {
        falhou = true;
      }
    }
  } catch {
    falhou = true;
  } finally {
    emCurso = false;
    if (!falhou) tentativas = 0;
    if (pendente) {
      pendente = false;
      agendar();
    } else if (falhou && tentativas < 1) {
      tentativas++;
      agendar(800);
    }
  }
}

async function iniciarMarcadores() {
  const [id, role, connectionId] = await Promise.all([
    OBR.player.getId(), OBR.player.getRole(), OBR.player.getConnectionId()
  ]);
  eu = { id, role, connectionId };
  OBR.scene.onReadyChange(() => {
    geracao++;
    sincronizados.clear();
    tentativas = 0;
    agendar();
  });
  OBR.scene.items.onChange(() => agendar());
  OBR.room.onMetadataChange(() => agendar());
  OBR.party.onChange(() => agendar());
  OBR.player.onChange(jogador => {
    if (jogador.role === eu.role) return;
    eu = jogador;
    agendar();
  });
  agendar();
}

if (OBR.isReady) iniciarMarcadores();
else OBR.onReady(iniciarMarcadores);
