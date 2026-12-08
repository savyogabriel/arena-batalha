import { Passivas, descreverPassiva } from "./Talentos.js";

export type Raridade = "comum" | "raro" | "épico" | "lendário";

// Composição: o personagem "tem" equipamentos, que somam bônus aos atributos
export interface Equipavel {
  readonly nome: string;
  readonly bonusAtaque: number;
  readonly bonusVida: number;
  readonly bonusDefesa: number;
  readonly bonusVelocidade?: number;
  readonly raridade?: Raridade;
  readonly preco?: number;
  readonly passiva?: Passivas;
  descricao(): string;
}

export class Equipamento implements Equipavel {
  constructor(
    readonly nome: string,
    readonly bonusAtaque = 0,
    readonly bonusVida = 0,
    readonly bonusDefesa = 0,
    readonly bonusVelocidade = 0,
    readonly raridade: Raridade = "comum",
    readonly preco = 0,
    readonly passiva?: Passivas,
  ) {}

  descricao(): string {
    const partes: string[] = [];
    if (this.bonusAtaque) partes.push(`+${this.bonusAtaque} ataque`);
    if (this.bonusVida) partes.push(`+${this.bonusVida} vida`);
    if (this.bonusDefesa) partes.push(`+${this.bonusDefesa} defesa`);
    if (this.bonusVelocidade) partes.push(`${this.bonusVelocidade > 0 ? "+" : ""}${this.bonusVelocidade} velocidade`);
    if (this.passiva) partes.push(descreverPassiva(this.passiva));
    return partes.join(", ");
  }
}

export const EQUIPAMENTOS: Equipamento[] = [
  new Equipamento("Espada longa", 4),
  new Equipamento("Armadura de placas", 0, 25, 1),
  new Equipamento("Amuleto de proteção", 0, 0, 3),
  new Equipamento("Elmo de ferro", 0, 15, 1),
  new Equipamento("Anel do poder", 2, 10),
  // Raros e épicos: só na loja
  new Equipamento("Botas aladas", 0, 0, 0, 4, "raro", 60),
  new Equipamento("Manto arcano", 0, 10, 3, 0, "raro", 70),
  new Equipamento("Machado rúnico", 6, 0, 0, -1, "raro", 80),
  new Equipamento("Lâmina vampírica", 8, 10, 0, 0, "épico", 150),
  new Equipamento("Coroa do rei antigo", 3, 25, 2, 1, "épico", 180),
  new Equipamento("Arco de teixo", 4, 0, 0, 1, "raro", 75),
  new Equipamento("Escudo de carvalho", 0, 20, 2, 0, "raro", 85),
  new Equipamento("Capuz das sombras", 2, 0, 0, 3, "raro", 90),
  new Equipamento("Talismã da brasa", 3, 10, 1, 0, "raro", 95),
  new Equipamento("Martelo do trovão", 10, 0, 0, -1, "épico", 190),
  new Equipamento("Couraça de escamas", 0, 40, 4, -1, "épico", 210),
  new Equipamento("Botas do vento norte", 2, 0, 1, 6, "épico", 200),
  // Lendários: só por fusão de dois épicos
  new Equipamento("Égide do dragão", 0, 30, 4, 0, "lendário", 0, { regeneracao: 4 }),
  new Equipamento("Lâmina do eclipse", 9, 0, 0, 2, "lendário", 0, { rouboVida: 0.2 }),
  new Equipamento("Cetro do crepúsculo", 6, 20, 0, 0, "lendário", 0, { energiaInicial: 30 }),
  new Equipamento("Coração de Ignis", 4, 30, 2, 0, "lendário", 0, { regeneracao: 3 }),
];

export const MAX_EQUIPAMENTOS = 2;

export function equipamentoPorNome(nome: string): Equipamento | undefined {
  return EQUIPAMENTOS.find(e => e.nome === nome);
}
