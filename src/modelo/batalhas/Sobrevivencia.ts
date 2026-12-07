import { Personagem } from "../Personagem.js";
import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";

// O herói enfrenta os inimigos um de cada vez e recupera 20 de vida a cada vitória
export class Sobrevivencia extends Batalha {
  private _heroi: Personagem;
  private _inimigos: Personagem[];
  private _atual: number = 0;

  constructor(heroi: Personagem, inimigos: Personagem[]) {
    if (!heroi) {
      throw new BatalhaInvalidaError("escolha um herói.");
    }
    if (inimigos.length < 2) {
      throw new BatalhaInvalidaError("a sobrevivência precisa de pelo menos dois inimigos.");
    }
    if (inimigos.includes(heroi)) {
      throw new BatalhaInvalidaError("o herói não pode ser também um inimigo.");
    }
    super([heroi, ...inimigos]);
    this._heroi = heroi;
    this._inimigos = inimigos;
  }

  get nome(): string { return "Sobrevivência"; }
  get derrotados(): number { return this._atual; }

  protected lados(): Personagem[][] {
    const inimigo = this._inimigos[this._atual];
    return inimigo ? [[this._heroi], [inimigo]] : [[this._heroi], []];
  }

  protected acabouPorDerrota(): boolean {
    return !this._heroi.estaVivo() || this._atual >= this._inimigos.length;
  }

  vencedores(): Personagem[] {
    if (!this.acabouPorDerrota()) return [];
    return this._heroi.estaVivo() ? [this._heroi] : [this._inimigos[this._atual]];
  }

  // Quando o inimigo atual cai, chama o próximo
  protected depoisDaAcao(mensagens: string[]): void {
    const inimigo = this._inimigos[this._atual];
    if (!inimigo || inimigo.estaVivo() || !this._heroi.estaVivo()) return;
    this._atual++;
    const curado = this._heroi.curar(20);
    const proximo = this._inimigos[this._atual];
    mensagens.push(proximo
      ? `${inimigo.nome} caiu! ${this._heroi.nome} recupera ${curado} de vida. Próximo: ${proximo.nome}.`
      : `${this._heroi.nome} derrotou todos os inimigos!`);
  }
}
