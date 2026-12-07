import { Personagem } from "./Personagem.js";

export class Guerreiro extends Personagem {
  private _defesa: number;

  constructor(id: number, nome: string) {
    super(id, nome, 120, 15);
    this._defesa = 5;
  }

  get defesa(): number { return this._defesa; }
  get classe(): string { return "Guerreiro"; }
  get descricaoHabilidade(): string { return "Golpe pesado: causa 1,5x o ataque. Tem 5 de defesa."; }

  receberDano(dano: number): number {
    return super.receberDano(Math.max(0, dano - this._defesa));
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano = alvo.receberDano(Math.round(this.ataque * 1.5));
    return `${this.nome} deu um golpe pesado em ${alvo.nome} e causou ${dano} de dano.`;
  }
}
