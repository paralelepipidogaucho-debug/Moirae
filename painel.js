import OBR from "./owlbear-sdk.js?v=1.0.5";
import {
  CHAVE, SALA, SISTEMAS, GRUPOS_SISTEMA, EMOJIS, FAVOR, CONTRA, nivelExaustao, niveisExaustao, condicoesAtivas, condicoesExtras, deslocamento, vidaMaxima, limitarVida, DANOS, NIVEIS_VITALIDADE, REGIOES, MARCAS_MOJUBA, ehDnd,
  sistema, temFichaSalva, completarFichaComDemonstracao, modoVisibilidade, numero, proporcao, vitalidade, ferir, curarVitalidade, lerTrilha, lerRegiao, marcasMojuba,
  lerTextoOuCodigo, salvamentosMorte
} from "./ficha.js";
import { EXEMPLOS } from "./exemplos.js";
import { mostrarPrevia } from "./previa.js";

const $ = seletor => document.querySelector(seletor);
const todos = seletor => [...document.querySelectorAll(seletor)];
const modos = todos("[data-modo]");
const demo = !OBR.isAvailable;
let id = null;
let dados = {};
let ultimaLeitura = 0;
let tipoRenderizado;
let telaFicha = "sistemas";
let tipoDano = 1;
let fila = Promise.resolve();
let importando = false;
let temporizador;

function criar(nome, propriedades = {}, ...filhos) {
  const elemento = Object.assign(document.createElement(nome), propriedades);
  elemento.append(...filhos);
  return elemento;
}
const botao = (texto, onclick, extras) => criar("button", { type: "button", onclick, ...extras }, texto);

function estado(seletor, texto = "", tipo = "") {
  const elemento = $(seletor);
  if (!elemento) return;
  elemento.textContent = texto;
  elemento.dataset.tipo = tipo;
  elemento.hidden = !texto;
}

function habilitar() {
  for (const controle of todos("form input, form textarea, form select, form button")) {
    controle.disabled = !id || importando;
  }
}

function escrever(campo, valor, forcar) {
  if (forcar || campo !== document.activeElement) campo.value = valor ?? "";
}

function ligarCampo(campo) {
  campo.onchange = () => {
    if (campo.type === "text") return salvar({ [campo.dataset.k]: campo.value });
    const valor = numero(campo.value);
    const normalizado = valor === null ? "" : Math.max(0, valor);
    campo.value = normalizado;
    salvar({ [campo.dataset.k]: normalizado });
  };
}
todos("[data-k]").forEach(ligarCampo);

modos.forEach(item => { item.onclick = () => salvar({ visibilidade: item.dataset.modo }); });

function mostrarTelaFicha(tela) {
  telaFicha = tela;
  const fichaAberta = tela === "ficha";
  $("#selecao-sistema").hidden = fichaAberta;
  $("#visualizacao-ficha").hidden = !fichaAberta;
  $("#secao-condicoes").hidden = !fichaAberta || !ehDnd(dados);
  $("#importar-ficha").hidden = !fichaAberta;
}
$("#abrir-ficha")?.addEventListener("click", () => mostrarTelaFicha("ficha"));
$("#voltar-sistemas")?.addEventListener("click", () => mostrarTelaFicha("sistemas"));

function alternarCondicao(nome) {
  return salvar(ficha => {
    const cond = condicoesAtivas(ficha);
    return { cond: cond.includes(nome) ? cond.filter(outra => outra !== nome) : [...cond, nome] };
  });
}

for (const [seletor, nomes] of [["#cond-contra", CONTRA], ["#cond-favor", FAVOR]]) {
  for (const nome of nomes) {
    const item = botao(`${EMOJIS[nome]} ${nome}`, () => alternarCondicao(nome));
    item.dataset.cond = nome;
    $(seletor)?.append(item);
  }
}

function mudarExaustao(passo) {
  salvar(ficha => ({ exaust: Math.max(0, Math.min(6, nivelExaustao(ficha) + passo)) }));
}
if ($("#menos-exaustao")) $("#menos-exaustao").onclick = () => mudarExaustao(-1);
if ($("#mais-exaustao")) $("#mais-exaustao").onclick = () => mudarExaustao(1);

if ($("#outra-condicao")) {
  $("#outra-condicao").onsubmit = async evento => {
    evento.preventDefault();
    const campo = $("#outra-nome");
    const nome = campo.value.trim();
    if (!nome) return;
    const chave = $("#outra-tipo").value === "favor" ? "extraFavor" : "extraContra";
    const salvo = await salvar(ficha => {
      const lista = Array.isArray(ficha[chave]) ? ficha[chave] : [];
      return { [chave]: lista.includes(nome) ? lista : [...lista, nome] };
    });
    if (salvo) campo.value = "";
    else estado("#estado-condicoes", "Não foi possível adicionar a condição.", "erro");
  };
}

// Lista do topo: tudo o que está valendo no token. Tocar remove.
let ativasDesenhadas;
function mostrarCondicoes() {
  const cond = condicoesAtivas(dados);
  const extras = condicoesExtras(dados);
  const nivel = nivelExaustao(dados);
  todos("[data-cond]").forEach(item => item.setAttribute("aria-pressed", cond.includes(item.dataset.cond)));
  if ($("#nivel-exaustao")) $("#nivel-exaustao").textContent = nivel;
  [...($("#niveis-exaustao")?.children || [])].forEach((linha, i) => linha.classList.toggle("ativo", i < nivel));

  const total = cond.length + extras.length + (nivel ? 1 : 0);
  if ($("#total-condicoes")) $("#total-condicoes").textContent = total || "";
  const assinatura = JSON.stringify([id, cond, extras, nivel]);
  if (assinatura === ativasDesenhadas) return;
  ativasDesenhadas = assinatura;
  estado("#estado-condicoes");

  const ficha = (texto, tipo, remover) => botao(`${texto} ×`, remover, { className: tipo, title: "Remover" });
  const itens = [
    ...cond.map(nome => ficha(`${EMOJIS[nome]} ${nome}`, FAVOR.includes(nome) ? "favor" : "contra", () => alternarCondicao(nome))),
    ...extras.map(({ nome, tipo, chave }) => ficha(nome, tipo, () => salvar(atual => (
      { [chave]: (Array.isArray(atual[chave]) ? atual[chave] : []).filter(outra => outra !== nome) }
    )))),
    ...(nivel ? [ficha(`${EMOJIS.Exaustão} Exaustão ${nivel}`, "contra", () => salvar({ exaust: 0 }))] : [])
  ];
  $("#ativas")?.replaceChildren(...(itens.length ? itens : [criar("span", { className: "dica" }, "Nenhuma condição ativa.")]));
}

for (let i = 0; i < 7; i++) {
  $("#quadros")?.append(botao("", () => salvar(ficha => {
    const quadros = vitalidade(ficha);
    quadros[i] = (quadros[i] + 1) % DANOS.length;
    return { vitalidade: quadros };
  })));
}

for (const [tipo, seletor, nome] of [
  ["sucesso", "#morte-sucessos", "Sucesso"],
  ["falha", "#morte-falhas", "Falha"]
]) {
  for (let i = 0; i < 3; i++) {
    $(seletor)?.append(botao("", () => salvar(ficha => {
      const contagens = salvamentosMorte(ficha);
      const chave = tipo === "sucesso" ? "salvamentosSucesso" : "salvamentosFalha";
      return { [chave]: i < contagens[tipo] ? i : i + 1 };
    }), { ariaLabel: `${nome} ${i + 1} de 3 nas salvaguardas contra a morte` }));
  }
}

DANOS.forEach(({ nome }, tipo) => {
  if (!tipo) return;
  const item = botao(nome, () => {
    tipoDano = tipo;
    mostrarTipoDano();
  });
  item.dataset.dano = tipo;
  $("#tipos-dano")?.append(item);
});
function mostrarTipoDano() {
  todos("[data-dano]").forEach(item => item.setAttribute("aria-pressed", Number(item.dataset.dano) === tipoDano));
}
mostrarTipoDano();

for (const { chave, nome } of REGIOES) {
  const mudar = passo => () => salvar(ficha => {
    const { atual, max } = lerRegiao(ficha, chave);
    const padrao = SISTEMAS[sistema(ficha)].estresse ? 0 : max ?? 0;
    return { [chave]: Math.max(0, Math.min(max ?? Infinity, (atual ?? padrao) + passo)) };
  });
  const campo = (k, rotulo) => {
    const entrada = criar("input", { type: "number", min: "0", placeholder: rotulo, ariaLabel: `${nome}: ${rotulo}` });
    entrada.dataset.k = k;
    ligarCampo(entrada);
    return entrada;
  };
  const medida = criar("div", { className: "medida" }, criar("i"));
  medida.dataset.regiao = chave;
  $("#regioes")?.append(criar("div", { className: "regiao" },
    criar("fieldset", {},
      criar("legend", {}, nome),
      criar("div", { className: "valores" },
        botao("−", mudar(-1), { ariaLabel: `Tirar 1 de ${nome}` }), campo(chave, "Atual"), "/",
        campo(`${chave}Max`, "Máx."), botao("+", mudar(1), { ariaLabel: `Somar 1 em ${nome}` }))),
    medida));
}

for (const { nome, efeito } of MARCAS_MOJUBA) {
  const item = botao(`${nome} · ${efeito}`, () => salvar(ficha => {
    const marcas = marcasMojuba(ficha);
    return { marcas: marcas.includes(nome) ? marcas.filter(outra => outra !== nome) : [...marcas, nome] };
  }));
  item.dataset.marca = nome;
  $("#marcas")?.append(item);
}

for (const nome of Object.keys(EMOJIS)) {
  const campo = criar("input", { maxLength: 12 });
  campo.dataset.emoji = nome;
  campo.onchange = async () => {
    try {
      const meta = await OBR.room.getMetadata();
      await OBR.room.setMetadata({ [SALA]: { ...meta[SALA], [nome]: campo.value.trim() } });
      estado("#estado-ficha");
    } catch {
      lerEmojis(await OBR.room.getMetadata().catch(() => ({})));
      estado("#estado-ficha", "Não foi possível atualizar os emojis da sala.", "erro");
    }
  };
  $("#emojis")?.append(criar("label", {}, nome, campo));
}

function lerEmojis(meta) {
  for (const campo of todos("[data-emoji]")) escrever(campo, meta[SALA]?.[campo.dataset.emoji] || EMOJIS[campo.dataset.emoji]);
}

function criarTrilha(trilha) {
  const limiteMaximo = trilha.orbital === undefined ? 99 : 20;
  const mudar = calcular => salvar(ficha => {
    const { atual, max } = lerTrilha(ficha, trilha);
    return { [trilha.chave]: Math.max(0, Math.min(max, calcular(atual))) };
  });
  const valor = criar("b");
  const maximo = criar("input", { type: "number", min: "1", max: String(limiteMaximo), ariaLabel: `${trilha.rotulo}: máximo` });
  const pontos = criar("div", { className: "pontos" });
  pontos.dataset.forma = trilha.forma;
  pontos.style.setProperty("--cor", trilha.cor);
  maximo.onchange = () => {
    const novo = Math.max(1, Math.min(limiteMaximo, Math.round(numero(maximo.value) ?? trilha.padrao)));
    maximo.value = novo;
    salvar(ficha => ({ [trilha.max]: novo, [trilha.chave]: Math.min(novo, lerTrilha(ficha, trilha).atual) }));
  };
  $("#trilhas")?.append(criar("div", { className: "trilha" },
    criar("div", { className: "legenda-barra" }, criar("span", {}, `${trilha.rotulo} `, valor), criar("label", {}, "Máx.", maximo)),
    criar("div", { className: "controle" },
      botao("−", () => mudar(atual => atual - 1), { ariaLabel: `Gastar 1 de ${trilha.rotulo}` }), pontos,
      botao("+", () => mudar(atual => atual + 1), { ariaLabel: `Recuperar 1 de ${trilha.rotulo}` }))));

  let desenhado;
  return forcar => {
    const { atual, max } = lerTrilha(dados, trilha);
    valor.textContent = `${atual}/${max}`;
    escrever(maximo, max, forcar);
    if (desenhado !== max) {
      desenhado = max;
      pontos.replaceChildren(...(max > 10 ? [criar("progress", { max, ariaLabel: trilha.rotulo })]
        : Array.from({ length: max }, (_, i) => botao("", () => mudar(agora => agora === i + 1 ? i : i + 1),
          { ariaLabel: `${trilha.rotulo}: ${i + 1}` }))));
    }
    if (max > 10) pontos.firstChild.value = atual;
    else [...pontos.children].forEach((ponto, i) => ponto.classList.toggle("cheio", i < atual));
  };
}

let trilhasAtivas = [];

function grupoSistema(tipo) {
  return GRUPOS_SISTEMA.find(grupo => {
    if (grupo.fichas?.some(ficha => ficha.chave === tipo)) return true;
    return grupo.edicoes?.some(edicao => edicao.fichas.some(ficha => ficha.chave === tipo));
  }) || GRUPOS_SISTEMA[0];
}

function edicaoSistema(tipo) {
  const grupo = grupoSistema(tipo);
  return grupo.edicoes?.find(edicao => edicao.fichas.some(ficha => ficha.chave === tipo));
}

function mostrarSeletoresSistema(tipo) {
  const grupoAtual = grupoSistema(tipo);
  const edicaoAtual = edicaoSistema(tipo);
  $("#sistemas")?.replaceChildren(...GRUPOS_SISTEMA.map(grupo => {
    const item = botao(grupo.nome, () => {
      if (grupo === grupoAtual) return;
      const primeiraEdicao = grupo.edicoes?.[0];
      const chave = primeiraEdicao?.fichas[0].chave ?? grupo.fichas[0].chave;
      if (chave !== tipo) trocarSistema(chave);
    });
    item.setAttribute("aria-pressed", String(grupo === grupoAtual));
    return item;
  }));

  const fichas = edicaoAtual?.fichas || grupoAtual.fichas || [];
  $("#fichas-sistema")?.replaceChildren(...fichas.map(ficha => {
    const item = botao(ficha.nome, () => {
      if (ficha.chave !== tipo || grupoAtual.chave === "mundo-trevas") trocarSistema(ficha.chave);
    });
    item.setAttribute("aria-pressed", String(ficha.chave === tipo));
    return item;
  }));

  const caixaEdicoes = $("#grupo-edicoes");
  if (caixaEdicoes) caixaEdicoes.hidden = !grupoAtual.edicoes;
  $("#edicoes-sistema")?.replaceChildren(...(grupoAtual.edicoes || []).map(edicao => {
    const item = botao(edicao.nome, () => {
      if (edicao !== edicaoAtual) trocarSistema(edicao.fichas[0].chave);
    });
    item.setAttribute("aria-pressed", String(edicao === edicaoAtual));
    return item;
  }));
}

function rotulosVisibilidade(modelo) {
  if (modelo.formato === "vitalidade") return ["Tudo", "Só Vitalidade"];
  if (modelo.formato === "mojuba") return ["Tudo", "Só Axé"];
  if (modelo.formato === "regioes") return ["Com números", "Só barras"];
  if (modelo.formato === "trilhas") return ["Tudo", "Só atributos"];
  const sufixo = modelo.defesa ? ` + ${modelo.defesa}` : "";
  return [`${modelo.vida} com nº${sufixo}`, `Barra${sufixo}`];
}

function mostrarSistema(tipo, modelo) {
  tipoRenderizado = tipo;
  mostrarSeletoresSistema(tipo);
  if ($("#titulo-ficha-token")) $("#titulo-ficha-token").textContent = SISTEMAS[tipo].nome;
  if ($("#campos-identidade")) {
    const campos = modelo.identidade || [];
    $("#campos-identidade").hidden = !campos.length;
    $("#campos-identidade").replaceChildren(...campos.map(({ chave, rotulo }) => {
      const campo = criar("input", { type: "text", placeholder: rotulo });
      campo.dataset.k = chave;
      ligarCampo(campo);
      return criar("label", {}, rotulo, campo);
    }));
  }
  for (const bloco of todos("[data-formato]")) bloco.hidden = !bloco.dataset.formato.split(" ").includes(modelo.formato);
  if ($("#secao-condicoes")) $("#secao-condicoes").hidden = telaFicha !== "ficha" || !ehDnd({ sistema: tipo });
  const efeitosExaustao = niveisExaustao({ sistema: tipo });
  $("#niveis-exaustao")?.replaceChildren(...efeitosExaustao.map(efeito => criar("li", {}, efeito)));
  if ($("#dica-exaustao")) {
    $("#dica-exaustao").textContent = tipo === "dnd55"
      ? "As penalidades são cumulativas. Descanso longo remove 1 nível; 6 níveis causam a morte."
      : "Os efeitos se acumulam. Descanso longo remove 1 nível.";
  }
  rotulosVisibilidade(modelo).forEach((texto, i) => { if (modos[i]) modos[i].textContent = texto; });

  $("#trilhas")?.replaceChildren();
  if ($("#rotulo-regioes")) $("#rotulo-regioes").textContent = modelo.estresse ? "Estresse por região" : "Saúde por região";
  trilhasAtivas = [...(modelo.trilhas || []), ...(modelo.orbitalTrilhas || [])].map(criarTrilha);

  if (modelo.formato !== "barra") return;
  if ($("#rotulo-hp")) $("#rotulo-hp").textContent = modelo.vida;
  if ($("#rotulo-hp-max")) $("#rotulo-hp-max").textContent = `${modelo.vida} máx.`;
  if ($("#rotulo-ca")) $("#rotulo-ca").textContent = modelo.defesa || "CA";
  if ($("#rotulo-barra")) $("#rotulo-barra").textContent = modelo.vida;
  $("#barra")?.setAttribute("aria-label", modelo.vida);
  if ($("#campo-ca")) $("#campo-ca").hidden = !modelo.defesa;
  if ($("#campo-temp")) $("#campo-temp").hidden = !modelo.temp;
  if ($("#campo-desloc")) $("#campo-desloc").hidden = !modelo.desloc;
  if ($("#campo-percepcao")) $("#campo-percepcao").hidden = !modelo.percepcao;
  if ($("#deslocamento-percepcao")) $("#deslocamento-percepcao").hidden = !modelo.desloc && !modelo.percepcao;
  const recursos = modelo.recursos || [];
  if ($("#recursos")) {
    $("#recursos").hidden = !recursos.length;
    $("#recursos").replaceChildren(...recursos.map(({ chave, rotulo, padrao }) => {
      const campo = criar("input", { type: "number", min: "0", placeholder: padrao === undefined ? "" : String(padrao) });
      campo.dataset.k = chave;
      ligarCampo(campo);
      return criar("label", {}, rotulo, campo);
    }));
  }
}

function renderizar(forcar = false) {
  const tipo = sistema(dados);
  const modelo = SISTEMAS[tipo];
  if (tipo !== tipoRenderizado) mostrarSistema(tipo, modelo);
  for (const campo of todos("[data-k]")) escrever(campo, dados[campo.dataset.k], forcar);

  const maximo = vidaMaxima(dados);
  const reduzido = maximo !== numero(dados.hpMax);
  const lida = numero(dados.hp);
  const vida = reduzido && lida !== null ? Math.min(lida, maximo) : lida;
  const temp = modelo.temp ? Math.max(0, numero(dados.temp) ?? 0) : 0;
  const parte = proporcao(vida, maximo);
  const resumo = maximo !== null ? `${vida ?? "—"}/${maximo}` : String(vida ?? "—");
  if ($("#vida")) $("#vida").style.transform = `scaleX(${parte})`;
  if ($("#valor-barra")) $("#valor-barra").textContent = resumo;
  if ($("#valor-temp")) {
    $("#valor-temp").textContent = `+${temp} temp.`;
    $("#valor-temp").hidden = !temp;
  }
  $("#barra")?.classList.toggle("envolta", temp > 0);
  $("#barra")?.setAttribute("aria-valuenow", String(Math.round(parte * 100)));
  $("#barra")?.setAttribute("aria-valuetext", temp ? `${resumo}, mais ${temp} de vida temporária` : resumo);

  const salvamentos = salvamentosMorte(dados);
  const dnd = ehDnd(dados);
  const mostrarSalvamentos = dnd && vida !== null && (vida <= 0 || salvamentos.falha > 0);
  $("#salvamentos-morte").hidden = !mostrarSalvamentos;
  $("#linha-sucessos").hidden = vida > 0;
  for (const [tipoSalvamento, seletor] of [["sucesso", "#morte-sucessos"], ["falha", "#morte-falhas"]]) {
    [...($(seletor)?.children || [])].forEach((bolinha, i) => {
      const marcado = i < salvamentos[tipoSalvamento];
      bolinha.className = marcado ? "cheio" : "";
      bolinha.setAttribute("aria-pressed", String(marcado));
      bolinha.title = `${tipoSalvamento === "sucesso" ? "Sucesso" : "Falha"} ${i + 1} de 3`;
    });
  }

  const quadros = vitalidade(dados);
  if ($("#quadros")) {
    [...$("#quadros").children].forEach((quadro, i) => {
      quadro.className = `d${quadros[i]}`;
      quadro.title = DANOS[quadros[i]].nome;
      quadro.ariaLabel = `Quadrado ${i + 1}: ${DANOS[quadros[i]].nome}`;
    });
  }
  if ($("#nivel-vitalidade")) $("#nivel-vitalidade").textContent = NIVEIS_VITALIDADE[quadros.filter(Boolean).length];

  for (const medida of todos("[data-regiao]")) {
    const { atual, max } = lerRegiao(dados, medida.dataset.regiao);
    const saude = proporcao(atual, max);
    if (medida.firstChild) medida.firstChild.style.transform = `scaleX(${saude})`;
    medida.dataset.nivel = modelo.estresse
      ? (saude >= 1 ? "zerada" : saude >= 0.5 ? "ferida" : "bem")
      : atual !== null && atual <= 0 ? "zerada" : saude > 0.5 ? "bem" : "ferida";
  }
  trilhasAtivas.forEach(atualizarTrilha => atualizarTrilha(forcar));

  const marcas = marcasMojuba(dados);
  todos("[data-marca]").forEach(item => item.setAttribute("aria-pressed", marcas.includes(item.dataset.marca)));
  const modo = modoVisibilidade(dados);
  modos.forEach(item => item.setAttribute("aria-pressed", item.dataset.modo === modo));
  todos("#abas [data-sistema]").forEach(item => item.setAttribute("aria-pressed", item.dataset.sistema === tipo));
  mostrarCondicoes();
  const desloc = modelo.desloc ? deslocamento(dados) : null;
  if ($("#vida-reduzida")) {
    $("#vida-reduzida").textContent = reduzido ? `Vida máxima agora: ${maximo} (Exaustão ${nivelExaustao(dados)})` : "";
    $("#vida-reduzida").hidden = !reduzido;
  }
  if ($("#desloc-atual")) {
    const mudou = Boolean(desloc) && desloc.atual < desloc.base;
    $("#desloc-atual").textContent = mudou ? `Deslocamento agora: ${desloc.atual} m (${desloc.causas.join(", ")})` : "";
    $("#desloc-atual").hidden = !mudou;
  }
  if (demo && $("#desenho")) mostrarPrevia($("#desenho"), dados);
}

function mostrar(item, mensagem) {
  const trocou = id !== (item?.id ?? null);
  id = item?.id ?? null;
  if ($("#ficha")) $("#ficha").hidden = !id;
  if (!id && $("#secao-condicoes")) $("#secao-condicoes").hidden = true;
  if (trocou) {
    tipoRenderizado = undefined;
    estado("#estado-ficha");
    estado("#estado-importacao");
  }
  habilitar();
  estado("#aviso", mensagem);
  if (!item) {
    mostrarImagemToken(null);
    if (trocou) mostrarTelaFicha("sistemas");
    return;
  }
  mostrarImagemToken(item.image?.url, item.text?.plainText || item.name);
  dados = { nome: item.text?.plainText || item.name, ...item.metadata[CHAVE] };
  if (trocou) mostrarTelaFicha(temFichaSalva(item.metadata?.[CHAVE]) ? "ficha" : "sistemas");
  renderizar(trocou);
}

function mostrarImagemToken(url, nome) {
  const imagem = $("#imagem-token-ficha");
  if (!imagem) return;
  imagem.alt = nome ? `Token de ${nome}` : "Token selecionado";
  imagem.onerror = () => {
    imagem.hidden = true;
    imagem.removeAttribute("src");
  };
  imagem.hidden = typeof url !== "string" || !url;
  if (imagem.hidden) {
    imagem.removeAttribute("src");
    return;
  }
  imagem.src = url;
}

async function atualizar() {
  const leitura = ++ultimaLeitura;
  try {
    const pronta = await OBR.scene.isReady();
    const selecao = pronta ? await OBR.player.getSelection() : null;
    const [item] = selecao?.length === 1 ? await OBR.scene.items.getItems(selecao) : [];
    if (leitura !== ultimaLeitura) return;
    mostrar(item, item ? "" : pronta ? "Selecione um token no mapa." : "Abra uma cena para usar a ficha.");
  } catch {
    if (leitura === ultimaLeitura) mostrar(null, "Não foi possível ler a cena do Owlbear Rodeo.");
  }
}

function agendarAtualizacao() {
  clearTimeout(temporizador);
  temporizador = setTimeout(atualizar, 35);
}

function salvar(mudanca, alvo = id) {
  if (!alvo) return Promise.resolve(false);
  if (demo) {
    dados = { ...dados, ...limitarVida(dados, typeof mudanca === "function" ? mudanca(dados) : mudanca) };
    EXEMPLOS[sistema(dados)] = dados;
    renderizar();
    return Promise.resolve(true);
  }
  if (id === alvo) {
    const otimista = typeof mudanca === "function" ? mudanca(dados) : mudanca;
    dados = { ...dados, ...limitarVida(dados, otimista) };
    renderizar();
  }
  const operacao = fila.then(async () => {
    try {
      const [item] = await OBR.scene.items.getItems([alvo]);
      if (!item) throw new Error();
      const ficha = item.metadata[CHAVE] || {};
      const camposEditados = limitarVida(ficha, typeof mudanca === "function" ? mudanca(ficha) : mudanca);
      await OBR.scene.items.updateItems([item], itens => {
        itens[0].metadata[CHAVE] = { ...ficha, ...camposEditados };
      });
      const [confirmado] = await OBR.scene.items.getItems([alvo]);
      const salvo = confirmado?.metadata[CHAVE];
      if (!salvo || !Object.entries(camposEditados).every(([chave, valor]) => JSON.stringify(salvo[chave]) === JSON.stringify(valor))) {
        throw new Error();
      }
      if (id === alvo) {
        await atualizar();
        if (id === alvo) estado("#estado-ficha");
      }
      return true;
    } catch {
      if (id === alvo) {
        await atualizar();
        if (id === alvo) estado("#estado-ficha", "Não foi possível salvar. Verifique sua permissão sobre o token.", "erro");
      }
      return false;
    }
  });
  fila = operacao.catch(() => {});
  return operacao;
}

function trocarSistema(chave) {
  if (!demo) {
    if (grupoSistema(chave).chave === "mundo-trevas") {
      const nomeToken = dados.nome;
      return salvar(ficha => completarFichaComDemonstracao(ficha, chave, EXEMPLOS[chave], nomeToken));
    }
    return salvar({ sistema: chave });
  }
  dados = EXEMPLOS[chave];
  document.body.style.setProperty("--aura", { anoum: "#27576b", mojuba: "#1b6653", vampiro: "#7d1f38", trevas: "#6b3418" }[chave] || "#60358d");
  renderizar(true);
}

function aplicar(sinal) {
  const quantidade = Math.max(0, numero($("#qtd")?.value) ?? 0);
  if (!quantidade) return;
  salvar(ficha => {
    const modelo = SISTEMAS[sistema(ficha)];
    if (modelo.formato === "vitalidade") {
      return { vitalidade: (sinal < 0 ? ferir : curarVitalidade)(vitalidade(ficha), tipoDano, Math.floor(quantidade)) };
    }
    let vida = numero(ficha.hp) ?? 0;
    const temp = modelo.temp ? Math.max(0, numero(ficha.temp) ?? 0) : 0;
    const maximo = vidaMaxima(ficha);
    if (maximo !== null && maximo < numero(ficha.hpMax)) vida = Math.min(vida, maximo);
    const alteracao = {};
    if (sinal < 0) {
      const absorvido = Math.min(temp, quantidade);
      vida = Math.max(0, vida - (quantidade - absorvido));
      if (absorvido > 0) alteracao.temp = temp - absorvido;
    } else {
      vida += quantidade;
      if (maximo !== null) vida = Math.min(vida, maximo);
    }
    return { ...alteracao, hp: vida };
  });
}

async function importar(campo, carregar) {
  if (!id || importando) return;
  const alvo = id;
  importando = true;
  habilitar();
  estado("#estado-importacao", "Lendo ficha…");
  try {
    const alteracao = await carregar(campo.value.trim());
    if (id !== alvo) {
      estado("#estado-importacao", "O token selecionado mudou. Selecione o token desejado e importe novamente.", "erro");
      return;
    }
    if (!await salvar(alteracao, alvo)) {
      if (id === alvo) estado("#estado-importacao", "A ficha foi lida, mas não pôde ser salva neste token.", "erro");
      return;
    }
    campo.value = "";
    if (id === alvo) estado("#estado-importacao", `Ficha de ${SISTEMAS[alteracao.sistema].nome} aplicada no token.`, "sucesso");
  } catch (erro) {
    if (id === alvo) estado("#estado-importacao", erro.message, "erro");
  } finally {
    importando = false;
    habilitar();
  }
}

if ($("#importacao-texto")) {
  $("#importacao-texto").onsubmit = evento => {
    evento.preventDefault();
    importar($("#texto"), async texto => lerTextoOuCodigo(texto, sistema(dados)));
  };
}
if ($("#dano")) $("#dano").onclick = () => aplicar(-1);
if ($("#cura")) $("#cura").onclick = () => aplicar(1);

function iniciarDemonstracao() {
  document.body.classList.add("demo");
  if ($("#vitrine")) $("#vitrine").hidden = false;
  if ($("#aviso")) $("#aviso").hidden = true;
  if ($("#ficha")) $("#ficha").hidden = false;
  if ($("#secao-emojis")) $("#secao-emojis").hidden = true;
  if ($("#selecao-sistema")) $("#selecao-sistema").hidden = true;
  if ($("#visualizacao-ficha")) $("#visualizacao-ficha").hidden = false;
  if ($("#importar-ficha")) $("#importar-ficha").hidden = false;
  if ($("#secao-condicoes")) $("#secao-condicoes").hidden = false;
  telaFicha = "ficha";
  id = "demo";
  for (const chave of Object.keys(EXEMPLOS)) {
    const aba = botao(SISTEMAS[chave].nome, () => trocarSistema(chave));
    aba.dataset.sistema = chave;
    $("#abas")?.append(aba);
  }
  trocarSistema("vampiro");

  if ($("#manifesto")) $("#manifesto").value = new URL("manifest.json", location.href).href;
  if ($("#copiar")) {
    $("#copiar").onclick = async () => {
      const campo = $("#manifesto");
      try {
        await navigator.clipboard.writeText(campo.value);
        estado("#estado-copia", "Endereço copiado.", "sucesso");
      } catch {
        campo.focus();
        campo.select();
        estado("#estado-copia", "Endereço selecionado para copiar.");
      }
    };
  }
}

function iniciarOwlbear() {
  OBR.room.onMetadataChange(lerEmojis);
  OBR.room.getMetadata().then(lerEmojis).catch(() => {});
  OBR.player.onChange(agendarAtualizacao);
  OBR.scene.items.onChange(agendarAtualizacao);
  OBR.scene.onReadyChange(atualizar);
  atualizar();
  setInterval(atualizar, 250);
}

if (demo) iniciarDemonstracao();
else if (OBR.isReady) iniciarOwlbear();
else OBR.onReady(iniciarOwlbear);
habilitar();
