import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";
// O herói enfrenta os inimigos um de cada vez e recupera 20 de vida a cada vitória
export class Sobrevivencia extends Batalha {
    constructor(heroi, inimigos) {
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
        this._atual = 0;
        this._heroi = heroi;
        this._inimigos = inimigos;
    }
    get nome() { return "Sobrevivência"; }
    get derrotados() { return this._atual; }
    lados() {
        const inimigo = this._inimigos[this._atual];
        return inimigo ? [[this._heroi], [inimigo]] : [[this._heroi], []];
    }
    acabouPorDerrota() {
        return !this._heroi.estaVivo() || this._atual >= this._inimigos.length;
    }
    vencedores() {
        if (!this.acabouPorDerrota())
            return [];
        return this._heroi.estaVivo() ? [this._heroi] : [this._inimigos[this._atual]];
    }
    // Quando o inimigo atual cai, chama o próximo
    depoisDaAcao(mensagens) {
        const inimigo = this._inimigos[this._atual];
        if (!inimigo || inimigo.estaVivo() || !this._heroi.estaVivo())
            return;
        this._atual++;
        const curado = this._heroi.curar(20);
        const proximo = this._inimigos[this._atual];
        mensagens.push(proximo
            ? `${inimigo.nome} caiu! ${this._heroi.nome} recupera ${curado} de vida. Próximo: ${proximo.nome}.`
            : `${this._heroi.nome} derrotou todos os inimigos!`);
    }
}
