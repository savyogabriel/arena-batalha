import { Personagem } from "./Personagem.js";
export class Vampiro extends Personagem {
    constructor(id, nome) {
        super(id, nome, 100, 12);
    }
    get classe() { return "Vampiro"; }
    get descricaoHabilidade() { return "Mordida: 1,5x o ataque. Sempre recupera metade do dano que causa."; }
    get custoHabilidade() { return 15; }
    // Recupera metade do dano causado (arredondada para baixo), sem passar da vida máxima
    sugar(dano) {
        const curado = this.curar(Math.floor(dano / 2));
        return ` ${this.nome} recuperou ${curado} de vida.`;
    }
    atacar(alvo) {
        const vidaAntes = alvo.vida;
        const mensagem = super.atacar(alvo);
        return mensagem + this.sugar(vidaAntes - alvo.vida);
    }
    efeitoHabilidade(alvo) {
        const dano = alvo.receberDano(Math.round(this.ataque * 1.5));
        return `${this.nome} mordeu ${alvo.nome} e causou ${dano} de dano.` + this.sugar(dano);
    }
}
