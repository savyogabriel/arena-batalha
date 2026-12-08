import { aleatorio } from "./Aleatorio.js";
import { Personagem } from "./Personagem.js";
import { Atordoado } from "./Efeitos.js";

export class Guerreiro extends Personagem {
  private _defesaBase = 4;
  private _chanceAtordoar = 0.35; // 35%

  constructor(id: number, nome: string) {
    super(id, nome, 110, 14, 3);
  }

  get defesa(): number { return this._defesaBase + super.defesa; }
  get chanceAtordoar(): number { return this._chanceAtordoar; }
  set chanceAtordoar(valor: number) { this._chanceAtordoar = valor; }
  get classe(): string { return "Guerreiro"; }
  get custoHabilidade(): number { return 20; }
  get descricaoHabilidade(): string { return "Golpe pesado: 1,5x o ataque, com 35% de chance de atordoar. Tem 5 de defesa."; }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano = this.causarDano(alvo, Math.round(this.ataque * 1.5)); // arredonda o 1,5x
    let mensagem = `${this.nome} deu um golpe pesado em ${alvo.nome} e causou ${dano} de dano.`;
    // aleatorio() sorteia um número entre 0 e 1: menor que 0.35 acontece em 35% das vezes
    if (alvo.estaVivo() && aleatorio() < this._chanceAtordoar) {
      alvo.adicionarEfeito(new Atordoado());
      mensagem += ` ${alvo.nome} ficou atordoado!`;
    }
    return mensagem;
  }
}
