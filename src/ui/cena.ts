// Só reproduz eventos já decididos pelo combate; nunca decide nada.
import { Personagem } from "../modelo/Personagem.js";
import { Evento } from "./eventos.js";
import { aparenciaDe, spriteURL, armaURL } from "./sprites.js";
import { tocarSom } from "./som.js";

// 1 = normal, 2 = duas vezes mais rápido...
let velocidade = 1;
export function definirVelocidade(fator: number): void { velocidade = fator; }

function comVelocidade(a: Animation): Animation {
  a.playbackRate = velocidade;
  return a;
}

function esc(texto: string): string {
  return texto.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

const fundoURL: Record<string, string> = {};

function temaEscuro(): boolean {
  const t = document.documentElement.dataset.tema;
  return t ? t === "escuro" : window.matchMedia("(prefers-color-scheme: dark)").matches;
}

// Noite no tema escuro, dia no claro
const PALETA = {
  noite: { ceu: ["#1b1730", "#2b2148", "#4a2f5e"], brilho: "#e8e0ff", astro: "#f3e6b0", longe: "#352a55", perto: "#26203d" },
  dia: { ceu: ["#7cc4ea", "#a6d8f2", "#d4ecf7"], brilho: "", astro: "#fff1b8", longe: "#8fb7a0", perto: "#6e9a78" },
};

function desenharFundo(): string {
  const chave = temaEscuro() ? "noite" : "dia";
  if (fundoURL[chave]) return fundoURL[chave];
  const cor = PALETA[chave];
  const L = 220, A = 60;
  const canvas = document.createElement("canvas");
  canvas.width = L;
  canvas.height = A;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  const pintar = (cor: string, x: number, y: number, l: number, a: number) => {
    ctx.fillStyle = cor;
    ctx.fillRect(x, y, l, a);
  };
  pintar(cor.ceu[0], 0, 0, L, 15);
  pintar(cor.ceu[1], 0, 15, L, 10);
  pintar(cor.ceu[2], 0, 25, L, 19);
  // posições fixas: o cenário não pode usar Math.random
  if (cor.brilho) for (let i = 0; i < 30; i++) pintar(cor.brilho, (i * 53) % L, (i * 17) % 22, 1, 1);
  pintar(cor.astro, 171, 4, 4, 6);
  pintar(cor.astro, 170, 5, 6, 4);
  for (let x = 0; x < L; x++) {
    const longe = 12 + Math.round(6 * Math.sin(x / 13) + 3 * Math.sin(x / 5));
    pintar(cor.longe, x, 44 - longe, 1, longe);
    const perto = 5 + Math.round(3 * Math.sin(x / 9 + 1) + 2 * Math.sin(x / 4));
    pintar(cor.perto, x, 44 - perto, 1, perto);
  }
  pintar("#3f7a3a", 0, 44, L, 2);
  pintar("#2f5f2c", 0, 46, L, 1);
  pintar("#4a3426", 0, 47, L, 13);
  for (let x = 0; x < L; x += 8) {
    for (let y = 47; y < A; y += 4) {
      if (((x / 8) + (y - 47) / 4) % 2 === 0) pintar("#523a2a", x, y, 8, 4);
    }
  }
  for (let x = 3; x < L; x += 11) pintar("#6b5444", x, 50 + (x % 7), 2, 1);
  fundoURL[chave] = canvas.toDataURL();
  return fundoURL[chave];
}

/** Repinta o céu do palco quando o tema muda. */
export function atualizarFundoCena(): void {
  if (palco) palco.style.backgroundImage = `url(${desenharFundo()})`;
}

let palco: HTMLElement | null = null;
const vidaExibida = new Map<number, number>();

function lutadorDe(p: Personagem): HTMLElement | null {
  return palco?.querySelector<HTMLElement>(`.lutador[data-id="${p.id}"]`) ?? null;
}

export function montarCena(container: HTMLElement, ladoA: Personagem[], ladoB: Personagem[], tema = "coliseu"): void {
  pularCena();
  palco = container;
  container.dataset.tema = tema;
  container.style.backgroundImage = `url(${desenharFundo()})`;
  container.innerHTML = "";
  vidaExibida.clear();
  const posicionar = (lado: Personagem[], classe: string) => {
    lado.forEach((p, i) => {
      const el = document.createElement("div");
      el.className = `lutador ${classe}`;
      el.dataset.id = String(p.id);
      el.dataset.max = String(p.vidaMaxima);
      const passo = Math.min(9, 32 / Math.max(1, lado.length - 1)); // muitos lutadores: ficam mais juntos
      const x = 8 + i * passo; // % a partir da borda do lado
      el.style[classe === "lado-a" ? "left" : "right"] = `${x}%`;
      el.style.bottom = i % 2 === 0 ? "12px" : "36px";
      el.style.zIndex = i % 2 === 0 ? "2" : "1";
      el.innerHTML = `
        <span class="lutador-nome">${esc(p.nome)}</span>
        <div class="lutador-vida"><div></div></div>
        <div class="corpo">
          <img class="sprite" src="${spriteURL(aparenciaDe(p.id), p.classe, false)}" alt="${esc(p.nome)}">
          ${armaURL(p.classe) ? `<img class="arma" src="${armaURL(p.classe)}" alt="">` : ""}
        </div>`;
      container.appendChild(el);
    });
  };
  posicionar(ladoA, "lado-a");
  posicionar(ladoB, "lado-b");
  sincronizarCena([...ladoA, ...ladoB], []);
}

function mostrarVida(p: Personagem, vida: number): void {
  vidaExibida.set(p.id, vida);
  const barra = lutadorDe(p)?.querySelector<HTMLElement>(".lutador-vida div");
  if (barra) barra.style.width = `${(vida / p.vidaMaxima) * 100}%`;
}

// Usado no fim e ao pular: a cena passa a refletir o estado real do jogo
export function sincronizarCena(participantes: Personagem[], vencedores: Personagem[]): void {
  for (const p of participantes) {
    mostrarVida(p, p.vida);
    const el = lutadorDe(p);
    el?.classList.toggle("caido", !p.estaVivo());
    el?.classList.toggle("vencedor", vencedores.includes(p));
  }
}

class Sinal {
  cancelado = false;
  private aoCancelar: (() => void)[] = [];
  quandoCancelar(f: () => void): void { this.aoCancelar.push(f); }
  cancelar(): void {
    this.cancelado = true;
    this.aoCancelar.forEach(f => f());
    this.aoCancelar = [];
  }
}

let sinalAtual: Sinal | null = null;

function espera(ms: number, sinal: Sinal): Promise<void> {
  return new Promise(resolve => {
    if (sinal.cancelado) return resolve();
    const t = setTimeout(resolve, ms / velocidade);
    sinal.quandoCancelar(() => { clearTimeout(t); resolve(); });
  });
}

export function pularCena(): void {
  sinalAtual?.cancelar();
  sinalAtual = null;
  if (!palco) return;
  palco.querySelectorAll(".fx").forEach(el => el.remove());
  palco.querySelectorAll(".atacando, .sumido").forEach(el => el.classList.remove("atacando", "sumido"));
  palco.getAnimations({ subtree: true }).forEach(a => a.cancel());
  palco.getAnimations().forEach(a => a.cancel());
}

type Ponto = { x: number; y: number };

function centro(el: Element): Ponto {
  const r = el.getBoundingClientRect();
  const base = (palco as HTMLElement).getBoundingClientRect();
  return { x: Math.round(r.left - base.left + r.width / 2), y: Math.round(r.top - base.top + r.height / 2) };
}

function corpoDe(el: HTMLElement): HTMLElement {
  return el.querySelector(".corpo") as HTMLElement;
}

function armaDe(el: HTMLElement): HTMLElement | null {
  return el.querySelector(".arma");
}

function animar(el: Element | null, quadros: Keyframe[], ms: number, passos: number, manter = false): Animation | null {
  if (!el) return null;
  return comVelocidade(el.animate(quadros, { duration: ms, easing: `steps(${passos})`, fill: manter ? "forwards" : "none" }));
}

function efeito(classe: string, x: number, y: number): HTMLElement {
  const el = document.createElement("div");
  el.className = `fx ${classe}`;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  (palco as HTMLElement).appendChild(el);
  return el;
}

function efeitoAnimado(classe: string, p: Ponto, quadros: Keyframe[], ms: number, passos: number): HTMLElement {
  const el = efeito(classe, p.x, p.y);
  comVelocidade(el.animate(quadros, { duration: ms, easing: `steps(${passos})`, fill: "forwards" }))
    .finished.catch(() => {}).finally(() => el.remove());
  return el;
}

function faiscas(p: Ponto, cor: string, quantidade = 6, distancia = 28, tamanho = 4): void {
  for (let i = 0; i < quantidade; i++) {
    const ang = (i / quantidade) * Math.PI * 2;
    const dx = Math.round(Math.cos(ang) * distancia), dy = Math.round(Math.sin(ang) * distancia);
    const f = efeitoAnimado("faisca", p,
      [{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${dx}px,${dy}px)`, opacity: 0 }], 320, 5);
    f.style.background = cor;
    f.style.width = f.style.height = `${tamanho}px`;
    f.style.margin = `-${tamanho / 2}px 0 0 -${tamanho / 2}px`;
  }
}

function concentrar(p: Ponto, cor: string, distancia: number): void {
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const dx = Math.round(Math.cos(ang) * distancia), dy = Math.round(Math.sin(ang) * distancia);
    const f = efeitoAnimado("faisca", p, [{ transform: `translate(${dx}px,${dy}px)`, opacity: 0 }, { transform: "translate(0,0)", opacity: 1 }], 200, 4);
    f.style.background = cor;
  }
}

function corte(p: Ponto, angulo: number, cor = "#ffffff"): void {
  const c = efeitoAnimado("corte", p, [
    { transform: `rotate(${angulo}deg) scaleX(0)`, opacity: 1 },
    { transform: `rotate(${angulo}deg) scaleX(1)`, opacity: 1, offset: 0.5 },
    { transform: `rotate(${angulo}deg) scaleX(1)`, opacity: 0 },
  ], 200, 4);
  c.style.background = cor;
}

function tremerPalco(forca = 4): void {
  animar(palco, [
    { transform: "translate(0,0)" }, { transform: `translate(${forca}px,-${forca / 2}px)` },
    { transform: `translate(-${forca}px,${forca / 2}px)` }, { transform: "translate(0,0)" },
  ], 200, 4);
}

function clarao(cor: string): void {
  const f = efeitoAnimado("clarao", { x: 0, y: 0 }, [{ opacity: 0.45 }, { opacity: 0 }], 200, 3);
  f.style.background = cor;
}

function faixa(texto: string): void {
  // Fica logo abaixo do HUD (placar e barras de vida), que cobre o topo do palco
  const hud = (palco as HTMLElement).closest(".tela-luta")?.querySelector<HTMLElement>(".hud");
  const topo = hud ? hud.getBoundingClientRect().bottom - (palco as HTMLElement).getBoundingClientRect().top : 0;
  const p = { x: Math.round((palco as HTMLElement).clientWidth / 2), y: Math.max(8, Math.round(topo) + 6) };
  const b = efeitoAnimado("faixa", p, [
    { transform: "translate(-50%,-12px)", opacity: 0 },
    { transform: "translate(-50%,0)", opacity: 1, offset: 0.15 },
    { transform: "translate(-50%,0)", opacity: 1, offset: 0.8 },
    { transform: "translate(-50%,0)", opacity: 0 },
  ], 1100, 8);
  b.textContent = texto;
}

function numero(alvo: HTMLElement, texto: string, classe: string): void {
  const n = document.createElement("span");
  n.className = `fx numero ${classe}`;
  n.textContent = texto;
  alvo.appendChild(n);
  comVelocidade(n.animate([
    { transform: "translate(-50%, 0)", opacity: 1 },
    { transform: "translate(-50%, -16px)", opacity: 1, offset: 0.6 },
    { transform: "translate(-50%, -28px)", opacity: 0 },
  ], { duration: 800, easing: "steps(6)" })).finished.catch(() => {}).finally(() => n.remove());
}

async function viajar(classe: string, de: Ponto, para: Ponto, ms: number, sinal: Sinal, rastro = ""): Promise<void> {
  const ang = Math.round(Math.atan2(para.y - de.y, para.x - de.x) * 180 / Math.PI);
  const p = efeito(classe, de.x, de.y);
  comVelocidade(p.animate([
    { transform: `translate(0,0) rotate(${ang}deg)` },
    { transform: `translate(${para.x - de.x}px,${para.y - de.y}px) rotate(${ang}deg)` },
  ], { duration: ms, easing: `steps(${Math.max(4, Math.round(ms / 40))})`, fill: "forwards" }));
  if (rastro) {
    const passos = Math.round(ms / 50);
    for (let i = 1; i < passos && !sinal.cancelado; i++) {
      await espera(50, sinal);
      const t = i / passos;
      const ponto = { x: Math.round(de.x + (para.x - de.x) * t), y: Math.round(de.y + (para.y - de.y) * t) };
      const r = efeitoAnimado("faisca", ponto, [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(6px)" }], 260, 3);
      r.style.background = rastro;
    }
    await espera(ms - (passos - 1) * 50, sinal);
  } else {
    await espera(ms, sinal);
  }
  p.remove();
}

// Devolve a função que leva o lutador de volta
async function avancar(el: HTMLElement, alvo: HTMLElement, ms: number, sinal: Sinal, atras = false, pulo = 8): Promise<() => Promise<void>> {
  const a = centro(el), b = centro(alvo);
  const lado = Math.sign(b.x - a.x) || 1;
  const destino = { x: b.x - a.x + (atras ? lado * 44 : -lado * 44), y: b.y - a.y };
  el.classList.add("atacando");
  animar(el, [
    { transform: "translate(0,0)" },
    { transform: `translate(${Math.round(destino.x / 2)}px,${destino.y / 2 - pulo}px)` },
    { transform: `translate(${destino.x}px,${destino.y}px)` },
  ], ms, 6, true);
  await espera(ms, sinal);
  return async () => {
    el.getAnimations().forEach(x => x.cancel());
    animar(el, [{ transform: `translate(${destino.x}px,${destino.y}px)` }, { transform: "translate(0,0)" }], 220, 5);
    await espera(220, sinal);
    el.classList.remove("atacando");
  };
}

function aplicar(e: Evento): void {
  if (e.tipo === "acao" || e.tipo === "defesa") return;
  const el = lutadorDe(e.alvo);
  if (!el) return;
  if (e.tipo === "efeito") {
    tocarSom("efeito");
    numero(el, `${e.icone} ${e.nome}`, "efeito");
    return;
  }
  const atual = vidaExibida.get(e.alvo.id) ?? e.alvo.vida;
  if (e.tipo === "cura") {
    if (e.valor === 0) return;
    mostrarVida(e.alvo, Math.min(e.alvo.vidaMaxima, atual + e.valor));
    tocarSom("cura");
    numero(el, `+${e.valor}`, "cura");
    return;
  }
  if (e.direto) {
    // veneno ou queimadura: tira vida sem golpe
    if (e.valor === 0) return;
    mostrarVida(e.alvo, Math.max(0, atual - e.valor));
    numero(el, `-${e.valor}`, "veneno");
    if (!e.vivo) { el.classList.add("caido"); tocarSom("queda"); }
    return;
  }
  if (e.valor === 0) {
    numero(el, "ESQUIVA", "esquiva");
    tocarSom("esquiva");
    animar(el, [{ transform: "translateX(0)" }, { transform: "translateX(-14px)" }, { transform: "translateX(0)" }], 220, 3);
    return;
  }
  mostrarVida(e.alvo, Math.max(0, atual - e.valor));
  numero(el, `-${e.valor}`, "dano");
  tocarSom("golpe");
  faiscas(centro(el), "#ffe08a");
  animar(corpoDe(el), [{ filter: "brightness(3)" }, { filter: "brightness(3)", offset: 0.4 }, { filter: "none" }], 160, 2);
  animar(el, [
    { transform: "translateX(0)" }, { transform: "translateX(-4px)" },
    { transform: "translateX(4px)" }, { transform: "translateX(0)" },
  ], 180, 4);
  if (!e.vivo) { el.classList.add("caido"); tocarSom("queda"); }
}

type Acao = Extract<Evento, { tipo: "acao" }>;
type Grupo = { acao: Acao | null; efeitos: Evento[] };

function agrupar(eventos: Evento[]): Grupo[] {
  const grupos: Grupo[] = [];
  for (const e of eventos) {
    if (e.tipo === "acao") grupos.push({ acao: e, efeitos: [] });
    else if (e.tipo === "defesa") grupos.push({ acao: null, efeitos: [e] });
    else if (grupos.length && grupos[grupos.length - 1].acao) grupos[grupos.length - 1].efeitos.push(e);
    else grupos.push({ acao: null, efeitos: [e] });
  }
  return grupos;
}

const danos = (efeitos: Evento[]) => efeitos.filter(e => e.tipo === "dano");
const curas = (efeitos: Evento[]) => efeitos.filter(e => e.tipo === "cura");

type Golpe = (a: HTMLElement, b: HTMLElement, efeitos: Evento[], s: Sinal) => Promise<void>;

const corpoACorpo: Golpe = async (a, b, efeitos, s) => {
  const voltar = await avancar(a, b, 220, s);
  for (const e of efeitos) {
    if (s.cancelado) return;
    animar(armaDe(a), [{ transform: "rotate(0)" }, { transform: "rotate(-60deg)" }, { transform: "rotate(100deg)" }, { transform: "rotate(0)" }], 220, 4);
    await espera(90, s);
    corte(centro(b), -35);
    aplicar(e);
    await espera(140, s);
  }
  await voltar();
};

const golpePesado: Golpe = async (a, b, efeitos, s) => {
  faixa("Golpe pesado!");
  animar(armaDe(a), [{ transform: "rotate(0)" }, { transform: "rotate(-120deg)" }], 200, 3, true);
  const voltar = await avancar(a, b, 320, s, false, 48);
  armaDe(a)?.getAnimations().forEach(x => x.cancel());
  animar(armaDe(a), [{ transform: "rotate(-120deg)" }, { transform: "rotate(130deg)" }, { transform: "rotate(0)" }], 260, 4);
  await espera(80, s);
  const c = centro(b);
  corte(c, 70, "#ffe08a");
  corte(c, 90);
  tremerPalco(6);
  const chao = { x: c.x, y: c.y + 30 };
  for (let i = 1; i <= 4; i++) {
    for (const lado of [-1, 1]) {
      const p = efeitoAnimado("faisca", chao, [{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${lado * i * 14}px,-${8 - i}px)`, opacity: 0 }], 360, 4);
      p.style.background = "#8a6a4a";
      p.style.width = p.style.height = "6px";
    }
  }
  efeitos.forEach(aplicar);
  await espera(260, s);
  await voltar();
};

const sombra: Golpe = async (a, b, efeitos, s) => {
  faixa("Sombra!");
  const origem = centro(a);
  const vulto = efeitoAnimado("vulto", { x: origem.x - 36, y: origem.y - 50 }, [{ opacity: 0.5 }, { opacity: 0 }], 400, 4);
  vulto.innerHTML = corpoDe(a).innerHTML;
  if (a.classList.contains("lado-b")) vulto.style.transform = "scaleX(-1)";
  a.classList.add("sumido");
  const voltar = await avancar(a, b, 120, s, true, 0);
  a.classList.remove("sumido");
  const c = centro(b);
  const angulos = [-40, 40];
  for (let i = 0; i < efeitos.length; i++) {
    if (s.cancelado) return;
    animar(armaDe(a), [{ transform: "rotate(0)" }, { transform: "rotate(-80deg)" }, { transform: "rotate(0)" }], 140, 3);
    corte(c, angulos[i % 2], "#b8a8ff");
    aplicar(efeitos[i]);
    await espera(160, s);
  }
  a.classList.add("sumido");
  await voltar();
  a.classList.remove("sumido");
};

const mordida: Golpe = async (a, b, efeitos, s) => {
  faixa("Mordida!");
  const voltar = await avancar(a, b, 200, s, false, 4);
  const c = centro(b);
  efeitoAnimado("presa cima", { x: c.x, y: c.y - 6 }, [{ transform: "translate(-50%,-10px)" }, { transform: "translate(-50%,0)" }, { opacity: 0, transform: "translate(-50%,0)" }], 260, 3);
  efeitoAnimado("presa baixo", { x: c.x, y: c.y + 6 }, [{ transform: "translate(-50%,10px)" }, { transform: "translate(-50%,0)" }, { opacity: 0, transform: "translate(-50%,0)" }], 260, 3);
  await espera(120, s);
  danos(efeitos).forEach(aplicar);
  await voltar();
  const curou = curas(efeitos);
  if (curou.some(e => e.tipo === "cura" && e.valor > 0)) {
    const destino = centro(a);
    for (let i = 0; i < 3; i++) {
      viajar("gota", { x: c.x + (i - 1) * 8, y: c.y }, destino, 360, s);
      await espera(60, s);
    }
    await espera(300, s);
    faiscas(destino, "#d22222", 4, 14);
  }
  curou.forEach(aplicar);
};

const ataqueVampiro: Golpe = async (a, b, efeitos, s) => {
  const voltar = await avancar(a, b, 200, s);
  corte(centro(b), -35, "#d22222");
  danos(efeitos).forEach(aplicar);
  await voltar();
  const curou = curas(efeitos);
  if (curou.some(e => e.tipo === "cura" && e.valor > 0)) {
    await viajar("gota", centro(b), centro(a), 300, s);
  }
  curou.forEach(aplicar);
};

const flecha: Golpe = async (a, b, efeitos, s) => {
  const ds = danos(efeitos);
  if (ds.length > 1) faixa("Crítico!");
  for (const e of ds) {
    if (s.cancelado) return;
    animar(armaDe(a), [{ transform: "translateX(0) scaleX(1)" }, { transform: "translateX(-3px) scaleX(0.8)" }, { transform: "translateX(0) scaleX(1)" }], 260, 3);
    await espera(160, s);
    await viajar("flecha", centro(a), centro(b), 240, s);
    aplicar(e);
    await espera(80, s);
  }
};

const chuvaDeFlechas: Golpe = async (a, b, efeitos, s) => {
  faixa("Chuva de flechas!");
  animar(armaDe(a), [{ transform: "rotate(0)" }, { transform: "rotate(-60deg)" }, { transform: "rotate(-60deg)" }, { transform: "rotate(0)" }], 700, 4);
  const de = centro(a);
  await viajar("flecha", de, { x: de.x, y: -10 }, 200, s);
  const c = centro(b);
  for (let i = 0; i < 5; i++) {
    viajar("flecha", { x: c.x + (i - 2) * 10, y: -10 }, { x: c.x + (i - 2) * 10, y: c.y + 8 }, 220, s);
    await espera(60, s);
  }
  await espera(160, s);
  efeitos.forEach(aplicar);
};

const bolaDeFogo: Golpe = async (a, b, efeitos, s) => {
  faixa("Bola de fogo!");
  animar(armaDe(a), [{ transform: "rotate(0) translateY(0)" }, { transform: "rotate(-25deg) translateY(-6px)" }], 160, 2, true);
  const origem = centro(a);
  for (let i = 0; i < 3 && !s.cancelado; i++) {
    concentrar(origem, i % 2 ? "#ffd23f" : "#ff7a2a", 32 - i * 8);
    await espera(120, s);
  }
  armaDe(a)?.getAnimations().forEach(x => x.cancel());
  await viajar("fogo", { x: origem.x + 20, y: origem.y - 20 }, centro(b), 360, s, "#ff7a2a");
  const c = centro(b);
  clarao("#ff7a2a");
  tremerPalco(5);
  faiscas(c, "#ffd23f", 12, 36, 6);
  faiscas(c, "#b8312f", 8, 22, 4);
  efeitos.forEach(aplicar);
  await espera(200, s);
};

const ataqueMagico: Golpe = async (a, b, efeitos, s) => {
  animar(armaDe(a), [{ transform: "rotate(0)" }, { transform: "rotate(30deg)" }, { transform: "rotate(0)" }], 300, 3);
  await espera(100, s);
  await viajar("orbe", centro(a), centro(b), 260, s);
  efeitos.forEach(aplicar);
};

const cura: Golpe = async (a, b, efeitos, s) => {
  faixa("Cura!");
  animar(armaDe(a), [{ transform: "rotate(0) translateY(0)" }, { transform: "rotate(-20deg) translateY(-6px)" }, { transform: "rotate(-20deg) translateY(-6px)" }, { transform: "rotate(0)" }], 600, 4);
  animar(a, [{ transform: "translateY(0)" }, { transform: "translateY(-10px)" }, { transform: "translateY(0)" }], 300, 4);
  faiscas(centro(a), "#5dff7a", 6, 18);
  await espera(220, s);
  const c = centro(b);
  faiscas(c, "#5dff7a", 10, 30, 4);
  for (let i = 0; i < 4; i++) {
    efeitoAnimado("cruz", { x: c.x + (i - 1.5) * 14, y: c.y + 10 }, [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(-36px)", opacity: 0 }], 600 + i * 60, 6);
  }
  await espera(150, s);
  efeitos.forEach(aplicar);
  await espera(200, s);
};

const escudoDivino: Golpe = async (a, b, efeitos, s) => {
  faixa("Escudo divino!");
  faiscas(centro(a), "#ffe08a", 8, 20);
  await espera(220, s);
  faiscas(centro(b), "#ffe08a", 10, 30, 5);
  efeitos.forEach(aplicar);
  await espera(300, s);
};

const maldicao: Golpe = async (a, b, efeitos, s) => {
  faixa("Maldição!");
  await viajar("orbe", centro(a), centro(b), 380, s, "#a05ae0");
  faiscas(centro(b), "#a05ae0", 10, 30, 5);
  efeitos.forEach(aplicar);
  await espera(200, s);
};

const golpeSupremo: Golpe = async (a, b, efeitos, s) => {
  faixa("GOLPE SUPREMO!");
  tocarSom("ultimate");
  const origem = centro(a);
  for (let i = 0; i < 3 && !s.cancelado; i++) {
    concentrar(origem, i % 2 ? "#ffffff" : "#f0b847", 40 - i * 10);
    await espera(140, s);
  }
  const voltar = await avancar(a, b, 260, s, false, 40);
  const c = centro(b);
  clarao("#ffffff");
  tremerPalco(9);
  corte(c, 45, "#f0b847");
  corte(c, -45, "#f0b847");
  faiscas(c, "#f0b847", 16, 48, 6);
  efeitos.forEach(aplicar);
  await espera(300, s);
  await voltar();
};

const terremoto: Golpe = async (a, b, efeitos, s) => {
  faixa("Terremoto!");
  animar(a, [{ transform: "translateY(0)" }, { transform: "translateY(-24px)" }, { transform: "translateY(0)" }], 320, 4);
  await espera(320, s);
  tremerPalco(10);
  faiscas(centro(b), "#8a6a4a", 12, 40, 6);
  efeitos.forEach(aplicar);
  await espera(300, s);
};

function golpeDe(classe: string, especial: boolean): Golpe {
  switch (classe) {
    case "Chefe": return especial ? terremoto : golpePesado;
    case "Guerreiro": return especial ? golpePesado : corpoACorpo;
    case "Ninja": return especial ? sombra : corpoACorpo;
    case "Vampiro": return especial ? mordida : ataqueVampiro;
    case "Arqueiro": return especial ? chuvaDeFlechas : flecha;
    case "Mago": return especial ? bolaDeFogo : ataqueMagico;
    case "Curandeiro": return especial ? cura : ataqueMagico;
    case "Paladino": return especial ? escudoDivino : corpoACorpo;
    case "Necromante": return especial ? maldicao : ataqueMagico;
    case "Bardo": return especial ? cura : ataqueMagico;
    case "Berserker": return especial ? golpePesado : corpoACorpo;
    case "Ilusionista": return especial ? maldicao : ataqueMagico;
    default: return corpoACorpo;
  }
}

async function tocarGrupo(g: Grupo, sinal: Sinal): Promise<void> {
  if (!g.acao) {
    // efeitos fora de uma ação (ex.: cura da sobrevivência entre inimigos)
    for (const e of g.efeitos) {
      if (e.tipo === "defesa") {
        const quem = lutadorDe(e.autor);
        if (quem) numero(quem, "DEFESA", "esquiva");
        continue;
      }
      const el = e.tipo !== "acao" ? lutadorDe(e.alvo) : null;
      if (el && e.tipo === "cura") faiscas(centro(el), "#5dff7a", 8, 24);
      aplicar(e);
    }
    await espera(400, sinal);
    return;
  }
  const { autor, alvo, especial, ultimate } = g.acao;
  const elAutor = lutadorDe(autor), elAlvo = lutadorDe(alvo);
  if (!elAutor || !elAlvo) {
    g.efeitos.forEach(aplicar);
    return;
  }
  const golpe = ultimate ? golpeSupremo : golpeDe(autor.classe, especial);
  await golpe(elAutor, elAlvo, g.efeitos, sinal);
  await espera(180, sinal);
}

// Replay: volta as barras e os lutadores ao estado do começo da luta
export function prepararReplay(vidas: Map<number, number>): void {
  pularCena();
  if (!palco) return;
  for (const [id, vida] of vidas) {
    const el = palco.querySelector<HTMLElement>(`.lutador[data-id="${id}"]`);
    el?.classList.remove("caido", "vencedor");
    vidaExibida.set(id, vida);
    const barra = el?.querySelector<HTMLElement>(".lutador-vida div");
    const max = Number(el?.dataset.max ?? vida) || 1;
    if (barra) barra.style.width = `${(vida / max) * 100}%`;
  }
}

export function anunciar(texto: string): void {
  if (palco) faixa(texto);
}

// aoTerminar é chamado também quando a cena é pulada
export async function tocarCena(eventos: Evento[], aoTerminar: () => void): Promise<void> {
  pularCena();
  const sinal = new Sinal();
  sinalAtual = sinal;
  for (const g of agrupar(eventos)) {
    if (sinal.cancelado) break;
    await tocarGrupo(g, sinal);
  }
  if (sinalAtual === sinal) sinalAtual = null;
  aoTerminar();
}
