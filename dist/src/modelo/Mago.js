import { Personagem } from "./Personagem.js";
export class Mago extends Personagem {
    constructor(id, nome) {
        super(id, nome, 80, 10);
    }
    get classe() { return "Mago"; }
    get descricaoHabilidade() { return "Bola de fogo: causa o triplo do ataque."; }
    get custoHabilidade() { return 20; }
    efeitoHabilidade(alvo) {
        const dano = alvo.receberDano(this.ataque * 3);
        return `${this.nome} lançou uma bola de fogo em ${alvo.nome} e causou ${dano} de dano.`;
    }
}
