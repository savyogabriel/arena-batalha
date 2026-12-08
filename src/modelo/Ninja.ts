import { aleatorio } from "./Aleatorio.js";
import { Personagem } from "./Personagem.js";
import { Veneno } from "./Efeitos.js";

export class Ninja extends Personagem {
  private _chanceEsquiva: number = 0.2;

  constructor(id: number, nome: string) {
    super(id, nome, 80, 13, 9);
  }

  get chanceEsquiva(): number { return this._chanceEsquiva; }
  set chanceEsquiva(valor: number) { this._chanceEsquiva = valor; }

  get classe(): string { return "Ninja"; }
  get descricaoHabilidade(): string { return "Sombra: ataca duas vezes e envenena. Tem 25% de chance de desviar de qualquer golpe."; }
  get custoHabilidade(): number { return 20; }

  receberDano(dano: number): number {
    if (aleatorio() < this._chanceEsquiva) {
      this.registrarEsquiva();
      return 0; // desviou
    }
    return super.receberDano(dano);
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano1 = this.causarDano(alvo, this.ataque);
    const dano2 = this.causarDano(alvo, this.ataque);
    if (alvo.estaVivo()) alvo.adicionarEfeito(new Veneno(3, 4));
    return `${this.nome} atacou ${alvo.nome} duas vezes nas sombras: ${dano1} + ${dano2} de dano, e envenenou.`;
  }
}
