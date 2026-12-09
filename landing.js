// Landing page: reaproveita o gerador de sprites do jogo.
import { spriteURL, aparencias } from "./dist/src/ui/sprites.js";
import { alternarMusica, musicaAtiva, iniciarAudioNoPrimeiroClique, definirAmbiente } from "./dist/src/ui/som.js";

const CLASSES = [
  { nome: "Guerreiro", vida: 110, ataque: 14, vel: 3, txt: "Defesa 4. Golpe pesado que pode atordoar." },
  { nome: "Mago", vida: 85, ataque: 10, vel: 6, txt: "Bola de fogo (3x) que queima e pode silenciar." },
  { nome: "Arqueiro", vida: 85, ataque: 14, vel: 8, txt: "25% de crítico. Chuva de flechas com sangramento." },
  { nome: "Vampiro", vida: 100, ataque: 12, vel: 7, txt: "Recupera metade do dano. Ferido, entra em fúria." },
  { nome: "Ninja", vida: 80, ataque: 13, vel: 9, txt: "20% de esquiva. Sombra: ataca duas vezes e envenena." },
  { nome: "Curandeiro", vida: 100, ataque: 12, vel: 5, txt: "Cura um aliado e o abençoa com regeneração." },
  { nome: "Paladino", vida: 135, ataque: 13, vel: 4, txt: "Escudo divino em um aliado, com reflexo de dano." },
  { nome: "Necromante", vida: 95, ataque: 13, vel: 6, txt: "Maldição: veneno, lentidão e roubo de energia." },
  { nome: "Bardo", vida: 125, ataque: 16, vel: 6, txt: "Canção que inspira aliados; o ataque silencia." },
  { nome: "Berserker", vida: 118, ataque: 12, vel: 5, txt: "Mais forte quanto mais ferido. Troca vida por dano." },
  { nome: "Ilusionista", vida: 85, ataque: 12, vel: 7, txt: "Imagens ilusórias que anulam golpes inteiros." },
];
const VISUAL = {
  Bardo: { pele: "media", cabelo: "longo", corCabelo: "ruivo", roupa: "tunica", corRoupa: "dourado" },
  Berserker: { pele: "clara", cabelo: "moicano", corCabelo: "ruivo", roupa: "tunica", corRoupa: "vermelho" },
  Ilusionista: { pele: "palida", cabelo: "coque", corCabelo: "azul", roupa: "manto", corRoupa: "roxo" },
};

const sprite = nome => {
  const i = CLASSES.findIndex(x => x.nome === nome);
  return spriteURL(VISUAL[nome] ?? aparencias.get(i + 1), nome);
};

// Vitrine do topo: troca o duelo de tempos em tempos
const [esq, dir] = document.querySelectorAll(".duelo-vitrine .lutador");
let par = 0;
function mostrarPar() {
  const a = CLASSES[(par * 2) % CLASSES.length];
  const b = CLASSES[(par * 2 + 1) % CLASSES.length];
  esq.src = sprite(a.nome);
  dir.src = sprite(b.nome);
}
mostrarPar();
const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduzir) {
  setInterval(() => {
    if (document.hidden) return;
    const vitrine = document.querySelector(".duelo-vitrine");
    vitrine.classList.add("trocando");
    setTimeout(() => { par++; mostrarPar(); vitrine.classList.remove("trocando"); }, 220);
  }, 4000);
}

// Grade de classes
const barra = (rotulo, v, max) =>
  `<div class="stat"><span>${rotulo}</span><i style="--p:${(v / max).toFixed(2)}"></i><b>${v}</b></div>`;
document.getElementById("grade-classes").innerHTML = CLASSES.map((c, i) => `
  <article class="painel classe" style="--i:${i}">
    <img class="sprite" src="${sprite(c.nome)}" alt="Sprite do ${c.nome}" width="64" height="72">
    <h3>${c.nome}</h3>
    <p>${c.txt}</p>
    ${barra("Vida", c.vida, 135)}${barra("Ataque", c.ataque, 16)}${barra("Vel.", c.vel, 9)}
  </article>`).join("");

// Revela as seções ao rolar
const obs = new IntersectionObserver(entradas => {
  for (const e of entradas) if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); }
}, { rootMargin: "0px 0px -80px 0px" });
document.querySelectorAll(".revelar").forEach(el => obs.observe(el));

// Tema (mesma chave do jogo)
document.getElementById("alternar-tema").addEventListener("click", () => {
  const raiz = document.documentElement;
  const escuroAgora = raiz.dataset.tema ? raiz.dataset.tema === "escuro" : matchMedia("(prefers-color-scheme: dark)").matches;
  raiz.dataset.tema = escuroAgora ? "claro" : "escuro";
  localStorage.setItem("tema", raiz.dataset.tema);
});

// Trilha de abertura: começa no primeiro clique (regra do navegador)
definirAmbiente("titulo");
iniciarAudioNoPrimeiroClique();
const botaoMusica = document.getElementById("alternar-musica");
const pintarMusica = () => {
  botaoMusica.setAttribute("aria-pressed", String(musicaAtiva()));
  botaoMusica.classList.toggle("desligado", !musicaAtiva());
};
pintarMusica();
botaoMusica.addEventListener("click", () => { alternarMusica(); pintarMusica(); });
