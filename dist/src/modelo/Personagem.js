import { EnergiaInsuficienteError, JogadorDerrotadoError, EquipamentoInvalidoError } from "./Erros.js";
import { MAX_EQUIPAMENTOS } from "./Equipamento.js";
export class Personagem {
    constructor(id, nome, vida, ataque) {
        this._defendendo = false;
        this._efeitos = [];
        this._equipamentos = [];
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
    get energia() { return this._energia; }
    get defendendo() { return this._defendendo; }
    get efeitos() { return this._efeitos; }
    get equipamentos() { return this._equipamentos; }
    // Os atributos somam os bônus dos equipamentos
    get vidaMaxima() {
        let total = this._vidaMaxima;
        for (const item of this._equipamentos)
            total += item.bonusVida;
        return total;
    }
    get ataque() {
        let total = this._ataque;
        for (const item of this._equipamentos)
            total += item.bonusAtaque;
        return total;
    }
    get defesa() {
        let total = 0;
        for (const item of this._equipamentos)
            total += item.bonusDefesa;
        return total;
    }
    get classe() { return "Personagem"; }
    get descricaoHabilidade() { return "Sem habilidade especial."; }
    get custoHabilidade() { return 10; }
    get habilidadeEmAliado() { return false; }
    // Cópia independente, para lutar sem alterar o personagem cadastrado
    clonar() {
        const copia = Object.assign(Object.create(Object.getPrototypeOf(this)), this);
        copia._efeitos = [];
        copia._equipamentos = [...this._equipamentos];
        return copia;
    }
    // Deixa pronto para uma nova batalha
    restaurar() {
        this._vida = this.vidaMaxima;
        this._energia = 30;
        this._defendendo = false;
        this._efeitos = [];
    }
    estaVivo() {
        return this._vida > 0;
    }
    // Dano de golpe: desconta a defesa, a postura de defesa e o escudo
    receberDano(dano) {
        let valor = dano - this.defesa;
        if (valor < 0)
            valor = 0;
        if (this._defendendo)
            valor = Math.floor(valor / 2); // metade, arredondada para baixo
        for (const efeito of this._efeitos) {
            valor = efeito.absorver(valor);
        }
        this.removerEfeitosAcabados();
        return this.perderVida(valor);
    }
    // Dano direto (veneno, queimadura): ignora defesa e escudo
    perderVida(valor) {
        if (valor > this._vida)
            valor = this._vida;
        this._vida -= valor;
        return valor;
    }
    curar(valor) {
        if (!this.estaVivo())
            return 0;
        const falta = this.vidaMaxima - this._vida;
        if (valor > falta)
            valor = falta;
        this._vida += valor;
        return valor;
    }
    recarregarEnergia(valor) {
        this._energia += valor;
        if (this._energia > 100)
            this._energia = 100;
        if (this._energia < 0)
            this._energia = 0;
    }
    adicionarEfeito(efeito) {
        // o mesmo efeito não acumula: o novo substitui o antigo
        this._efeitos = this._efeitos.filter(e => e.nome !== efeito.nome);
        this._efeitos.push(efeito);
    }
    temEfeito(nome) {
        return this._efeitos.some(e => e.nome === nome);
    }
    // Início do turno: sai da defesa e aplica os efeitos
    iniciarTurno() {
        this._defendendo = false;
        const mensagens = [];
        let podeAgir = true;
        for (const efeito of this._efeitos) {
            if (!this.estaVivo())
                break;
            const mensagem = efeito.aplicarNoTurno(this);
            if (mensagem)
                mensagens.push(mensagem);
            if (efeito.impedeAcao)
                podeAgir = false;
            efeito.passarTurno();
        }
        this.removerEfeitosAcabados();
        if (!this.estaVivo()) {
            mensagens.push(`${this.nome} caiu!`);
            podeAgir = false;
        }
        return { mensagens, podeAgir };
    }
    atacar(alvo) {
        this.verificarSeVivo();
        this.recarregarEnergia(10);
        return this.golpear(alvo);
    }
    // O golpe do ataque normal: classes filhas podem mudar o dano (ex.: crítico do Arqueiro)
    golpear(alvo) {
        const dano = alvo.receberDano(this.ataque);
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
    // Recebe metade do dano até o próximo turno e recupera energia
    defender() {
        this.verificarSeVivo();
        this._defendendo = true;
        this.recarregarEnergia(15);
        return `${this.nome} se defende e recupera energia.`;
    }
    // Aliado que esta classe quer ajudar com a habilidade (só para quem age em aliado)
    alvoDeApoio(_aliados) {
        return null;
    }
    equipar(item) {
        if (this._equipamentos.some(e => e.nome === item.nome)) {
            throw new EquipamentoInvalidoError(`${this.nome} já usa ${item.nome}.`);
        }
        if (this._equipamentos.length >= MAX_EQUIPAMENTOS) {
            throw new EquipamentoInvalidoError(`${this.nome} já usa ${MAX_EQUIPAMENTOS} equipamentos. Remova um antes.`);
        }
        this._equipamentos.push(item);
        this._vida = this.vidaMaxima;
    }
    desequipar(nome) {
        this._equipamentos = this._equipamentos.filter(e => e.nome !== nome);
        if (this._vida > this.vidaMaxima)
            this._vida = this.vidaMaxima;
    }
    removerEfeitosAcabados() {
        this._efeitos = this._efeitos.filter(e => !e.acabou());
    }
    verificarSeVivo() {
        if (!this.estaVivo()) {
            throw new JogadorDerrotadoError(this.nome);
        }
    }
}
