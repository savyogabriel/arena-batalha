import { Personagem } from "./Personagem.js";

export class Ninja extends Personagem {
  private _chanceEsquiva: number = 0.25;

  constructor(id: number, nome: string) {
    super(id, nome, 85, 13);
  }

  get chanceEsquiva(): number { return this._chanceEsquiva; }
  set chanceEsquiva(valor: number) {
    this._chanceEsquiva = Math.min(1, Math.max(0, valor));
  }

  get classe(): string { return "Ninja"; }
  get descricaoHabilidade(): string { return "Sombra: ataca duas vezes. Tem 25% de chance de desviar de qualquer dano."; }
  get custoHabilidade(): number { return 20; }

  receberDano(dano: number): number {
    if (Math.random() < this._chanceEsquiva) {
      return 0; // desviou
    }
    return super.receberDano(dano);
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano1 = alvo.receberDano(this.ataque);
    const dano2 = alvo.receberDano(this.ataque);
    return `${this.nome} atacou ${alvo.nome} duas vezes nas sombras: ${dano1} + ${dano2} de dano.`;
  }
}
