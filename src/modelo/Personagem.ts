import {
  EnergiaInsuficienteError, JogadorDerrotadoError, EquipamentoInvalidoError,
  HabilidadeBloqueadaError, UltimateIndisponivelError, TalentoInvalidoError,
} from "./Erros.js";
import { Passivas, somarPassivas, talentoPorId, NIVEIS_DE_TALENTO } from "./Talentos.js";
import { Efeito } from "./Efeitos.js";
import { Equipavel, MAX_EQUIPAMENTOS } from "./Equipamento.js";
import { multiplicadorVantagem } from "./Vantagens.js";

// Bônus temporário de batalha (sinergias de equipe, andares da torre)
export type Bonus = { ataque?: number; vida?: number; defesa?: number; velocidade?: number };

// Números da luta, usados nas estatísticas e nas conquistas
export type Estatisticas = {
  danoCausado: number;
  danoRecebido: number;
  curaFeita: number;
  curaRecebida: number;
  criticos: number;
  esquivas: number;
  maiorGolpe: number;
  esquivasSeguidas: number;
  maxEsquivasSeguidas: number;
  ultimates: number;
  combos: number;
};

function novasEstatisticas(): Estatisticas {
  return {
    danoCausado: 0, danoRecebido: 0, curaFeita: 0, curaRecebida: 0, criticos: 0, esquivas: 0,
    maiorGolpe: 0, esquivasSeguidas: 0, maxEsquivasSeguidas: 0, ultimates: 0, combos: 0,
  };
}

// Modificadores que a arena aplica em quem luta nela
export type ModificadoresArena = { multiplicadorCura: number; turnosExtraVeneno: number };

export const CARGA_ULTIMATE = 100;
export const VIDA_POR_NIVEL = 8;
export const ATAQUE_POR_NIVEL = 2;
export const ENERGIA_INICIAL = 30;
export const NIVEL_MAXIMO = 10; // usado no duelo livre: todos lutam no auge

// Posição na formação (modo equipes): quem está atrás sofre menos de golpes corpo a corpo
export type Linha = "frente" | "tras";
export const CLASSES_A_DISTANCIA = ["Mago", "Arqueiro", "Curandeiro", "Necromante", "Bardo", "Ilusionista"];

export class Personagem {
  private _id: number;
  private _nome: string;
  private _vida: number;
  private _vidaMaxima: number;
  private _ataque: number;
  private _velocidade: number;
  private _energia: number;
  private _defendendo = false;
  private _efeitos: Efeito[] = [];
  private _equipamentos: Equipavel[] = [];
  private _bonus: Required<Bonus> = { ataque: 0, vida: 0, defesa: 0, velocidade: 0 };
  private _nivel = 1;
  private _xp = 0;
  private _carga = 0;
  private _ultimateUsada = false;
  private _stats: Estatisticas = novasEstatisticas();
  private _arena: ModificadoresArena = { multiplicadorCura: 1, turnosExtraVeneno: 0 };
  private _talentos: string[] = [];
  private _linha: Linha | null = null;
  private _multiplicadorTemporario = 1; // aplicado só durante uma ação (posicionamento)

  constructor(id: number, nome: string, vida: number, ataque: number, velocidade = 5) {
    this._id = id;
    this._nome = nome;
    this._vida = vida;
    this._vidaMaxima = vida;
    this._ataque = ataque;
    this._velocidade = velocidade;
    this._energia = ENERGIA_INICIAL;
  }

  get id(): number { return this._id; }
  get nome(): string { return this._nome; }
  get vida(): number { return this._vida; }
  get energia(): number { return this._energia; }
  get defendendo(): boolean { return this._defendendo; }
  get efeitos(): Efeito[] { return this._efeitos; }
  get equipamentos(): Equipavel[] { return this._equipamentos; }
  get nivel(): number { return this._nivel; }
  get xp(): number { return this._xp; }
  get xpParaProximoNivel(): number { return this._nivel * 100; }
  get carga(): number { return this._carga; }
  get ultimateUsada(): boolean { return this._ultimateUsada; }
  get ultimatePronta(): boolean { return this._carga >= CARGA_ULTIMATE && !this._ultimateUsada; }
  get estatisticas(): Estatisticas { return this._stats; }
  get talentos(): string[] { return [...this._talentos]; }
  get aDistancia(): boolean { return CLASSES_A_DISTANCIA.includes(this.classe); }
  get linha(): Linha { return this._linha ?? (this.aDistancia ? "tras" : "frente"); }
  set linha(l: Linha) { this._linha = l; }

  // Talentos escolhidos + passivas dos itens (ex.: lendários)
  get passivas(): Required<Passivas> {
    const lista: Passivas[] = [];
    for (const id of this._talentos) {
      const t = talentoPorId(id);
      if (t) lista.push(t.passiva);
    }
    for (const item of this._equipamentos) if (item.passiva) lista.push(item.passiva);
    return somarPassivas(lista);
  }

  // Níveis de talento já alcançados e ainda sem escolha
  talentosPendentes(): number[] {
    return NIVEIS_DE_TALENTO.filter(n => this._nivel >= n && !this._talentos.some(id => talentoPorId(id)?.nivel === n));
  }

  escolherTalento(id: string): void {
    const t = talentoPorId(id);
    if (!t) throw new TalentoInvalidoError(`não existe o talento "${id}".`);
    if (this._nivel < t.nivel) throw new TalentoInvalidoError(`${t.nome} exige nível ${t.nivel}.`);
    if (this._talentos.some(x => talentoPorId(x)?.nivel === t.nivel)) {
      throw new TalentoInvalidoError(`${this.nome} já escolheu o talento do nível ${t.nivel}.`);
    }
    this._talentos.push(id);
    this._vida = this.vidaMaxima;
  }

  // Os atributos somam os bônus dos equipamentos e da batalha
  get vidaMaxima(): number {
    let total = this._vidaMaxima + this._bonus.vida + this.passivas.vida;
    for (const item of this._equipamentos) total += item.bonusVida;
    return total;
  }

  get ataque(): number {
    let total = this._ataque + this._bonus.ataque + this.passivas.ataque;
    for (const item of this._equipamentos) total += item.bonusAtaque;
    return total;
  }

  get defesa(): number {
    let total = this._bonus.defesa + this.passivas.defesa;
    for (const item of this._equipamentos) total += item.bonusDefesa;
    return total;
  }

  get velocidade(): number {
    let total = this._velocidade + this._bonus.velocidade + this.passivas.velocidade;
    for (const item of this._equipamentos) total += item.bonusVelocidade ?? 0;
    for (const efeito of this._efeitos) total += efeito.modificadorVelocidade;
    return total;
  }

  get classe(): string { return "Personagem"; }
  get descricaoHabilidade(): string { return "Sem habilidade especial."; }
  get descricaoUltimate(): string { return "Golpe supremo: 3x o ataque, uma vez por luta."; }
  get custoHabilidade(): number { return 10; }
  get habilidadeEmAliado(): boolean { return false; }
  get silenciado(): boolean { return this._efeitos.some(e => e.impedeHabilidade); }

  // A IA e a interface consultam antes de tentar a habilidade
  podeUsarHabilidade(): boolean {
    return this._energia >= this.custoHabilidade && !this.silenciado;
  }

  // Cópia independente, para lutar sem alterar o personagem cadastrado
  clonar(): this {
    const copia = Object.assign(Object.create(Object.getPrototypeOf(this)), this);
    copia._efeitos = [];
    copia._equipamentos = [...this._equipamentos];
    copia._bonus = { ...this._bonus };
    copia._stats = novasEstatisticas();
    copia._arena = { ...this._arena };
    copia._talentos = [...this._talentos];
    return copia;
  }

  // Deixa pronto para uma nova batalha
  restaurar(): void {
    this._bonus = { ataque: 0, vida: 0, defesa: 0, velocidade: 0 };
    this._vida = this.vidaMaxima;
    this._energia = ENERGIA_INICIAL + this.passivas.energiaInicial;
    this._defendendo = false;
    this._efeitos = [];
    this._carga = 0;
    this._ultimateUsada = false;
    this._stats = novasEstatisticas();
    this._arena = { multiplicadorCura: 1, turnosExtraVeneno: 0 };
  }

  // Volta à vida cheia entre lutas (torneio), mantendo as estatísticas
  recuperarTudo(): void {
    this._vida = this.vidaMaxima;
    this._energia = ENERGIA_INICIAL + this.passivas.energiaInicial;
    this._defendendo = false;
    this._efeitos = [];
  }

  // Campanha: a vida que sobrou da luta anterior
  definirVida(v: number): void {
    this._vida = Math.max(1, Math.min(Math.round(v), this.vidaMaxima));
  }

  // Regras especiais (desafio diário): começa com a ultimate cheia
  encherUltimate(): void {
    if (!this._ultimateUsada) this._carga = CARGA_ULTIMATE;
  }

  // Multiplica o próximo golpe (ex.: alvo protegido na linha de trás). Volta a 1 depois.
  definirMultiplicadorTemporario(m: number): void {
    this._multiplicadorTemporario = m;
  }

  receberBonus(bonus: Bonus): void {
    this._bonus.ataque += bonus.ataque ?? 0;
    this._bonus.vida += bonus.vida ?? 0;
    this._bonus.defesa += bonus.defesa ?? 0;
    this._bonus.velocidade += bonus.velocidade ?? 0;
    this._vida = this.vidaMaxima;
  }

  definirArena(modificadores: ModificadoresArena): void {
    this._arena = { ...modificadores };
  }

  estaVivo(): boolean {
    return this._vida > 0;
  }

  // ---------- Progressão ----------

  // Devolve quantos níveis subiu
  ganharXp(quantia: number): number {
    let niveis = 0;
    this._xp += Math.max(0, Math.floor(quantia));
    while (this._xp >= this.xpParaProximoNivel) {
      this._xp -= this.xpParaProximoNivel;
      this.subirNivel();
      niveis++;
    }
    return niveis;
  }

  subirNivel(): void {
    this._nivel++;
    this._vidaMaxima += VIDA_POR_NIVEL;
    this._ataque += ATAQUE_POR_NIVEL;
    this._vida = this.vidaMaxima;
  }

  // Usado ao carregar um personagem salvo
  definirProgresso(nivel: number, xp: number, talentos: string[] = []): void {
    while (this._nivel < nivel) this.subirNivel();
    this._xp = Math.max(0, xp);
    for (const id of talentos) {
      try { this.escolherTalento(id); } catch { /* talento inválido no save: ignora */ }
    }
  }

  // ---------- Dano e cura ----------

  // Todo golpe passa por aqui: vantagem de classe, fúria, reflexo e estatísticas
  protected causarDano(alvo: Personagem, valor: number, critico = false): number {
    let bruto = valor * multiplicadorVantagem(this.classe, alvo.classe);
    for (const efeito of this._efeitos) bruto *= efeito.multiplicadorDano;
    bruto *= this._multiplicadorTemporario;
    const dano = alvo.receberDano(Math.round(bruto));
    const roubo = this.passivas.rouboVida;
    if (roubo > 0 && dano > 0) this.curar(Math.floor(dano * roubo));
    this._stats.danoCausado += dano;
    if (dano > this._stats.maiorGolpe) this._stats.maiorGolpe = dano;
    if (critico) this._stats.criticos++;
    this.carregar(Math.floor(dano / 2));
    let fracao = 0;
    for (const efeito of alvo.efeitos) fracao = Math.max(fracao, efeito.fracaoRefletida);
    const refletido = Math.floor(dano * fracao);
    if (refletido > 0 && this.estaVivo()) this.perderVida(refletido);
    return dano;
  }

  // Dano de golpe: desconta a defesa, a postura de defesa e o escudo
  receberDano(dano: number): number {
    // A defesa nunca bloqueia mais que metade do golpe
    let valor = Math.max(dano - this.defesa, Math.ceil(dano / 2));
    if (valor < 0) valor = 0;
    if (this._defendendo) valor = Math.floor(valor / 2); // metade, arredondada para baixo
    for (const efeito of this._efeitos) {
      valor = efeito.absorver(valor);
    }
    this.removerEfeitosAcabados();
    this._stats.esquivasSeguidas = 0;
    return this.perderVida(valor);
  }

  // Esquivas são anotadas por quem esquiva (Ninja)
  protected registrarEsquiva(): void {
    this._stats.esquivas++;
    this._stats.esquivasSeguidas++;
    if (this._stats.esquivasSeguidas > this._stats.maxEsquivasSeguidas) {
      this._stats.maxEsquivasSeguidas = this._stats.esquivasSeguidas;
    }
  }

  // Dano direto (veneno, queimadura): ignora defesa e escudo
  perderVida(valor: number): number {
    if (valor > this._vida) valor = this._vida;
    this._vida -= valor;
    this._stats.danoRecebido += valor;
    this.carregar(Math.floor(valor / 2));
    return valor;
  }

  curar(valor: number): number {
    if (!this.estaVivo()) return 0;
    valor = Math.round(valor * this._arena.multiplicadorCura);
    const falta = this.vidaMaxima - this._vida;
    if (valor > falta) valor = falta;
    this._vida += valor;
    this._stats.curaRecebida += valor;
    return valor;
  }

  // Cura em outro personagem, contando para quem curou
  protected curarAliado(aliado: Personagem, valor: number): number {
    const curado = aliado.curar(valor);
    this._stats.curaFeita += curado;
    return curado;
  }

  recarregarEnergia(valor: number): void {
    this._energia += valor;
    if (this._energia > 100) this._energia = 100;
    if (this._energia < 0) this._energia = 0;
  }

  private carregar(valor: number): void {
    if (this._ultimateUsada) return;
    this._carga = Math.min(CARGA_ULTIMATE, this._carga + valor);
  }

  // ---------- Efeitos ----------

  adicionarEfeito(efeito: Efeito): void {
    if (efeito.nome === "Veneno" && this._arena.turnosExtraVeneno) efeito.prolongar(this._arena.turnosExtraVeneno);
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
    const regen = this.passivas.regeneracao;
    if (regen > 0 && this.estaVivo()) {
      const curado = this.curar(regen);
      if (curado > 0) mensagens.push(`${this.nome} regenera ${curado} de vida.`);
    }
    if (!this.estaVivo()) {
      mensagens.push(`${this.nome} caiu!`);
      podeAgir = false;
    }
    return { mensagens, podeAgir };
  }

  // ---------- Ações ----------

  atacar(alvo: Personagem): string {
    this.verificarSeVivo();
    this.recarregarEnergia(10);
    return this.golpear(alvo);
  }

  // O golpe do ataque normal: classes filhas podem mudar o dano (ex.: crítico do Arqueiro)
  protected golpear(alvo: Personagem): string {
    const dano = this.causarDano(alvo, this.ataque);
    return `${this.nome} atacou ${alvo.nome} e causou ${dano} de dano.`;
  }

  // Gasta energia e chama o efeito, que cada classe filha sobrescreve
  usarHabilidade(alvo: Personagem): string {
    this.verificarSeVivo();
    if (this.silenciado) {
      throw new HabilidadeBloqueadaError(this.nome);
    }
    if (this._energia < this.custoHabilidade) {
      throw new EnergiaInsuficienteError(this.nome, this.custoHabilidade);
    }
    this._energia -= this.custoHabilidade;
    return this.efeitoHabilidade(alvo);
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    return this.atacar(alvo);
  }

  // Golpe que carrega com o dano causado e recebido; uma vez por luta
  usarUltimate(alvo: Personagem): string {
    this.verificarSeVivo();
    if (!this.ultimatePronta) {
      throw new UltimateIndisponivelError(this.nome);
    }
    this._ultimateUsada = true;
    this._carga = 0;
    this._stats.ultimates++;
    return this.efeitoUltimate(alvo);
  }

  protected efeitoUltimate(alvo: Personagem): string {
    const dano = this.causarDano(alvo, this.ataque * 3);
    return `${this.nome} soltou o GOLPE SUPREMO em ${alvo.nome}: ${dano} de dano!`;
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
