import { Chefe } from "./Chefe.js";
import { Veneno, Silencio, Queimadura, Lentidao, Furia, Escudo } from "./Efeitos.js";
// Os chefes de cada ato da jornada. Todos herdam do Chefe (fase dois na metade da vida)
// e sobrescrevem a habilidade e, alguns, o jeito de receber dano.
// Ato 1: a couraça segura metade do dano enquanto ele está acima de 60% da vida
export class GolemDeBasalto extends Chefe {
    constructor(id) { super(id, "Golem de Basalto", "o guardião da mina", 2); }
    get descricaoHabilidade() { return "Couraça: recebe metade do dano acima de 60% da vida. Pancada: 1,8x o ataque e deixa lento."; }
    receberDano(dano) {
        const couraca = this.vida > this.vidaMaxima * 0.6;
        return super.receberDano(couraca ? Math.ceil(dano / 2) : dano);
    }
    efeitoHabilidade(alvo) {
        const dano = this.causarDano(alvo, Math.round(this.ataque * 1.8));
        if (alvo.estaVivo())
            alvo.adicionarEfeito(new Lentidao(2));
        return `${this.nome} esmaga ${alvo.nome}: ${dano} de dano, e o deixa lento.`;
    }
}
// Ato 2: veneno forte e silêncio, que impede habilidades
export class BruxaDoPantano extends Chefe {
    constructor(id) { super(id, "Morgrana", "a bruxa do pântano", 4); }
    get descricaoHabilidade() { return "Maldição: veneno forte por 4 turnos e silêncio (sem habilidades) por 2."; }
    efeitoHabilidade(alvo) {
        const dano = this.causarDano(alvo, this.ataque);
        if (alvo.estaVivo()) {
            alvo.adicionarEfeito(new Veneno(4, 8));
            alvo.adicionarEfeito(new Silencio(2));
        }
        return `${this.nome} amaldiçoa ${alvo.nome}: ${dano} de dano, veneno e silêncio!`;
    }
}
// Ato 3: rouba vida em todo golpe
export class CondeSangrento extends Chefe {
    constructor(id) { super(id, "Conde Vlador", "o sangrento", 6); }
    get descricaoHabilidade() { return "Banquete: 1,6x o ataque e recupera todo o dano causado. Golpes normais curam metade."; }
    atacar(alvo) {
        const antes = alvo.vida;
        const msg = super.atacar(alvo);
        const curado = this.curar(Math.floor((antes - alvo.vida) / 2));
        return curado ? `${msg} ${this.nome} bebe ${curado} de vida.` : msg;
    }
    efeitoHabilidade(alvo) {
        const dano = this.causarDano(alvo, Math.round(this.ataque * 1.6));
        const curado = this.curar(dano);
        return `${this.nome} crava as presas em ${alvo.nome}: ${dano} de dano, recupera ${curado} de vida.`;
    }
}
// Ato 4: queima e, na fase dois, cria um escudo de escamas
export class DragaoIgnis extends Chefe {
    constructor(id) {
        super(id, "Ignis", "o dragão de cinzas", 8);
        this._escamas = false;
    }
    get descricaoHabilidade() { return "Sopro: 2,2x o ataque e queimadura. Ao entrar em fúria, ganha um escudo de escamas."; }
    receberDano(dano) {
        const valor = super.receberDano(dano);
        if (this.faseDois && !this._escamas && this.estaVivo()) {
            this._escamas = true;
            this.adicionarEfeito(new Escudo(40, 4));
        }
        return valor;
    }
    restaurar() { super.restaurar(); this._escamas = false; }
    efeitoHabilidade(alvo) {
        const dano = this.causarDano(alvo, Math.round(this.ataque * 2.2));
        if (alvo.estaVivo())
            alvo.adicionarEfeito(new Queimadura(3, 8));
        return `${this.nome} cospe fogo em ${alvo.nome}: ${dano} de dano e queimadura!`;
    }
}
// Ato 5, chefe final: três fases; a cada terço da vida perdida, fica mais furioso
export class Devorador extends Chefe {
    constructor(id) {
        super(id, "Vorthak", "o Devorador", 11);
        this._fase = 1;
    }
    get fase() { return this._fase; }
    get descricaoHabilidade() { return "Devorar: 2x o ataque e cura 30% do dano. Tem três fases: a cada terço da vida, ganha fúria mais longa."; }
    receberDano(dano) {
        const valor = super.receberDano(dano);
        const nova = this.vida <= this.vidaMaxima / 3 ? 3 : this.vida <= (this.vidaMaxima * 2) / 3 ? 2 : 1;
        if (nova > this._fase && this.estaVivo()) {
            this._fase = nova;
            this.adicionarEfeito(new Furia(nova * 2));
        }
        return valor;
    }
    restaurar() { super.restaurar(); this._fase = 1; }
    efeitoHabilidade(alvo) {
        const dano = this.causarDano(alvo, this.ataque * 2);
        const curado = this.curar(Math.round(dano * 0.3));
        return `${this.nome} devora a força de ${alvo.nome}: ${dano} de dano, recupera ${curado}.`;
    }
}
