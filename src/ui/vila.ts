// A Vila: segunda página do jogo (#vila), com Loja, Forja, Conquistas, Bestiário,
// Grimório e Campo de treino em abas de menu de RPG. Só cuida de navegação e visual;
// o conteúdo de cada aba continua sendo desenhado pelo app.ts nos mesmos IDs.
import { spriteURL, Aparencia } from "./sprites.js";
import { tocarSom } from "./som.js";

// ---------- Pixel art em SVG ----------

const PALETA: Record<string, string> = {
  k: "#14111f", w: "#f4efff", g: "#e0a526", G: "#f6d36b", b: "#6b3e1f", B: "#a0673a",
  s: "#8a8a99", S: "#cfd0dc", r: "#b8312f", R: "#e2604a", p: "#6a3fa0", P: "#a07ae0",
  n: "#2f8f4a", N: "#7fbf6a", o: "#e8742a", y: "#ffd23f",
};

// Junta pixels vizinhos da mesma cor numa linha em um só <rect>
function pixels(mapa: string[], dx = 0, dy = 0, paleta = PALETA): string {
  let saida = "";
  mapa.forEach((linha, y) => {
    let x = 0;
    while (x < linha.length) {
      const c = linha[x];
      let fim = x + 1;
      while (fim < linha.length && linha[fim] === c) fim++;
      if (c !== "." && paleta[c]) saida += `<rect x="${x + dx}" y="${y + dy}" width="${fim - x}" height="1" fill="${paleta[c]}"/>`;
      x = fim;
    }
  });
  return saida;
}

function svg(mapa: string[], classe = "pixel"): string {
  const l = mapa[0].length, a = mapa.length;
  return `<svg class="${classe}" viewBox="0 0 ${l} ${a}" width="${l}" height="${a}" shape-rendering="crispEdges" aria-hidden="true" focusable="false">${pixels(mapa)}</svg>`;
}

const ICONES: Record<string, string[]> = {
  loja: ["....kkkk....", "...kbBBbk...", "....kggk....", "...kGGGgk...", "..kGgggggk..", ".kGggggggGk.",
    ".kgggkkgggk.", ".kggkGGkggk.", ".kgggkkgggk.", ".kggggggggk.", "..kggggggk..", "...kkkkkk..."],
  forja: ["..kkkkk.....", "..kSSSSk....", "..kssssk..y.", "..kkkbkk.y.y", "....kbk...y.", "....kbk.....",
    "kkkkkkkkkkk.", "kSSSSSSSSSSk", ".kssssssssk.", "...kssssk...", "..kssssssk..", "..kkkkkkkk.."],
  conquistas: ["..kkkkkkkk..", "kkkGGggggkkk", "k.kGGggggk.k", "k.kGgggggk.k", ".kkGgggggkk.", "...kGgggk...",
    "....kggk....", ".....kk.....", "....kggk....", "...kkkkkk...", "..kbBBBBbk..", "..kkkkkkkk.."],
  bestiario: ["............", "...kkkkkk...", "..kwwwwwwk..", ".kwwwwwwwwk.", ".kwwwwwwwwk.", ".kwkkwwkkwk.",
    ".kwkkwwkkwk.", ".kwwwkkwwwk.", "..kwwwwwwk..", "...kwkkwk...", "...kkkkkk...", "............"],
  grimorio: ["............", ".kkkkkkkkk..", ".kpppppppkk.", ".kppGGGppkwk", ".kpGpppGpkwk", ".kppGpGppkwk",
    ".kpppGpppkwk", ".kppGpGppkwk", ".kpGpppGpkwk", ".kppGGGppkwk", ".kpppppppkk.", ".kkkkkkkkk.."],
  treino: ["...kkkkkk...", "..krrrrrrk..", ".krwwwwwwrk.", "krwrrrrrrwrk", "krwrwwwwrwrk", "krwrwrrwrwrk",
    "krwrwrrwrwrk", "krwrwwwwrwrk", "krwrrrrrrwrk", ".krwwwwwwrk.", "..krrrrrrk..", "...kkkkkk..."],
  arena: ["kk........kk", "kSk......kSk", ".kSk....kSk.", "..kSk..kSk..", "...kSkkSk...", "....kSSk....",
    "....kSSk....", "...kSkkSk...", ".kkbk..kbkk.", ".kbk....kbk.", "kGk......kGk", "kk........kk"],
  vila: [".....kk.....", "....krrk....", "...krrrrk...", "..krrrrrrk..", ".krrrrrrrrk.", "kkkkkkkkkkkk",
    ".kBBBBBBBBk.", ".kBBBBBBBBk.", ".kBkkBBkkBk.", ".kBkGBBkbBk.", ".kBkkBBkbBk.", "kkkkkkkkkkkk"],
  taverna: ["............", "..kkkkkk....", ".kwwwwwwk...", ".kGGGGGGkkk.", ".kgGGGGgk.k.", ".kgGGGGgk.k.",
    ".kgGgGGgk.k.", ".kgGgGGgkkk.", ".kgGgGGgk...", ".kggGggggk..", "..kkkkkkk...", "............"],
  jornada: ["....kk......", "...kGGk.....", "...kGgk.....", "....kk......", "...kbk..kk..", "..kbk..kGk..",
    ".kbk..kgk...", "kbk..kGk....", ".k..kgk..kk.", "...kGk..kGGk", "..kgk...kGgk", "..kk.....kk."],
  cadeado: ["............", "....kkkk....", "...kSSSSk...", "...kSkkSk...", "...kSkkSk...", "..kkkkkkkk..",
    "..kGGGGGGk..", "..kGgkkgGk..", "..kGgkkgGk..", "..kggggggk..", "..kkkkkkkk..", "............"],
};

export function icone(nome: keyof typeof ICONES | string, classe = "pixel"): string {
  return ICONES[nome] ? svg(ICONES[nome], classe) : "";
}

const CURSOR = ["k.....", "kwk...", "kwwk..", "kwwwk.", "kwwk..", "kwk...", "k....."];
const GEMA = ["..kkkkk..", ".kwGGGgk.", "kwGGGgggk", ".kGGgggk.", "..kGggk..", "...kgk...", "....k...."];

// Divisor ornamental: corrente de pixels com uma gema no centro
export function divisor(): string {
  return `<div class="divisor" aria-hidden="true"><span class="divisor-linha"></span>${svg(GEMA, "divisor-gema")}<span class="divisor-linha"></span></div>`;
}

// ---------- As abas da vila ----------

type Aba = { id: string; nome: string; lugar: string; npc: string; aparencia: Aparencia; classe: string; fala: string };

const ABAS: Aba[] = [
  { id: "loja", nome: "Loja", lugar: "Empório do Tobias", npc: "Tobias, o mercador", classe: "Bardo",
    aparencia: { pele: "media", cabelo: "careca", corCabelo: "preto", roupa: "tunica", corRoupa: "dourado" },
    fala: "Bem-vindo, aventureiro! Os comuns eu dou de graça. Raros e épicos, só com moeda suada." },
  { id: "taverna", nome: "Taverna", lugar: "Taverna do Javali Torto", npc: "Dona Marta", classe: "Bardo",
    aparencia: { pele: "media", cabelo: "coque", corCabelo: "castanho", roupa: "tunica", corRoupa: "vermelho" },
    fala: "Senta, que a sopa é boa e os mercenários também. Os melhores só aparecem pra quem já foi longe." },
  { id: "forja", nome: "Forja", lugar: "Bigorna da Brasa", npc: "Brasa, a ferreira", classe: "Guerreiro",
    aparencia: { pele: "escura", cabelo: "coque", corCabelo: "ruivo", roupa: "armadura", corRoupa: "cinza" },
    fala: "Três raros viram um épico. Dois épicos? Aí sai lenda. O que entra no fogo não volta." },
  { id: "conquistas", nome: "Conquistas", lugar: "Salão dos Estandartes", npc: "O arauto", classe: "Paladino",
    aparencia: { pele: "clara", cabelo: "curto", corCabelo: "loiro", roupa: "armadura", corRoupa: "dourado" },
    fala: "Cada feito seu vira estandarte nestas paredes. Os que faltam esperam por você." },
  { id: "bestiario", nome: "Bestiário", lugar: "Cabana da Vesna", npc: "Vesna, a caçadora", classe: "Arqueiro",
    aparencia: { pele: "clara", cabelo: "longo", corCabelo: "castanho", roupa: "capuz", corRoupa: "verde" },
    fala: "Anoto toda criatura que vocês enfrentam. O que ainda não viram, nem eu sei." },
  { id: "grimorio", nome: "Grimório", lugar: "Torre do Mestre Orvalho", npc: "Mestre Orvalho", classe: "Mago",
    aparencia: { pele: "palida", cabelo: "longo", corCabelo: "branco", roupa: "manto", corRoupa: "roxo" },
    fala: "Golpes que se encadeiam, classes que se vencem. Está tudo escrito; basta ler." },
  { id: "treino", nome: "Campo de treino", lugar: "Pátio do Sargento", npc: "Sargento Pedra", classe: "Berserker",
    aparencia: { pele: "media", cabelo: "moicano", corCabelo: "preto", roupa: "tunica", corRoupa: "vermelho" },
    fala: "Cem duelos por par, sem item nem nível. Aqui se descobre quem está forte demais." },
];

// ---------- Panorama da vila (cada prédio abre a sua aba) ----------

type Predio = { aba: string; x: number; w: number; h: number; parede: string; teto: string; extra?: string };
const PREDIOS: Predio[] = [
  { aba: "loja", x: 6, w: 34, h: 26, parede: "#c9a36b", teto: "#b8312f" },
  { aba: "forja", x: 48, w: 34, h: 24, parede: "#6f6878", teto: "#3a3452",
    extra: `<rect x="72" y="34" width="5" height="12" fill="#3a3452"/><g class="fumaca"><rect x="73" y="30" width="3" height="3"/><rect x="74" y="26" width="2" height="2"/><rect x="72" y="23" width="2" height="2"/></g>` },
  { aba: "conquistas", x: 92, w: 46, h: 30, parede: "#e8dcc0", teto: "#2f5fb8",
    extra: `<rect x="114" y="16" width="1" height="12" fill="#14111f"/><rect class="bandeira" x="115" y="16" width="8" height="5" fill="#e0a526"/>` },
  { aba: "taverna", x: 146, w: 38, h: 26, parede: "#9a6a3a", teto: "#6b3e1f" },
  { aba: "bestiario", x: 194, w: 30, h: 22, parede: "#8a5a32", teto: "#2f8f4a" },
  { aba: "grimorio", x: 232, w: 24, h: 36, parede: "#9d93b4", teto: "#6a3fa0" },
];

function panorama(): string {
  const CHAO = 70;
  let corpo = "";
  for (const p of PREDIOS) {
    const topo = CHAO - p.h;
    const meio = p.x + p.w / 2;
    const porta = `<rect x="${meio - 4}" y="${CHAO - 10}" width="8" height="10" fill="#3b2412"/><rect x="${meio + 2}" y="${CHAO - 5}" width="1" height="1" fill="#e0a526"/>`;
    const janelas = `<rect class="janela" x="${p.x + 5}" y="${CHAO - 14}" width="6" height="5"/><rect class="janela" x="${p.x + p.w - 11}" y="${CHAO - 14}" width="6" height="5"/>`;
    const teto = `<polygon points="${p.x - 4},${topo} ${meio},${topo - 14} ${p.x + p.w + 4},${topo}" fill="${p.teto}"/><rect x="${p.x - 4}" y="${topo}" width="${p.w + 8}" height="2" fill="#14111f" opacity=".35"/>`;
    const placa = `<g transform="translate(${meio - 6} ${topo + 3})"><rect x="-1" y="-1" width="14" height="14" fill="#14111f"/><rect width="12" height="12" fill="#f4efff" opacity=".9"/>${pixels(ICONES[p.aba])}</g>`;
    corpo += `<g class="predio" data-aba="${p.aba}">${p.extra ?? ""}<rect x="${p.x}" y="${topo}" width="${p.w}" height="${p.h}" fill="${p.parede}"/>${teto}${janelas}${porta}${placa}</g>`;
  }
  // Campo de treino: cerca e alvo, sem prédio
  corpo += `<g class="predio" data-aba="treino"><rect x="264" y="58" width="50" height="2" fill="#6b3e1f"/><rect x="264" y="64" width="50" height="2" fill="#6b3e1f"/>` +
    [264, 276, 288, 300, 312].map(x => `<rect x="${x}" y="55" width="2" height="15" fill="#4a2a14"/>`).join("") +
    `<rect x="284" y="46" width="2" height="24" fill="#4a2a14"/><g transform="translate(279 36)">${pixels(ICONES.treino)}</g></g>`;
  const estrelas = [[20, 8], [52, 14], [96, 6], [150, 4], [196, 12], [240, 5], [292, 10], [310, 22], [70, 22]]
    .map(([x, y], i) => `<rect class="estrela" style="--i:${i}" x="${x}" y="${y}" width="1" height="1"/>`).join("");
  return `<svg class="panorama" viewBox="0 -24 320 104" shape-rendering="crispEdges" role="presentation" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMax slice">
    <rect class="ceu" y="-24" width="320" height="104"/>${estrelas}
    <rect class="astro" x="272" y="8" width="10" height="10"/>
    <polygon class="morro" points="0,60 40,44 90,56 150,40 210,54 260,42 320,56 320,80 0,80"/>
    ${corpo}
    <rect class="chao" y="70" width="320" height="10"/>
    <g class="tocha"><rect x="86" y="58" width="2" height="12" fill="#4a2a14"/><rect class="chama" x="85" y="54" width="4" height="4"/></g>
    <g class="tocha"><rect x="188" y="58" width="2" height="12" fill="#4a2a14"/><rect class="chama" x="187" y="54" width="4" height="4"/></g>
  </svg>`;
}

// ---------- Montagem e navegação ----------

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const reduzido = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let abaAtual = "loja";
let digitando = 0;

function falar(aba: Aba): void {
  const alvo = $(`fala-${aba.id}`);
  clearInterval(digitando);
  if (reduzido()) { alvo.textContent = aba.fala; return; }
  // Caixa de diálogo de RPG: o texto aparece letra a letra
  alvo.textContent = "";
  alvo.dataset.completo = aba.fala;
  let i = 0;
  digitando = window.setInterval(() => {
    i += 2;
    alvo.textContent = aba.fala.slice(0, i);
    if (i % 6 === 0 && aba.fala[i - 1] !== " ") tocarSom("fala");
    if (i >= aba.fala.length) clearInterval(digitando);
  }, 18);
}

function abrirAba(id: string, focar = false, som: "aba" | "cursor" | null = null): void {
  const aba = ABAS.find(a => a.id === id) ?? ABAS[0];
  if (som && aba.id !== abaAtual) tocarSom(som);
  abaAtual = aba.id;
  for (const a of ABAS) {
    const ativa = a.id === aba.id;
    const botao = $(`aba-${a.id}`);
    botao.setAttribute("aria-selected", String(ativa));
    botao.tabIndex = ativa ? 0 : -1;
    $(`painel-${a.id}`).hidden = !ativa;
  }
  document.querySelectorAll<SVGGElement>(".panorama .predio").forEach(g => g.classList.toggle("ativo", g.dataset.aba === aba.id));
  if (focar) $(`aba-${aba.id}`).focus();
  falar(aba);
  if (location.hash !== `#vila/${aba.id}`) history.replaceState(null, "", `#vila/${aba.id}`);
}

function montar(): void {
  $("vila-panorama").innerHTML = panorama();
  $("vila-abas").innerHTML = ABAS.map(a => `<button type="button" role="tab" id="aba-${a.id}" aria-controls="painel-${a.id}" aria-selected="false" tabindex="-1" class="aba">
      ${svg(CURSOR, "cursor")}${icone(a.id, "pixel aba-icone")}<span class="aba-nome">${a.nome}</span>${a.id === "conquistas" ? `<span class="aba-contagem" id="aba-contagem-conquistas"></span>` : ""}</button>`).join("");
  for (const a of ABAS) {
    const painel = $(`painel-${a.id}`);
    painel.insertAdjacentHTML("afterbegin", `<header class="balcao">
        <img class="npc" src="${spriteURL(a.aparencia, a.classe)}" alt="" width="64" height="72">
        <div class="dialogo"><p class="dialogo-nome">${a.npc}</p><p class="dialogo-fala" id="fala-${a.id}">${a.fala}</p></div>
      </header>
      <h2 class="lugar">${icone(a.id, "pixel lugar-icone")}${a.lugar}</h2>${divisor()}`);
  }
  document.querySelectorAll<HTMLElement>("[data-divisor]").forEach(el => { el.outerHTML = divisor(); });
  for (const [nome, el] of [["jornada", $("nav-jornada")], ["arena", $("nav-arena")], ["vila", $("nav-vila")]] as const) el.insertAdjacentHTML("afterbegin", icone(nome, "pixel nav-icone"));

  const lista = $("vila-abas");
  lista.addEventListener("click", e => {
    const b = (e.target as Element).closest<HTMLElement>("[role=tab]");
    if (b) abrirAba(b.id.replace("aba-", ""), false, "aba");
  });
  // Bip de cursor ao passar o mouse pelos itens do menu, como num menu de RPG
  let ultimoHover: Element | null = null;
  lista.addEventListener("pointerover", e => {
    const b = (e.target as Element).closest("[role=tab]");
    if (b && b !== ultimoHover && b.getAttribute("aria-selected") !== "true") tocarSom("cursor");
    ultimoHover = b;
  });
  lista.addEventListener("keydown", e => {
    const i = ABAS.findIndex(a => a.id === abaAtual);
    const n = ABAS.length;
    const prox = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: n - 1 }[e.key];
    if (prox === undefined) return;
    e.preventDefault();
    abrirAba(ABAS[(prox + n) % n].id, true, "cursor");
  });
  $("vila-panorama").addEventListener("click", e => {
    const g = (e.target as Element).closest<SVGGElement>(".predio");
    if (g?.dataset.aba) abrirAba(g.dataset.aba, false, "aba");
  });
  // Pular a digitação: clicar na fala mostra tudo
  document.querySelectorAll<HTMLElement>(".dialogo").forEach(d => d.addEventListener("click", () => {
    const fala = d.querySelector<HTMLElement>(".dialogo-fala")!;
    clearInterval(digitando);
    if (fala.dataset.completo) fala.textContent = fala.dataset.completo;
  }));
  // A contagem de conquistas que o app escreve também aparece na aba
  const contagem = $("contagem-conquistas");
  const copiar = () => { $("aba-contagem-conquistas").textContent = contagem.textContent?.replace(/[()]/g, "") ?? ""; };
  new MutationObserver(copiar).observe(contagem, { childList: true, characterData: true, subtree: true });
  copiar();
}

const PAGINAS = { jornada: ["t-jornada", "Jornada"], arena: ["t-montar", "Modos livres"], vila: ["t-vila", "Vila"] } as const;
type Pagina = keyof typeof PAGINAS;

function rotear(): void {
  const h = location.hash;
  // #vila/..., #arena (e links de luta, #painel-...) e o resto cai na jornada, a página principal
  const pagina: Pagina = h.startsWith("#vila") ? "vila"
    : h.startsWith("#arena") || h.startsWith("#luta=") || h.startsWith("#painel-") ? "arena" : "jornada";
  const antes = document.body.dataset.pagina;
  document.body.dataset.pagina = pagina;
  for (const p of Object.keys(PAGINAS) as Pagina[]) $(`nav-${p}`).toggleAttribute("aria-current", p === pagina);
  if (pagina === "vila") abrirAba(h.split("/")[1] || abaAtual);
  document.title = `${PAGINAS[pagina][1]} · Arena de Batalha`;
  if (antes && antes !== pagina) {
    tocarSom("pagina");
    window.scrollTo({ top: 0 });
    $(PAGINAS[pagina][0]).focus({ preventScroll: true });
  }
}

montar();
rotear();
window.addEventListener("hashchange", rotear);
