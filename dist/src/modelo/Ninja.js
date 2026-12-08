import { aleatorio } from "./Aleatorio.js";
import { Personagem } from "./Personagem.js";
import { Veneno } from "./Efeitos.js";
export class Ninja extends Personagem {
    constructor(id, nome) {
        super(id, nome, 80, 13, 9);
        this._chanceEsquiva = 0.2;
    }
    get chanceEsquiva() { return this._chanceEsquiva; }
    set chanceEsquiva(valor) { this._chanceEsquiva = valor; }
    get classe() { return "Ninja"; }
    get descricaoHabilidade() { return "Sombra: ataca duas vezes e envenena. Tem 25% de chance de desviar de qualquer golpe."; }
    get custoHabilidade() { return 20; }
    receberDano(dano) {
        if (aleatorio() < this._chanceEsquiva) {
            this.registrarEsquiva();
            return 0; // desviou
        }
        return super.receberDano(dano);
    }
    efeitoHabilidade(alvo) {
        const dano1 = this.causarDano(alvo, this.ataque);
        const dano2 = this.causarDano(alvo, this.ataque);
        if (alvo.estaVivo())
            alvo.adicionarEfeito(new Veneno(3, 4));
        return `${this.nome} atacou ${alvo.nome} duas vezes nas sombras: ${dano1} + ${dano2} de dano, e envenenou.`;
    }
}
