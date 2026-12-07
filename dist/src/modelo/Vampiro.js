import { Personagem } from "./Personagem.js";
export class Vampiro extends Personagem {
    constructor(id, nome) {
        super(id, nome, 100, 12);
    }
    get classe() { return "Vampiro"; }
    get descricaoHabilidade() { return "Mordida: 1,5x o ataque. Sempre recupera metade do dano que causa."; }
    get custoHabilidade() { return 15; }
    // Recupera metade do dano causado, sem passar da vida máxima
    sugar(alvo, vidaAntes) {
        const curado = this.curar(Math.floor((vidaAntes - alvo.vida) / 2));
        return ` ${this.nome} recuperou ${curado} de vida.`;
    }
    atacar(alvo) {
        const vidaAntes = alvo.vida;
        return super.atacar(alvo) + this.sugar(alvo, vidaAntes);
    }
    efeitoHabilidade(alvo) {
        const vidaAntes = alvo.vida;
        const dano = alvo.receberDano(Math.round(this.ataque * 1.5));
        return `${this.nome} mordeu ${alvo.nome} e causou ${dano} de dano.` + this.sugar(alvo, vidaAntes);
    }
}
