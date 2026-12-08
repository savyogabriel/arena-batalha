// Talentos: nos níveis 3, 6 e 9 o herói escolhe uma de duas passivas.
// Itens lendários usam o mesmo tipo de passiva.
export type Passivas = {
  ataque?: number;
  vida?: number;
  defesa?: number;
  velocidade?: number;
  rouboVida?: number;     // fração do dano causado que volta como vida
  regeneracao?: number;   // vida recuperada no início de cada turno
  energiaInicial?: number; // energia extra no começo da luta
};

export type Talento = { id: string; nivel: number; nome: string; icone: string; descricao: string; passiva: Passivas };

export const NIVEIS_DE_TALENTO = [3, 6, 9];

export const TALENTOS: Talento[] = [
  { id: "forca", nivel: 3, nome: "Força bruta", icone: "💪", descricao: "+3 de ataque.", passiva: { ataque: 3 } },
  { id: "vigor", nivel: 3, nome: "Vigor", icone: "❤", descricao: "+18 de vida máxima.", passiva: { vida: 18 } },
  { id: "vampirismo", nivel: 6, nome: "Vampirismo", icone: "🩸", descricao: "Recupera 12% do dano que causa.", passiva: { rouboVida: 0.12 } },
  { id: "regeneracao", nivel: 6, nome: "Regeneração", icone: "🌿", descricao: "Recupera 3 de vida no início de cada turno.", passiva: { regeneracao: 3 } },
  { id: "pele", nivel: 9, nome: "Pele de ferro", icone: "🛡", descricao: "+3 de defesa.", passiva: { defesa: 3 } },
  { id: "adrenalina", nivel: 9, nome: "Adrenalina", icone: "⚡", descricao: "Começa a luta com +25 de energia e tem +2 de velocidade.", passiva: { energiaInicial: 25, velocidade: 2 } },
];

export function talentoPorId(id: string): Talento | undefined {
  return TALENTOS.find(t => t.id === id);
}

export function opcoesDoNivel(nivel: number): Talento[] {
  return TALENTOS.filter(t => t.nivel === nivel);
}

export function somarPassivas(lista: Passivas[]): Required<Passivas> {
  const total: Required<Passivas> = { ataque: 0, vida: 0, defesa: 0, velocidade: 0, rouboVida: 0, regeneracao: 0, energiaInicial: 0 };
  for (const p of lista) {
    for (const chave of Object.keys(total) as (keyof Passivas)[]) total[chave] += p[chave] ?? 0;
  }
  return total;
}

export function descreverPassiva(p: Passivas): string {
  const partes: string[] = [];
  if (p.rouboVida) partes.push(`rouba ${Math.round(p.rouboVida * 100)}% do dano como vida`);
  if (p.regeneracao) partes.push(`regenera ${p.regeneracao} por turno`);
  if (p.energiaInicial) partes.push(`+${p.energiaInicial} energia inicial`);
  return partes.join(", ");
}
