import type { Personagem } from "./Personagem.js";

// Efeito de status que dura alguns turnos de quem o carrega
export abstract class Efeito {
  protected _turnos: number;

  constructor(turnos: number) {
    this._turnos = turnos;
  }

  get turnos(): number { return this._turnos; }
  abstract get nome(): string;
  abstract get icone(): string;
  abstract get descricao(): string;
  get impedeAcao(): boolean { return false; }
  get impedeHabilidade(): boolean { return false; }
  get modificadorVelocidade(): number { return 0; }
  get multiplicadorDano(): number { return 1; }
  get fracaoRefletida(): number { return 0; }

  // Turnos extras (ex.: a arena do pântano faz o veneno durar mais)
  prolongar(turnos: number): void { this._turnos += turnos; }

  // Chamado no início do turno de quem carrega o efeito
  aplicarNoTurno(_portador: Personagem): string | null { return null; }

  // Pode reduzir o dano recebido; devolve o dano que sobra
  absorver(dano: number): number { return dano; }

  passarTurno(): void { this._turnos--; }
  acabou(): boolean { return this._turnos <= 0; }
}

export class Veneno extends Efeito {
  private _dano: number;
  constructor(turnos = 3, dano = 5) { super(turnos); this._dano = dano; }
  get nome(): string { return "Veneno"; }
  get icone(): string { return "☠"; }
  get descricao(): string { return `Perde ${this._dano} de vida por turno.`; }
  aplicarNoTurno(p: Personagem): string {
    const perdido = p.perderVida(this._dano);
    return `${p.nome} sofre ${perdido} de dano do veneno.`;
  }
}

export class Queimadura extends Efeito {
  private _dano: number;
  constructor(turnos = 2, dano = 6) { super(turnos); this._dano = dano; }
  get nome(): string { return "Queimadura"; }
  get icone(): string { return "🔥"; }
  get descricao(): string { return `Perde ${this._dano} de vida por turno.`; }
  aplicarNoTurno(p: Personagem): string {
    const perdido = p.perderVida(this._dano);
    return `${p.nome} queima e perde ${perdido} de vida.`;
  }
}

export class Atordoado extends Efeito {
  constructor(turnos = 1) { super(turnos); }
  get nome(): string { return "Atordoado"; }
  get icone(): string { return "💫"; }
  get descricao(): string { return "Perde o próximo turno."; }
  get impedeAcao(): boolean { return true; }
  aplicarNoTurno(p: Personagem): string { return `${p.nome} está atordoado e perde a vez.`; }
}

export class Escudo extends Efeito {
  private _resto: number;
  constructor(resto = 25, turnos = 3) { super(turnos); this._resto = resto; }
  get nome(): string { return "Escudo"; }
  get icone(): string { return "🛡"; }
  get descricao(): string { return `Absorve até ${this._resto} de dano.`; }
  absorver(dano: number): number {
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
  private _dano: number;
  constructor(turnos = 3, dano = 3) { super(turnos); this._dano = dano; }
  get nome(): string { return "Sangramento"; }
  get icone(): string { return "🩸"; }
  get descricao(): string { return `Perde ${this._dano} de vida por turno, e o sangramento aumenta.`; }
  aplicarNoTurno(p: Personagem): string {
    const perdido = p.perderVida(this._dano);
    this._dano += 2;
    return `${p.nome} sangra e perde ${perdido} de vida.`;
  }
}

// Reduz a velocidade: age mais tarde na rodada
export class Lentidao extends Efeito {
  constructor(turnos = 2) { super(turnos); }
  get nome(): string { return "Lentidão"; }
  get icone(): string { return "🐌"; }
  get descricao(): string { return "Velocidade reduzida em 4: age por último."; }
  get modificadorVelocidade(): number { return -4; }
}

// Bate mais forte, mas apanha mais
export class Furia extends Efeito {
  constructor(turnos = 2) { super(turnos); }
  get nome(): string { return "Fúria"; }
  get icone(): string { return "😡"; }
  get descricao(): string { return "Causa 30% a mais de dano e recebe 20% a mais."; }
  get multiplicadorDano(): number { return 1.3; }
  absorver(dano: number): number { return Math.round(dano * 1.2); }
}

// Impede a habilidade especial
export class Silencio extends Efeito {
  constructor(turnos = 2) { super(turnos); }
  get nome(): string { return "Silêncio"; }
  get icone(): string { return "🔇"; }
  get descricao(): string { return "Não pode usar a habilidade especial."; }
  get impedeHabilidade(): boolean { return true; }
}

// Devolve parte do dano recebido a quem atacou
export class Reflexo extends Efeito {
  constructor(turnos = 2) { super(turnos); }
  get nome(): string { return "Reflexo"; }
  get icone(): string { return "🪞"; }
  get descricao(): string { return "Devolve 30% do dano de cada golpe recebido."; }
  get fracaoRefletida(): number { return 0.3; }
}

// Canção do Bardo: bate mais forte por alguns turnos
export class Inspirado extends Efeito {
  constructor(turnos = 2) { super(turnos); }
  get nome(): string { return "Inspirado"; }
  get icone(): string { return "🎵"; }
  get descricao(): string { return "Causa 30% a mais de dano."; }
  get multiplicadorDano(): number { return 1.3; }
}

// Imagens do Ilusionista: cada uma anula um golpe inteiro
export class Ilusao extends Efeito {
  private _imagens: number;
  constructor(imagens = 2, turnos = 3) { super(turnos); this._imagens = imagens; }
  get nome(): string { return "Ilusão"; }
  get icone(): string { return "🪄"; }
  get imagens(): number { return this._imagens; }
  get descricao(): string { return `${this._imagens} imagem(ns): cada uma anula um golpe inteiro.`; }
  absorver(dano: number): number {
    if (dano <= 0 || this._imagens <= 0) return dano;
    this._imagens--;
    if (this._imagens === 0) this._turnos = 0;
    return 0;
  }
}
