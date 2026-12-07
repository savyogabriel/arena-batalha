import { EnergiaInsuficienteError, JogadorDerrotadoError, EquipamentoInvalidoError } from "./Erros.js";
import { Efeito } from "./Efeitos.js";
import { Equipavel, MAX_EQUIPAMENTOS } from "./Equipamento.js";

export class Personagem {
  private _id: number;
  private _nome: string;
  private _vida: number;
  private _vidaMaxima: number;
  private _ataque: number;
  private _energia: number;
  private _defendendo = false;
  private _efeitos: Efeito[] = [];
  private _equipamentos: Equipavel[] = [];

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
  get energia(): number { return this._energia; }
  get defendendo(): boolean { return this._defendendo; }
  get efeitos(): Efeito[] { return this._efeitos; }
  get equipamentos(): Equipavel[] { return this._equipamentos; }

  // Os atributos somam os bônus dos equipamentos
  get vidaMaxima(): number {
    let total = this._vidaMaxima;
    for (const item of this._equipamentos) total += item.bonusVida;
    return total;
  }

  get ataque(): number {
    let total = this._ataque;
    for (const item of this._equipamentos) total += item.bonusAtaque;
    return total;
  }

  get defesa(): number {
    let total = 0;
    for (const item of this._equipamentos) total += item.bonusDefesa;
    return total;
  }

  get classe(): string { return "Personagem"; }
  get descricaoHabilidade(): string { return "Sem habilidade especial."; }
  get custoHabilidade(): number { return 10; }
  get habilidadeEmAliado(): boolean { return false; }

  // Cópia independente, para lutar sem alterar o personagem cadastrado
  clonar(): this {
    const copia = Object.assign(Object.create(Object.getPrototypeOf(this)), this);
    copia._efeitos = [];
    copia._equipamentos = [...this._equipamentos];
    return copia;
  }

  // Deixa pronto para uma nova batalha
  restaurar(): void {
    this._vida = this.vidaMaxima;
    this._energia = 30;
    this._defendendo = false;
    this._efeitos = [];
  }

  estaVivo(): boolean {
    return this._vida > 0;
  }

  // Dano de golpe: desconta a defesa, a postura de defesa e o escudo
  receberDano(dano: number): number {
    let valor = dano - this.defesa;
    if (valor < 0) valor = 0;
    if (this._defendendo) valor = Math.floor(valor / 2); // metade, arredondada para baixo
    for (const efeito of this._efeitos) {
      valor = efeito.absorver(valor);
    }
    this.removerEfeitosAcabados();
    return this.perderVida(valor);
  }

  // Dano direto (veneno, queimadura): ignora defesa e escudo
  perderVida(valor: number): number {
    if (valor > this._vida) valor = this._vida;
    this._vida -= valor;
    return valor;
  }

  curar(valor: number): number {
    if (!this.estaVivo()) return 0;
    const falta = this.vidaMaxima - this._vida;
    if (valor > falta) valor = falta;
    this._vida += valor;
    return valor;
  }

  recarregarEnergia(valor: number): void {
    this._energia += valor;
    if (this._energia > 100) this._energia = 100;
    if (this._energia < 0) this._energia = 0;
  }

  adicionarEfeito(efeito: Efeito): void {
    // o mesmo efeito não acumula: o novo substitui o antigo
    this._efeitos = this._efeitos.filter(e => e.nome !== efeito.nome);
    this._efeitos.push(efeito);
  }

  temEfeito(nome: string): boolean {
    return this._efeitos.some(e => e.nome === nome);
  }

  // Início do turno: sai da defesa e aplica os efeitos
  iniciarTurno(): { mensagens: string[]; podeAgir: boolean } {
    this._defendendo = false;
    const mensagens: string[] = [];
    let podeAgir = true;
    for (const efeito of this._efeitos) {
      if (!this.estaVivo()) break;
      const mensagem = efeito.aplicarNoTurno(this);
      if (mensagem) mensagens.push(mensagem);
      if (efeito.impedeAcao) podeAgir = false;
      efeito.passarTurno();
    }
    this.removerEfeitosAcabados();
    if (!this.estaVivo()) {
      mensagens.push(`${this.nome} caiu!`);
      podeAgir = false;
    }
    return { mensagens, podeAgir };
  }

  atacar(alvo: Personagem): string {
    this.verificarSeVivo();
    this.recarregarEnergia(10);
    return this.golpear(alvo);
  }

  // O golpe do ataque normal: classes filhas podem mudar o dano (ex.: crítico do Arqueiro)
  protected golpear(alvo: Personagem): string {
    const dano = alvo.receberDano(this.ataque);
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

  // Recebe metade do dano até o próximo turno e recupera energia
  defender(): string {
    this.verificarSeVivo();
    this._defendendo = true;
    this.recarregarEnergia(15);
    return `${this.nome} se defende e recupera energia.`;
  }

  // Aliado que esta classe quer ajudar com a habilidade (só para quem age em aliado)
  alvoDeApoio(_aliados: Personagem[]): Personagem | null {
    return null;
  }

  equipar(item: Equipavel): void {
    if (this._equipamentos.some(e => e.nome === item.nome)) {
      throw new EquipamentoInvalidoError(`${this.nome} já usa ${item.nome}.`);
    }
    if (this._equipamentos.length >= MAX_EQUIPAMENTOS) {
      throw new EquipamentoInvalidoError(`${this.nome} já usa ${MAX_EQUIPAMENTOS} equipamentos. Remova um antes.`);
    }
    this._equipamentos.push(item);
    this._vida = this.vidaMaxima;
  }

  desequipar(nome: string): void {
    this._equipamentos = this._equipamentos.filter(e => e.nome !== nome);
    if (this._vida > this.vidaMaxima) this._vida = this.vidaMaxima;
  }

  private removerEfeitosAcabados(): void {
    this._efeitos = this._efeitos.filter(e => !e.acabou());
  }

  protected verificarSeVivo(): void {
    if (!this.estaVivo()) {
      throw new JogadorDerrotadoError(this.nome);
    }
  }
}
