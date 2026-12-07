import { Personagem } from "../Personagem.js";
import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";

export class Duelo extends Batalha {
  private _a: Personagem;
  private _b: Personagem;

  constructor(a: Personagem, b: Personagem) {
    if (!a || !b) {
      throw new BatalhaInvalidaError("o duelo precisa de um lutador em cada lado.");
    }
    if (a === b) {
      throw new BatalhaInvalidaError("um personagem não pode duelar consigo mesmo.");
    }
    super([a, b]);
    this._a = a;
    this._b = b;
  }

  get nome(): string { return "Duelo"; }

  protected lados(): Personagem[][] {
    return [[this._a], [this._b]];
  }
}
