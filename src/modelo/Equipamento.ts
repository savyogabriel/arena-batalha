// Composição: o personagem "tem" equipamentos, que somam bônus aos atributos
export interface Equipavel {
  readonly nome: string;
  readonly bonusAtaque: number;
  readonly bonusVida: number;
  readonly bonusDefesa: number;
  descricao(): string;
}

export class Equipamento implements Equipavel {
  constructor(
    readonly nome: string,
    readonly bonusAtaque = 0,
    readonly bonusVida = 0,
    readonly bonusDefesa = 0,
  ) {}

  descricao(): string {
    const partes: string[] = [];
    if (this.bonusAtaque) partes.push(`+${this.bonusAtaque} ataque`);
    if (this.bonusVida) partes.push(`+${this.bonusVida} vida`);
    if (this.bonusDefesa) partes.push(`+${this.bonusDefesa} defesa`);
    return partes.join(", ");
  }
}

export const EQUIPAMENTOS: Equipamento[] = [
  new Equipamento("Espada longa", 4),
  new Equipamento("Armadura de placas", 0, 25, 1),
  new Equipamento("Amuleto de proteção", 0, 0, 3),
  new Equipamento("Elmo de ferro", 0, 15, 1),
  new Equipamento("Anel do poder", 2, 10),
];

export const MAX_EQUIPAMENTOS = 2;

export function equipamentoPorNome(nome: string): Equipamento | undefined {
  return EQUIPAMENTOS.find(e => e.nome === nome);
}
