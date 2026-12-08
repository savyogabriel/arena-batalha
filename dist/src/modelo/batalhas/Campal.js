import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";
// Todos contra todos: cada lutador é um lado; o último de pé vence
export class Campal extends Batalha {
    constructor(lutadores) {
        if (lutadores.length < 3) {
            throw new BatalhaInvalidaError("a batalha campal precisa de pelo menos três lutadores.");
        }
        if (new Set(lutadores).size !== lutadores.length) {
            throw new BatalhaInvalidaError("um personagem não pode entrar duas vezes.");
        }
        super(lutadores);
        this._lutadores = lutadores;
    }
    get nome() { return "Batalha campal"; }
    lados() {
        return this._lutadores.map(p => [p]);
    }
}
