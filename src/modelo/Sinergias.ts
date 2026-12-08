import type { Personagem, Bonus } from "./Personagem.js";

// Duas classes juntas na mesma equipe ganham um bônus
export type Sinergia = { nome: string; classes: [string, string]; descricao: string; bonus: Bonus };

export const SINERGIAS: Sinergia[] = [
  { nome: "Lâmina e Magia", classes: ["Guerreiro", "Mago"], descricao: "+3 de ataque para a equipe", bonus: { ataque: 3 } },
  { nome: "Linha de Frente", classes: ["Guerreiro", "Paladino"], descricao: "+2 de defesa para a equipe", bonus: { defesa: 2 } },
  { nome: "Luz e Sombra", classes: ["Paladino", "Necromante"], descricao: "+15 de vida máxima para a equipe", bonus: { vida: 15 } },
  { nome: "Caçadores", classes: ["Arqueiro", "Ninja"], descricao: "+3 de velocidade para a equipe", bonus: { velocidade: 3 } },
  { nome: "Sede de Sangue", classes: ["Vampiro", "Necromante"], descricao: "+2 de ataque e +10 de vida", bonus: { ataque: 2, vida: 10 } },
  { nome: "Hino de Guerra", classes: ["Bardo", "Guerreiro"], descricao: "+2 de ataque e +1 de defesa", bonus: { ataque: 2, defesa: 1 } },
  { nome: "Fúria Controlada", classes: ["Berserker", "Curandeiro"], descricao: "+15 de vida máxima para a equipe", bonus: { vida: 15 } },
  { nome: "Truques", classes: ["Ilusionista", "Ninja"], descricao: "+2 de velocidade e +1 de ataque", bonus: { velocidade: 2, ataque: 1 } },
  { nome: "Santuário", classes: ["Curandeiro", "Paladino"], descricao: "+20 de vida máxima para a equipe", bonus: { vida: 20 } },
];

export function sinergiasDe(classes: string[]): Sinergia[] {
  return SINERGIAS.filter(s => s.classes.every(c => classes.includes(c)));
}

export function aplicarSinergias(time: Personagem[]): Sinergia[] {
  const ativas = sinergiasDe(time.map(p => p.classe));
  for (const s of ativas) time.forEach(p => p.receberBonus(s.bonus));
  return ativas;
}
