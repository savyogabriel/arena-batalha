import { SaldoInsuficienteError, EquipamentoInvalidoError } from "./Erros.js";
import { EQUIPAMENTOS } from "./Equipamento.js";
// Moedas e itens comprados. Itens comuns são de graça; raros e épicos se compram.
export class Carteira {
    constructor(moedas = 0, itens = []) {
        this._moedas = moedas;
        this._itens = new Set(itens);
    }
    get moedas() { return this._moedas; }
    get itens() { return [...this._itens]; }
    ganhar(quantia) {
        this._moedas += Math.max(0, Math.floor(quantia));
    }
    possui(item) {
        return item.raridade === "comum" || this._itens.has(item.nome);
    }
    // Itens que podem ser equipados agora
    disponiveis() {
        return EQUIPAMENTOS.filter(e => this.possui(e));
    }
    comprar(item) {
        if (this.possui(item)) {
            throw new EquipamentoInvalidoError(`Você já tem ${item.nome}.`);
        }
        if (this._moedas < item.preco) {
            throw new SaldoInsuficienteError(item.preco, this._moedas);
        }
        this._moedas -= item.preco;
        this._itens.add(item.nome);
    }
}
export function itensDaLoja() {
    return EQUIPAMENTOS.filter(e => e.raridade !== "comum");
}
