import { Personagem } from "./Personagem.js";
import { Queimadura } from "./Efeitos.js";
export class Mago extends Personagem {
    constructor(id, nome) {
        super(id, nome, 80, 10);
    }
    get classe() { return "Mago"; }
    get descricaoHabilidade() { return "Bola de fogo: causa o triplo do ataque e queima o alvo por 2 turnos."; }
    get custoHabilidade() { return 20; }
    efeitoHabilidade(alvo) {
        const dano = alvo.receberDano(this.ataque * 3);
        if (alvo.estaVivo())
            alvo.adicionarEfeito(new Queimadura());
        return `${this.nome} lançou uma bola de fogo em ${alvo.nome} e causou ${dano} de dano.`;
    }
}
