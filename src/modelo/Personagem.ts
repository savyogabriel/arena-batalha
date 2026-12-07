export class Personagem {
  private _id: number;
  private _nome: string;
  private _vida: number;
  private _vidaMaxima: number;
  private _ataque: number;

  constructor(id: number, nome: string, vida: number, ataque: number) {
    this._id = id;
    this._nome = nome;
    this._vida = vida;
    this._vidaMaxima = vida;
    this._ataque = ataque;
  }

  get id(): number { return this._id; }
  get nome(): string { return this._nome; }
  get vida(): number { return this._vida; }
  get vidaMaxima(): number { return this._vidaMaxima; }
  get ataque(): number { return this._ataque; }

  estaVivo(): boolean {
    return this._vida > 0;
  }

  receberDano(dano: number): number {
    this._vida = Math.max(0, this._vida - dano);
    return dano;
  }

  atacar(alvo: Personagem): string {
    const dano = alvo.receberDano(this._ataque);
    return `${this.nome} atacou ${alvo.nome} e causou ${dano} de dano.`;
  }
}
