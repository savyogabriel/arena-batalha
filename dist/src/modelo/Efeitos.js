// Efeito de status que dura alguns turnos de quem o carrega
export class Efeito {
    constructor(turnos) {
        this._turnos = turnos;
    }
    get turnos() { return this._turnos; }
    get impedeAcao() { return false; }
    get impedeHabilidade() { return false; }
    get modificadorVelocidade() { return 0; }
    get multiplicadorDano() { return 1; }
    get fracaoRefletida() { return 0; }
    // Turnos extras (ex.: a arena do pântano faz o veneno durar mais)
    prolongar(turnos) { this._turnos += turnos; }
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
// Dano por turno que piora a cada turno
export class Sangramento extends Efeito {
    constructor(turnos = 3, dano = 3) { super(turnos); this._dano = dano; }
    get nome() { return "Sangramento"; }
    get icone() { return "🩸"; }
    get descricao() { return `Perde ${this._dano} de vida por turno, e o sangramento aumenta.`; }
    aplicarNoTurno(p) {
        const perdido = p.perderVida(this._dano);
        this._dano += 2;
        return `${p.nome} sangra e perde ${perdido} de vida.`;
    }
}
// Reduz a velocidade: age mais tarde na rodada
export class Lentidao extends Efeito {
    constructor(turnos = 2) { super(turnos); }
    get nome() { return "Lentidão"; }
    get icone() { return "🐌"; }
    get descricao() { return "Velocidade reduzida em 4: age por último."; }
    get modificadorVelocidade() { return -4; }
}
// Bate mais forte, mas apanha mais
export class Furia extends Efeito {
    constructor(turnos = 2) { super(turnos); }
    get nome() { return "Fúria"; }
    get icone() { return "😡"; }
    get descricao() { return "Causa 30% a mais de dano e recebe 20% a mais."; }
    get multiplicadorDano() { return 1.3; }
    absorver(dano) { return Math.round(dano * 1.2); }
}
// Impede a habilidade especial
export class Silencio extends Efeito {
    constructor(turnos = 2) { super(turnos); }
    get nome() { return "Silêncio"; }
    get icone() { return "🔇"; }
    get descricao() { return "Não pode usar a habilidade especial."; }
    get impedeHabilidade() { return true; }
}
// Devolve parte do dano recebido a quem atacou
export class Reflexo extends Efeito {
    constructor(turnos = 2) { super(turnos); }
    get nome() { return "Reflexo"; }
    get icone() { return "🪞"; }
    get descricao() { return "Devolve 30% do dano de cada golpe recebido."; }
    get fracaoRefletida() { return 0.3; }
}
// Canção do Bardo: bate mais forte por alguns turnos
export class Inspirado extends Efeito {
    constructor(turnos = 2) { super(turnos); }
    get nome() { return "Inspirado"; }
    get icone() { return "🎵"; }
    get descricao() { return "Causa 30% a mais de dano."; }
    get multiplicadorDano() { return 1.3; }
}
// Imagens do Ilusionista: cada uma anula um golpe inteiro
export class Ilusao extends Efeito {
    constructor(imagens = 2, turnos = 3) { super(turnos); this._imagens = imagens; }
    get nome() { return "Ilusão"; }
    get icone() { return "🪄"; }
    get imagens() { return this._imagens; }
    get descricao() { return `${this._imagens} imagem(ns): cada uma anula um golpe inteiro.`; }
    absorver(dano) {
        if (dano <= 0 || this._imagens <= 0)
            return dano;
        this._imagens--;
        if (this._imagens === 0)
            this._turnos = 0;
        return 0;
    }
}
