import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";
import { aplicarSinergias } from "../Sinergias.js";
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
        // Classes que combinam dão bônus para a equipe toda
        this._sinergias = [aplicarSinergias(timeA), aplicarSinergias(timeB)];
    }
    get sinergias() { return this._sinergias; }
    get nome() { return "Equipes"; }
    get usaFormacao() { return true; }
    lados() {
        return [this._timeA, this._timeB];
    }
}
