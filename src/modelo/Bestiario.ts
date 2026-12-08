import type { Personagem } from "./Personagem.js";

// Tudo o que o jogador já enfrentou: quantas vezes, quantas venceu e o maior golpe sofrido
export type RegistroBestiario = { enfrentados: number; vitorias: number; derrotas: number; maiorGolpe: number };
export type Bestiario = { [classe: string]: RegistroBestiario };

export function registrarNoBestiario(bestiario: Bestiario, oponentes: Personagem[], venceu: boolean, empate = false): void {
  for (const o of oponentes) {
    const r = bestiario[o.classe] ?? (bestiario[o.classe] = { enfrentados: 0, vitorias: 0, derrotas: 0, maiorGolpe: 0 });
    r.enfrentados++;
    if (!empate) venceu ? r.vitorias++ : r.derrotas++;
    r.maiorGolpe = Math.max(r.maiorGolpe, o.estatisticas.maiorGolpe);
  }
}
