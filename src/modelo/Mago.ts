import { Personagem } from "./Personagem.js";

export class Mago extends Personagem {
  constructor(id: number, nome: string) {
    super(id, nome, 80, 10);
  }

  get classe(): string { return "Mago"; }
  get descricaoHabilidade(): string { return "Bola de fogo: causa o triplo do ataque."; }
  get custoHabilidade(): number { return 20; }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano = alvo.receberDano(this.ataque * 3);
    return `${this.nome} lançou uma bola de fogo em ${alvo.nome} e causou ${dano} de dano.`;
  }
}
