import { aleatorio } from "./Aleatorio.js";
import { Personagem } from "./Personagem.js";
import { Queimadura, Silencio } from "./Efeitos.js";
export class Mago extends Personagem {
    constructor(id, nome) {
        super(id, nome, 85, 10, 6);
        this._chanceSilenciar = 0.3;
    }
    get chanceSilenciar() { return this._chanceSilenciar; }
    set chanceSilenciar(valor) { this._chanceSilenciar = valor; }
    get classe() { return "Mago"; }
    get descricaoHabilidade() { return "Bola de fogo: causa o triplo do ataque, queima por 2 turnos e tem 30% de chance de silenciar."; }
    get custoHabilidade() { return 20; }
    efeitoHabilidade(alvo) {
        const dano = this.causarDano(alvo, this.ataque * 3);
        let mensagem = `${this.nome} lançou uma bola de fogo em ${alvo.nome} e causou ${dano} de dano.`;
        if (alvo.estaVivo()) {
            alvo.adicionarEfeito(new Queimadura());
            // a fumaça pode silenciar o alvo
            if (aleatorio() < this._chanceSilenciar) {
                alvo.adicionarEfeito(new Silencio(1));
                mensagem += ` ${alvo.nome} foi silenciado!`;
            }
        }
        return mensagem;
    }
}
