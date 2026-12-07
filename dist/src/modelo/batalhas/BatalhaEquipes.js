import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";
export class BatalhaEquipes extends Batalha {
    constructor(timeA, timeB) {
        if (timeA.length === 0 || timeB.length === 0) {
            throw new BatalhaInvalidaError("as duas equipes precisam de pelo menos um personagem.");
        }
        if (timeA.some(p => timeB.includes(p))) {
            throw new BatalhaInvalidaError("um personagem não pode estar nas duas equipes.");
        }
        super([...timeA, ...timeB]);
        this._timeA = timeA;
        this._timeB = timeB;
    }
    get nome() { return "Equipes"; }
    lados() {
        return [this._timeA, this._timeB];
    }
}
