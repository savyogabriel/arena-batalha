// Sprites de 16x18 pixels, exibidos em 4x.

export const OPCOES = {
  pele: { clara: "#f2c9a0", media: "#c68a5a", escura: "#7a4a2a", palida: "#d8d8e8", verde: "#7fbf6a" },
  cabelo: { careca: "", curto: "", longo: "", moicano: "", coque: "" },
  corCabelo: { preto: "#222222", castanho: "#6b3e1f", loiro: "#e8c547", ruivo: "#c0482a", branco: "#e8e8e8", azul: "#3b6fd1" },
  roupa: { tunica: "", manto: "", armadura: "", capuz: "" },
  corRoupa: { vermelho: "#b8312f", azul: "#2f5fb8", verde: "#2f8f4a", roxo: "#6a3fa0", preto: "#2a2a33", cinza: "#8a8a99", dourado: "#c99a2e", branco: "#e0e0e0" },
};

export type Aparencia = {
  pele: keyof typeof OPCOES.pele;
  cabelo: keyof typeof OPCOES.cabelo;
  corCabelo: keyof typeof OPCOES.corCabelo;
  roupa: keyof typeof OPCOES.roupa;
  corRoupa: keyof typeof OPCOES.corRoupa;
};

export type CampoAparencia = keyof Aparencia;
export const CAMPOS: CampoAparencia[] = ["pele", "cabelo", "corCabelo", "roupa", "corRoupa"];

// Salvas no navegador junto com o cadastro (ver salvamento.ts)
export const aparencias = new Map<number, Aparencia>([
  [1, { pele: "media", cabelo: "curto", corCabelo: "castanho", roupa: "armadura", corRoupa: "cinza" }],
  [2, { pele: "clara", cabelo: "longo", corCabelo: "branco", roupa: "manto", corRoupa: "azul" }],
  [3, { pele: "clara", cabelo: "longo", corCabelo: "loiro", roupa: "tunica", corRoupa: "verde" }],
  [4, { pele: "palida", cabelo: "curto", corCabelo: "preto", roupa: "manto", corRoupa: "vermelho" }],
  [5, { pele: "media", cabelo: "careca", corCabelo: "preto", roupa: "capuz", corRoupa: "preto" }],
  [6, { pele: "escura", cabelo: "coque", corCabelo: "ruivo", roupa: "tunica", corRoupa: "branco" }],
  [7, { pele: "clara", cabelo: "curto", corCabelo: "loiro", roupa: "armadura", corRoupa: "dourado" }],
  [8, { pele: "palida", cabelo: "longo", corCabelo: "preto", roupa: "capuz", corRoupa: "roxo" }],
]);

export const APARENCIA_PADRAO: Aparencia = { pele: "clara", cabelo: "curto", corCabelo: "castanho", roupa: "tunica", corRoupa: "vermelho" };

const LARGURA = 16;
const ALTURA = 18;
const CONTORNO = "#14111f";

type Grade = string[][]; // cada célula guarda uma cor ("" = vazio)

function escurecer(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const canal = (deslocamento: number) => Math.floor(((n >> deslocamento) & 255) * 0.7);
  return `rgb(${canal(16)},${canal(8)},${canal(0)})`;
}

// Pinta um retângulo (coordenadas inclusivas; y deslocado 1 para sobrar borda)
function ret(g: Grade, x0: number, y0: number, x1: number, y1: number, cor: string): void {
  for (let y = y0 + 1; y <= y1 + 1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (y >= 0 && y < ALTURA && x >= 0 && x < LARGURA) g[y][x] = cor;
    }
  }
}

function corpo(g: Grade, pele: string, roupa: string, olhos: string): void {
  ret(g, 6, 2, 9, 2, pele);
  ret(g, 5, 3, 10, 6, pele);
  ret(g, 6, 7, 9, 7, pele);
  ret(g, 6, 5, 6, 5, olhos);
  ret(g, 9, 5, 9, 5, olhos);
  ret(g, 3, 8, 12, 10, roupa);
  ret(g, 5, 11, 10, 11, escurecer(roupa));
  ret(g, 3, 11, 3, 11, pele);
  ret(g, 12, 11, 12, 11, pele);
  ret(g, 5, 12, 10, 12, "#3a3350");
  ret(g, 5, 13, 6, 14, "#3a3350");
  ret(g, 9, 13, 10, 14, "#3a3350");
  ret(g, 5, 15, 6, 15, "#2a1f1a");
  ret(g, 9, 15, 10, 15, "#2a1f1a");
}

function cabelo(g: Grade, estilo: string, cor: string): void {
  if (estilo === "curto" || estilo === "longo" || estilo === "coque") {
    ret(g, 5, 1, 10, 2, cor);
    ret(g, 4, 2, 4, 4, cor);
    ret(g, 11, 2, 11, 4, cor);
    ret(g, 5, 3, 10, 3, cor);
  }
  if (estilo === "longo") {
    ret(g, 4, 5, 4, 9, cor);
    ret(g, 11, 5, 11, 9, cor);
  }
  if (estilo === "coque") ret(g, 7, 0, 8, 0, cor);
  if (estilo === "moicano") ret(g, 7, 0, 8, 3, cor);
}

function roupa(g: Grade, estilo: string, cor: string): void {
  const sombra = escurecer(cor);
  if (estilo === "manto") {
    ret(g, 4, 11, 11, 14, cor);
    ret(g, 4, 14, 11, 14, sombra);
  }
  if (estilo === "armadura") {
    ret(g, 3, 8, 4, 8, "#c8ccd6");
    ret(g, 11, 8, 12, 8, "#c8ccd6");
    ret(g, 5, 11, 10, 11, "#c8ccd6");
    ret(g, 7, 9, 8, 9, sombra);
  }
  if (estilo === "capuz") {
    ret(g, 5, 1, 10, 1, cor);
    ret(g, 4, 2, 11, 2, cor);
    ret(g, 4, 3, 4, 7, cor);
    ret(g, 11, 3, 11, 7, cor);
    ret(g, 5, 6, 10, 7, sombra);
  }
}

function arma(g: Grade, classe: string): void {
  const madeira = "#7a4a22";
  if (classe === "Guerreiro") {
    ret(g, 13, 2, 13, 9, "#d8dde6");
    ret(g, 12, 10, 14, 10, "#e0a526");
    ret(g, 13, 11, 13, 11, madeira);
  } else if (classe === "Mago" || classe === "Curandeiro") {
    const gema = classe === "Mago" ? "#e04a4a" : "#5dff7a";
    ret(g, 13, 3, 13, 15, madeira);
    ret(g, 13, 1, 13, 2, gema);
    ret(g, 12, 2, 14, 2, gema);
  } else if (classe === "Arqueiro") {
    ret(g, 13, 3, 13, 3, madeira);
    ret(g, 14, 4, 14, 13, madeira);
    ret(g, 13, 14, 13, 14, madeira);
    ret(g, 13, 4, 13, 13, "#eeeeee");
  } else if (classe === "Paladino") {
    ret(g, 13, 6, 13, 11, madeira);
    ret(g, 12, 3, 14, 5, "#e8c547");
  } else if (classe === "Necromante") {
    ret(g, 13, 3, 13, 15, "#3a2a44");
    ret(g, 12, 1, 14, 2, "#e8e8e8");
    ret(g, 13, 2, 13, 2, "#a05ae0");
  } else if (classe === "Bardo") {
    ret(g, 13, 4, 13, 9, madeira);
    ret(g, 12, 10, 14, 13, "#c07a3a");
    ret(g, 13, 11, 13, 11, "#3a2410");
  } else if (classe === "Berserker") {
    ret(g, 13, 3, 13, 13, madeira);
    ret(g, 11, 3, 12, 6, "#b8bec8");
    ret(g, 14, 3, 15, 6, "#b8bec8");
  } else if (classe === "Ilusionista") {
    ret(g, 13, 6, 13, 15, "#4a3a6a");
    ret(g, 12, 3, 14, 5, "#7ad0ff");
    ret(g, 13, 4, 13, 4, "#ffffff");
  } else if (classe === "Ninja") {
    ret(g, 13, 7, 13, 10, "#d8dde6");
    ret(g, 13, 11, 13, 11, madeira);
  }
}

function contornar(g: Grade): void {
  const vizinhos = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const marcar: [number, number][] = [];
  for (let y = 0; y < ALTURA; y++) {
    for (let x = 0; x < LARGURA; x++) {
      if (g[y][x]) continue;
      if (vizinhos.some(([dx, dy]) => g[y + dy]?.[x + dx])) marcar.push([x, y]);
    }
  }
  for (const [x, y] of marcar) g[y][x] = CONTORNO;
}

const cache = new Map<string, string>();

function gradeVazia(): Grade {
  return Array.from({ length: ALTURA }, () => Array(LARGURA).fill(""));
}

// comArma = false: na cena a arma é uma camada separada, que se move.
export function spriteURL(a: Aparencia, classe: string, comArma = true): string {
  const chave = `${CAMPOS.map(c => a[c]).join("-")}-${classe}-${comArma}`;
  const pronta = cache.get(chave);
  if (pronta) return pronta;

  const g = gradeVazia();
  const olhos = classe === "Vampiro" ? "#d22222" : "#111111";
  corpo(g, OPCOES.pele[a.pele], OPCOES.corRoupa[a.corRoupa], olhos);
  cabelo(g, a.cabelo, OPCOES.corCabelo[a.corCabelo]);
  roupa(g, a.roupa, OPCOES.corRoupa[a.corRoupa]);
  if (comArma) arma(g, classe);
  contornar(g);
  const url = paraURL(g);
  cache.set(chave, url);
  return url;
}

// "" se a classe não usa arma
export function armaURL(classe: string): string {
  const chave = `arma-${classe}`;
  const pronta = cache.get(chave);
  if (pronta !== undefined) return pronta;
  const g = gradeVazia();
  arma(g, classe);
  const vazia = g.every(linha => linha.every(c => !c));
  if (!vazia) contornar(g);
  const url = vazia ? "" : paraURL(g);
  cache.set(chave, url);
  return url;
}

function paraURL(g: Grade): string {
  const canvas = document.createElement("canvas");
  canvas.width = LARGURA;
  canvas.height = ALTURA;
  const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
  for (let y = 0; y < ALTURA; y++) {
    for (let x = 0; x < LARGURA; x++) {
      if (!g[y][x]) continue;
      ctx.fillStyle = g[y][x];
      ctx.fillRect(x, y, 1, 1);
    }
  }
  return canvas.toDataURL();
}

// Inimigos gerados (IDs negativos, como os da torre) ganham um visual fixo derivado do ID
function aparenciaGerada(id: number): Aparencia {
  const a = {} as { [campo: string]: string };
  CAMPOS.forEach((campo, i) => {
    const opcoes = Object.keys(OPCOES[campo]);
    a[campo] = opcoes[(Math.abs(id) * 7 + i * 3) % opcoes.length];
  });
  return a as Aparencia;
}

export function aparenciaDe(id: number): Aparencia {
  return aparencias.get(id) ?? (id < 0 ? aparenciaGerada(id) : APARENCIA_PADRAO);
}
