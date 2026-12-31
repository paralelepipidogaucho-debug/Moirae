// Prévia do token em SVG para a página fora do Owlbear Rodeo.
import { desenhar, sinaisCondicoes } from "./desenho.js";

const NS = "http://www.w3.org/2000/svg";
const LETRAS = { 0: "M", 1: "L", 4: "C", 5: "Z" };
const LADO = 200;

function no(nome, atributos, texto) {
  const elemento = document.createElementNS(NS, nome);
  for (const [chave, valor] of Object.entries(atributos)) elemento.setAttribute(chave, valor);
  if (texto) elemento.textContent = texto;
  return elemento;
}

export function mostrarPrevia(grupo, ficha) {
  const formas = desenhar(ficha, { largura: LADO, altura: LADO }).map(forma => no("path", {
    d: forma.comandos.map(([codigo, ...pontos]) => LETRAS[codigo] + pontos.map(p => p.toFixed(2)).join(" ")).join(""),
    fill: forma.cor, "fill-opacity": forma.opacidade, stroke: forma.contorno, "stroke-width": forma.traco
  }));
  const condicoes = sinaisCondicoes(ficha);
  if (condicoes) formas.push(no("text", { x: LADO / 2, y: 32, "text-anchor": "middle", "font-size": LADO / 6 }, condicoes));
  grupo.replaceChildren(...formas);
}
