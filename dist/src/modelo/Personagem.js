import { EnergiaInsuficienteError, JogadorDerrotadoError } from "./Erros.js";
export class Personagem {
    constructor(id, nome, vida, ataque) {
        this._id = id;
        this._nome = nome;
        this._vida = vida;
        this._vidaMaxima = vida;
        this._ataque = ataque;
        this._energia = 30;
    }
    get id() { return this._id; }
    get nome() { return this._nome; }
    get vida() { return this._vida; }
    get vidaMaxima() { return this._vidaMaxima; }
    get ataque() { return this._ataque; }
    get energia() { return this._energia; }
    get classe() { return "Personagem"; }
    get descricaoHabilidade() { return "Sem habilidade especial."; }
    get custoHabilidade() { return 10; }
    get habilidadeEmAliado() { return false; }
    // Cópia independente, para lutar sem alterar o personagem cadastrado
    clonar() {
        return Object.assign(Object.create(Object.getPrototypeOf(this)), this);
    }
    restaurar() {
        this._vida = this._vidaMaxima;
        this._energia = 30;
    }
    estaVivo() {
        return this._vida > 0;
    }
    receberDano(dano) {
        this._vida = Math.max(0, this._vida - dano);
        return dano;
    }
    curar(valor) {
        const antes = this._vida;
        this._vida = Math.min(this._vidaMaxima, this._vida + valor);
        return this._vida - antes;
    }
    atacar(alvo) {
        this.verificarSeVivo();
        this._energia = Math.min(100, this._energia + 10);
        const dano = alvo.receberDano(this._ataque);
        return `${this.nome} atacou ${alvo.nome} e causou ${dano} de dano.`;
    }
    // Gasta energia e chama o efeito, que cada classe filha sobrescreve
    usarHabilidade(alvo) {
        this.verificarSeVivo();
        if (this._energia < this.custoHabilidade) {
            throw new EnergiaInsuficienteError(this.nome, this.custoHabilidade);
        }
        this._energia -= this.custoHabilidade;
        return this.efeitoHabilidade(alvo);
    }
    efeitoHabilidade(alvo) {
        return this.atacar(alvo);
    }
    verificarSeVivo() {
        if (!this.estaVivo()) {
            throw new JogadorDerrotadoError(this.nome);
        }
    }
}
