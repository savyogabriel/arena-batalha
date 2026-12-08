import { Personagem } from "./Personagem.js";
// Quanto mais ferido, mais forte: até +50% de ataque perto da morte
export class Berserker extends Personagem {
    constructor(id, nome) {
        super(id, nome, 118, 12, 5);
    }
    get classe() { return "Berserker"; }
    get descricaoHabilidade() { return "Golpe sangrento: perde 8 de vida e causa 2x o ataque. Passiva: até +50% de ataque conforme perde vida."; }
    get custoHabilidade() { return 15; }
    get ataque() {
        const base = super.ataque;
        const perdida = 1 - this.vida / this.vidaMaxima;
        return Math.round(base * (1 + 0.5 * Math.max(0, perdida)));
    }
    efeitoHabilidade(alvo) {
        const custo = Math.min(Berserker.CUSTO_VIDA, this.vida - 1);
        if (custo > 0)
            this.perderVida(custo);
        const dano = this.causarDano(alvo, this.ataque * 2);
        return `${this.nome} sacrificou ${custo} de vida num golpe sangrento: ${dano} de dano em ${alvo.nome}!`;
    }
}
Berserker.CUSTO_VIDA = 8;
