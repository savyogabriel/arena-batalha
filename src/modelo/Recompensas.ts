import type { Personagem } from "./Personagem.js";

// XP e moedas ao fim de uma batalha
export const XP_VITORIA = 60;
export const XP_PARTICIPACAO = 20;
export const MOEDAS_VITORIA = 30;
export const MOEDAS_PARTICIPACAO = 10;

export function xpDaBatalha(p: Personagem, venceu: boolean): number {
  return (venceu ? XP_VITORIA : XP_PARTICIPACAO) + Math.floor(p.estatisticas.danoCausado / 5) + Math.floor(p.estatisticas.curaFeita / 5);
}

// Pontuação para escolher o MVP: quem mais contribuiu
export function pontuacao(p: Personagem): number {
  const s = p.estatisticas;
  return s.danoCausado + s.curaFeita * 1.2 + s.esquivas * 5 + s.criticos * 5;
}

export function mvp(participantes: Personagem[]): Personagem | null {
  let melhor: Personagem | null = null;
  for (const p of participantes) if (!melhor || pontuacao(p) > pontuacao(melhor)) melhor = p;
  return melhor;
}
