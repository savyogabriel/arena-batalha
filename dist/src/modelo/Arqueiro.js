import { Personagem } from "./Personagem.js";
export class Arqueiro extends Personagem {
    constructor(id, nome) {
        super(id, nome, 90, 14);
        this._chanceCritico = 0.3;
    }
    get chanceCritico() { return this._chanceCritico; }
    set chanceCritico(valor) {
        this._chanceCritico = Math.min(1, Math.max(0, valor));
    }
    get classe() { return "Arqueiro"; }
    get descricaoHabilidade() { return "Chuva de flechas: 2x o ataque. Ataques normais têm 30% de chance de crítico (dano dobrado)."; }
    get custoHabilidade() { return 15; }
    atacar(alvo) {
        if (Math.random() < this._chanceCritico) {
            super.atacar(alvo);
            const extra = alvo.receberDano(this.ataque);
            return `${this.nome} acertou um CRÍTICO em ${alvo.nome}! (+${extra} de dano extra)`;
        }
        return super.atacar(alvo);
    }
    efeitoHabilidade(alvo) {
        const dano = alvo.receberDano(this.ataque * 2);
        return `${this.nome} disparou uma chuva de flechas em ${alvo.nome} e causou ${dano} de dano.`;
    }
}
