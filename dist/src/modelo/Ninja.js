import { Personagem } from "./Personagem.js";
export class Ninja extends Personagem {
    constructor(id, nome) {
        super(id, nome, 85, 13);
        this._chanceEsquiva = 0.25;
    }
    get chanceEsquiva() { return this._chanceEsquiva; }
    set chanceEsquiva(valor) {
        this._chanceEsquiva = Math.min(1, Math.max(0, valor));
    }
    get classe() { return "Ninja"; }
    get descricaoHabilidade() { return "Sombra: ataca duas vezes. Tem 25% de chance de desviar de qualquer dano."; }
    get custoHabilidade() { return 20; }
    receberDano(dano) {
        if (Math.random() < this._chanceEsquiva) {
            return 0; // desviou
        }
        return super.receberDano(dano);
    }
    efeitoHabilidade(alvo) {
        const dano1 = alvo.receberDano(this.ataque);
        const dano2 = alvo.receberDano(this.ataque);
        return `${this.nome} atacou ${alvo.nome} duas vezes nas sombras: ${dano1} + ${dano2} de dano.`;
    }
}
