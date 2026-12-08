import { aleatorio } from "./Aleatorio.js";
import { Personagem } from "./Personagem.js";
import { Sangramento } from "./Efeitos.js";
export class Arqueiro extends Personagem {
    constructor(id, nome) {
        super(id, nome, 85, 14, 8);
        this._chanceCritico = 0.2;
    }
    get chanceCritico() { return this._chanceCritico; }
    set chanceCritico(valor) { this._chanceCritico = valor; }
    get classe() { return "Arqueiro"; }
    get descricaoHabilidade() { return "Chuva de flechas: 2x o ataque e causa sangramento. Ataques normais têm 20% de chance de crítico (dano dobrado)."; }
    get custoHabilidade() { return 20; }
    golpear(alvo) {
        if (aleatorio() < this._chanceCritico) {
            const dano = this.causarDano(alvo, this.ataque * 2, true);
            return `${this.nome} acertou um CRÍTICO em ${alvo.nome} e causou ${dano} de dano!`;
        }
        return super.golpear(alvo);
    }
    efeitoHabilidade(alvo) {
        const dano = this.causarDano(alvo, this.ataque * 2);
        if (alvo.estaVivo())
            alvo.adicionarEfeito(new Sangramento());
        return `${this.nome} disparou uma chuva de flechas em ${alvo.nome} e causou ${dano} de dano. ${alvo.nome} está sangrando.`;
    }
}
