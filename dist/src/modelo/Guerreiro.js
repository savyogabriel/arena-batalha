import { Personagem } from "./Personagem.js";
export class Guerreiro extends Personagem {
    constructor(id, nome) {
        super(id, nome, 120, 15);
        this._defesa = 5;
    }
    get defesa() { return this._defesa; }
    get classe() { return "Guerreiro"; }
    get descricaoHabilidade() { return "Golpe pesado: causa 1,5x o ataque. Tem 5 de defesa."; }
    receberDano(dano) {
        return super.receberDano(Math.max(0, dano - this._defesa));
    }
    efeitoHabilidade(alvo) {
        const dano = alvo.receberDano(Math.round(this.ataque * 1.5));
        return `${this.nome} deu um golpe pesado em ${alvo.nome} e causou ${dano} de dano.`;
    }
}
