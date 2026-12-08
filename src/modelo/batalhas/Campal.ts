import { Personagem } from "../Personagem.js";
import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";

// Todos contra todos: cada lutador é um lado; o último de pé vence
export class Campal extends Batalha {
  private _lutadores: Personagem[];

  constructor(lutadores: Personagem[]) {
    if (lutadores.length < 3) {
      throw new BatalhaInvalidaError("a batalha campal precisa de pelo menos três lutadores.");
    }
    if (new Set(lutadores).size !== lutadores.length) {
      throw new BatalhaInvalidaError("um personagem não pode entrar duas vezes.");
    }
    super(lutadores);
    this._lutadores = lutadores;
  }

  get nome(): string { return "Batalha campal"; }

  protected lados(): Personagem[][] {
    return this._lutadores.map(p => [p]);
  }
}
