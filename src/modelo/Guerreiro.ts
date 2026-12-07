import { Personagem } from "./Personagem.js";

export class Guerreiro extends Personagem {
  private _defesa: number;

  constructor(id: number, nome: string) {
    super(id, nome, 120, 15);
    this._defesa = 5;
  }

  get defesa(): number { return this._defesa; }

  // O guerreiro sofre menos dano por causa da defesa
  receberDano(dano: number): number {
    return super.receberDano(Math.max(0, dano - this._defesa));
  }
}
