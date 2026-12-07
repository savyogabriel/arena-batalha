import { EnergiaInsuficienteError, JogadorDerrotadoError } from "./Erros.js";

export class Personagem {
  private _id: number;
  private _nome: string;
  private _vida: number;
  private _vidaMaxima: number;
  private _ataque: number;
  private _energia: number;

  constructor(id: number, nome: string, vida: number, ataque: number) {
    this._id = id;
    this._nome = nome;
    this._vida = vida;
    this._vidaMaxima = vida;
    this._ataque = ataque;
    this._energia = 30;
  }

  get id(): number { return this._id; }
  get nome(): string { return this._nome; }
  get vida(): number { return this._vida; }
  get vidaMaxima(): number { return this._vidaMaxima; }
  get ataque(): number { return this._ataque; }
  get energia(): number { return this._energia; }

  get classe(): string { return "Personagem"; }
  get descricaoHabilidade(): string { return "Sem habilidade especial."; }
  get custoHabilidade(): number { return 10; }
  get habilidadeEmAliado(): boolean { return false; }

  // Cópia independente, para lutar sem alterar o personagem cadastrado
  clonar(): this {
    return Object.assign(Object.create(Object.getPrototypeOf(this)), this);
  }

  restaurar(): void {
    this._vida = this._vidaMaxima;
    this._energia = 30;
  }

  estaVivo(): boolean {
    return this._vida > 0;
  }

  receberDano(dano: number): number {
    this._vida = Math.max(0, this._vida - dano);
    return dano;
  }

  curar(valor: number): number {
    const antes = this._vida;
    this._vida = Math.min(this._vidaMaxima, this._vida + valor);
    return this._vida - antes;
  }

  atacar(alvo: Personagem): string {
    this.verificarSeVivo();
    this._energia = Math.min(100, this._energia + 10);
    const dano = alvo.receberDano(this._ataque);
    return `${this.nome} atacou ${alvo.nome} e causou ${dano} de dano.`;
  }

  // Gasta energia e chama o efeito, que cada classe filha sobrescreve
  usarHabilidade(alvo: Personagem): string {
    this.verificarSeVivo();
    if (this._energia < this.custoHabilidade) {
      throw new EnergiaInsuficienteError(this.nome, this.custoHabilidade);
    }
    this._energia -= this.custoHabilidade;
    return this.efeitoHabilidade(alvo);
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    return this.atacar(alvo);
  }

  private verificarSeVivo(): void {
    if (!this.estaVivo()) {
      throw new JogadorDerrotadoError(this.nome);
    }
  }
}
