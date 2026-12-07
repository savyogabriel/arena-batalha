import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";
export class Duelo extends Batalha {
    constructor(a, b) {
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
    get nome() { return "Duelo"; }
    lados() {
        return [[this._a], [this._b]];
    }
}
