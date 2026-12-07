// Efeito de status que dura alguns turnos de quem o carrega
export class Efeito {
    constructor(turnos) {
        this._turnos = turnos;
    }
    get turnos() { return this._turnos; }
    get impedeAcao() { return false; }
    // Chamado no início do turno de quem carrega o efeito
    aplicarNoTurno(_portador) { return null; }
    // Pode reduzir o dano recebido; devolve o dano que sobra
    absorver(dano) { return dano; }
    passarTurno() { this._turnos--; }
    acabou() { return this._turnos <= 0; }
}
export class Veneno extends Efeito {
    constructor(turnos = 3, dano = 5) { super(turnos); this._dano = dano; }
    get nome() { return "Veneno"; }
    get icone() { return "☠"; }
    get descricao() { return `Perde ${this._dano} de vida por turno.`; }
    aplicarNoTurno(p) {
        const perdido = p.perderVida(this._dano);
        return `${p.nome} sofre ${perdido} de dano do veneno.`;
    }
}
export class Queimadura extends Efeito {
    constructor(turnos = 2, dano = 6) { super(turnos); this._dano = dano; }
    get nome() { return "Queimadura"; }
    get icone() { return "🔥"; }
    get descricao() { return `Perde ${this._dano} de vida por turno.`; }
    aplicarNoTurno(p) {
        const perdido = p.perderVida(this._dano);
        return `${p.nome} queima e perde ${perdido} de vida.`;
    }
}
export class Atordoado extends Efeito {
    constructor(turnos = 1) { super(turnos); }
    get nome() { return "Atordoado"; }
    get icone() { return "💫"; }
    get descricao() { return "Perde o próximo turno."; }
    get impedeAcao() { return true; }
    aplicarNoTurno(p) { return `${p.nome} está atordoado e perde a vez.`; }
}
export class Escudo extends Efeito {
    constructor(resto = 25, turnos = 3) { super(turnos); this._resto = resto; }
    get nome() { return "Escudo"; }
    get icone() { return "🛡"; }
    get descricao() { return `Absorve até ${this._resto} de dano.`; }
    absorver(dano) {
        if (dano >= this._resto) {
            // o escudo se quebra e deixa passar o que sobrou
            const sobra = dano - this._resto;
            this._resto = 0;
            this._turnos = 0;
            return sobra;
        }
        this._resto -= dano;
        return 0;
    }
}
