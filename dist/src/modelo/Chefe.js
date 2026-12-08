import { Personagem } from "./Personagem.js";
import { Atordoado, Furia } from "./Efeitos.js";
// Inimigo especial da torre: fica mais forte na metade da vida
export class Chefe extends Personagem {
    constructor(id, nome, titulo, andar) {
        super(id, nome, 160 + andar * 12, 14 + andar, 4);
        this._faseDois = false;
        this._titulo = titulo;
    }
    get classe() { return "Chefe"; }
    get titulo() { return this._titulo; }
    get faseDois() { return this._faseDois; }
    get descricaoHabilidade() { return "Terremoto: 2x o ataque e atordoa. Na metade da vida, entra em fúria e se cura."; }
    get custoHabilidade() { return 25; }
    receberDano(dano) {
        const valor = super.receberDano(dano);
        if (!this._faseDois && this.estaVivo() && this.vida <= this.vidaMaxima / 2) {
            this._faseDois = true;
            this.curar(Math.round(this.vidaMaxima * 0.15));
            this.adicionarEfeito(new Furia(99));
        }
        return valor;
    }
    restaurar() {
        super.restaurar();
        this._faseDois = false;
    }
    efeitoHabilidade(alvo) {
        const dano = this.causarDano(alvo, this.ataque * 2);
        if (alvo.estaVivo())
            alvo.adicionarEfeito(new Atordoado());
        return `${this.nome} faz o chão tremer: ${dano} de dano em ${alvo.nome}, que fica atordoado!`;
    }
}
