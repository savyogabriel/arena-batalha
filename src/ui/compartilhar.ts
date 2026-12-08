// Link de replay: a luta é refeita a partir da semente, dos lutadores e das decisões do jogador.
// Como o modelo usa um sorteio com semente, o mesmo link dá exatamente a mesma luta.
import { Personagem, Linha } from "../modelo/Personagem.js";
import { criarPersonagem } from "../modelo/Fabrica.js";
import { equipamentoPorNome } from "../modelo/Equipamento.js";
import { DecisaoGravada } from "../modelo/batalhas/Batalha.js";
import { Aparencia, aparencias } from "./sprites.js";

export type FichaLutador = { t: string; i: number; n: string; nv: number; eq: string[]; tal: string[]; l: Linha; ap?: Aparencia };
export type LutaCompartilhada = {
  v: 1; modo: string; semente: number; ia: string; arena: string; pers: boolean; regra?: string;
  ctrlA: boolean; ctrlB: boolean; a: FichaLutador[]; b: FichaLutador[]; dec: DecisaoGravada[];
};

export function fichaDe(p: Personagem): FichaLutador {
  return { t: p.classe, i: p.id, n: p.nome, nv: p.nivel, eq: p.equipamentos.map(e => e.nome), tal: p.talentos, l: p.linha, ap: aparencias.get(p.id) };
}

export function lutadorDe(f: FichaLutador): Personagem {
  const p = criarPersonagem(f.t, f.i, f.n);
  p.definirProgresso(f.nv, 0, f.tal);
  for (const nome of f.eq) {
    const item = equipamentoPorNome(nome);
    if (item) { try { p.equipar(item); } catch { /* ignora */ } }
  }
  p.linha = f.l;
  if (f.ap && !aparencias.has(f.i)) aparencias.set(f.i, f.ap);
  return p;
}

// base64 que aceita acentos e pode ir na URL
export function codificar(luta: LutaCompartilhada): string {
  const bytes = new TextEncoder().encode(JSON.stringify(luta));
  let bin = "";
  bytes.forEach(b => bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodificar(texto: string): LutaCompartilhada | null {
  try {
    const bin = atob(texto.replace(/-/g, "+").replace(/_/g, "/"));
    const dados = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
    return dados && dados.v === 1 && Array.isArray(dados.a) ? dados : null;
  } catch {
    return null;
  }
}
