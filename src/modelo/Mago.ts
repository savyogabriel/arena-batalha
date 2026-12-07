import { Personagem } from "./Personagem.js";

export class Mago extends Personagem {
  private _mana: number;

  constructor(id: number, nome: string) {
    super(id, nome, 80, 10);
    this._mana = 50;
  }

  get mana(): number { return this._mana; }

  // Se tiver mana, o mago lança uma magia com o dobro de dano
  atacar(alvo: Personagem): string {
    if (this._mana >= 10) {
      this._mana -= 10;
      const dano = alvo.receberDano(this.ataque * 2);
      return `${this.nome} lançou uma magia em ${alvo.nome} e causou ${dano} de dano.`;
    }
    return super.atacar(alvo);
  }
}
