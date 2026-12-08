import { Personagem } from "../Personagem.js";
import { EnergiaInsuficienteError, HabilidadeBloqueadaError } from "../Erros.js";
import { Estrategia, Decisao, IAAgressiva, TipoAcao } from "../Estrategias.js";
import { Arena, ARENAS } from "../Arenas.js";
import { aplicarCombo } from "../Combos.js";
import { BatalhaInvalidaError } from "../Erros.js";

// Ação gravada do jogador, para refazer a luta a partir de um link
export type DecisaoGravada = { tipo: TipoAcao | "arena"; alvo: number };
// Multiplicador do golpe corpo a corpo em quem está protegido na linha de trás
export const PROTECAO_RETAGUARDA = 0.6;

export abstract class Batalha {
  private _log: string[] = [];
  private _rodada: number = 0;
  private _estrategia: Estrategia = new IAAgressiva();
  private _arena: Arena = ARENAS[0];
  private _participantes: Personagem[];
  private _controlados = new Set<Personagem>();
  private _fila: Personagem[] = []; // quem ainda age nesta rodada, na ordem de velocidade
  private _turnoIniciado = false; // os efeitos do primeiro da fila já foram aplicados
  private _fimAnunciado = false;
  private _historicoVida = new Map<Personagem, number[]>();
  private _estrategiasProprias = new Map<Personagem, Estrategia>();
  private _intencoes = new Map<Personagem, Decisao>();
  private _decisoes: DecisaoGravada[] = [];
  private _ultimoPoderArena = -Infinity;
  static readonly LIMITE_RODADAS = 100;

  constructor(participantes: Personagem[]) {
    participantes.forEach(p => p.restaurar());
    this._participantes = participantes;
    participantes.forEach(p => this._historicoVida.set(p, [p.vida]));
  }

  get log(): string[] { return this._log; }
  get rodada(): number { return this._rodada; }
  get estrategia(): Estrategia { return this._estrategia; }
  set estrategia(e: Estrategia) { this._estrategia = e; }
  get arena(): Arena { return this._arena; }
  get participantes(): Personagem[] { return this._participantes; }
  get limiteRodadas(): number { return Batalha.LIMITE_RODADAS; }
  get decisoesGravadas(): DecisaoGravada[] { return [...this._decisoes]; }
  // Só o modo equipes usa linha de frente e retaguarda
  get usaFormacao(): boolean { return false; }

  // ---------- IA por personagem (personalidades) ----------

  definirEstrategia(p: Personagem, e: Estrategia): void {
    this._estrategiasProprias.set(p, e);
  }

  estrategiaDe(p: Personagem): Estrategia {
    return this._estrategiasProprias.get(p) ?? this._estrategia;
  }

  // O que a IA pretende fazer nesta rodada (null se ainda não decidiu ou é o jogador)
  intencao(p: Personagem): Decisao | null {
    return this._intencoes.get(p) ?? null;
  }

  // Índice do lado do personagem (0 = lado A); -1 se não está lutando agora
  indiceLado(p: Personagem): number {
    return this.lados().findIndex(l => l.includes(p));
  }

  // ---------- Poder da arena (só o jogador usa; não gasta o turno) ----------

  poderArenaPronto(): boolean {
    const poder = this._arena.poder;
    return !!poder && !!this.vezDoJogador() && this._rodada - this._ultimoPoderArena >= poder.recarga;
  }

  rodadasParaPoderArena(): number {
    const poder = this._arena.poder;
    if (!poder) return Infinity;
    return Math.max(0, poder.recarga - (this._rodada - this._ultimoPoderArena));
  }

  usarPoderArena(alvo: Personagem): string[] {
    const poder = this._arena.poder;
    const p = this.vezDoJogador();
    if (!poder || !p) throw new BatalhaInvalidaError("o poder da arena só pode ser usado na sua vez.");
    if (!this.poderArenaPronto()) throw new BatalhaInvalidaError(`o poder da arena recarrega em ${this.rodadasParaPoderArena()} rodada(s).`);
    const validos = poder.alvo === "aliado" ? this.aliadosDe(p) : this.inimigosVivosDe(p);
    if (!validos.includes(alvo)) throw new BatalhaInvalidaError(`${poder.nome} precisa de um ${poder.alvo} vivo.`);
    this._ultimoPoderArena = this._rodada;
    this._decisoes.push({ tipo: "arena", alvo: alvo.id });
    const mensagens = [poder.usar(alvo)];
    this.depoisDaAcao(mensagens);
    this.registrar(mensagens);
    return mensagens;
  }

  // A arena vale para todos os participantes
  set arena(a: Arena) {
    this._arena = a;
    this._participantes.forEach(p => p.definirArena({ multiplicadorCura: a.multiplicadorCura, turnosExtraVeneno: a.turnosExtraVeneno }));
  }

  // Vida de cada um ao fim de cada rodada (a primeira é antes de começar)
  historicoVida(p: Personagem): number[] {
    return this._historicoVida.get(p) ?? [];
  }

  abstract get nome(): string;
  // Os lados que estão lutando agora
  protected abstract lados(): Personagem[][];

  // ---------- Jogador humano ----------

  controlar(p: Personagem): void {
    this._controlados.add(p);
  }

  controlado(p: Personagem): boolean {
    return this._controlados.has(p);
  }

  // Quem o jogador precisa comandar agora (null se a IA pode seguir)
  vezDoJogador(): Personagem | null {
    if (this.terminou()) return null;
    const p = this._fila[0];
    return p && this._turnoIniciado && this._controlados.has(p) ? p : null;
  }

  aliadosDe(p: Personagem): Personagem[] {
    return this.vivos(this.lados().find(lado => lado.includes(p)) ?? [p]);
  }

  inimigosVivosDe(p: Personagem): Personagem[] {
    return this.vivos(this.inimigosDe(p));
  }

  // ---------- Fim ----------

  // Ninguém consegue derrotar ninguém: a batalha acaba empatada no limite de rodadas
  empatou(): boolean {
    return this._rodada >= this.limiteRodadas && !this.acabouPorDerrota();
  }

  terminou(): boolean {
    return this.acabouPorDerrota() || (this._rodada >= this.limiteRodadas && this._fila.length === 0);
  }

  protected acabouPorDerrota(): boolean {
    return this.lados().filter(lado => this.vivos(lado).length > 0).length < 2;
  }

  vencedores(): Personagem[] {
    if (!this.acabouPorDerrota()) return [];
    const lado = this.lados().find(l => this.vivos(l).length > 0);
    return lado ? this.vivos(lado) : [];
  }

  // ---------- Rodadas ----------

  // Ordem de ação: mais rápido primeiro; empate mantém a ordem dos lados
  protected ordem(): Personagem[] {
    return this.lados().flat()
      .map((p, i) => ({ p, i }))
      .sort((a, b) => b.p.velocidade - a.p.velocidade || a.i - b.i)
      .map(x => x.p);
  }

  // Termina a rodada atual (ou joga uma nova). Para antes se for a vez do jogador.
  proximaRodada(decisaoJogador?: Decisao): string[] {
    const mensagens: string[] = [];
    if (this._fila.length === 0) this.comecarRodada(mensagens);
    this.processarFila(mensagens, decisaoJogador);
    this.registrar(mensagens);
    return mensagens;
  }

  // Joga até o fim, ou até precisar do jogador
  lutarAteOFim(): string[] {
    const mensagens: string[] = [];
    while (!this.terminou() && !this.vezDoJogador()) {
      const antes = mensagens.length;
      mensagens.push(...this.proximaRodada());
      if (mensagens.length === antes && !this._fila.length) break;
    }
    return mensagens;
  }

  private comecarRodada(mensagens: string[]): void {
    if (this.terminou()) return;
    this._rodada++;
    mensagens.push(`--- Rodada ${this._rodada} ---`);
    mensagens.push(...this._arena.aoIniciarRodada(this._rodada, this.vivos(this.lados().flat())));
    this._fila = this.ordem();
    this._turnoIniciado = false;
    this.preverIntencoes();
  }

  // A IA decide no começo da rodada; a interface mostra a intenção de cada inimigo
  private preverIntencoes(): void {
    this._intencoes.clear();
    for (const p of this._fila) {
      if (this._controlados.has(p) || !p.estaVivo()) continue;
      const inimigos = this.inimigosVivosDe(p);
      if (inimigos.length) this._intencoes.set(p, this.estrategiaDe(p).decidir(p, this.aliadosDe(p), inimigos));
    }
  }

  // A intenção ainda vale se o alvo segue vivo e do lado certo
  private decisaoDaIA(p: Personagem, inimigos: Personagem[]): Decisao {
    const prevista = this._intencoes.get(p);
    this._intencoes.delete(p);
    // Silenciado ou sem energia depois da previsão: decide de novo
    if (prevista && !(prevista.tipo === "habilidade" && !p.podeUsarHabilidade()) && !(prevista.tipo === "ultimate" && !p.ultimatePronta)) {
      const alvoOk = prevista.tipo === "defender"
        || (prevista.tipo === "habilidade" && p.habilidadeEmAliado ? prevista.alvo.estaVivo() && this.aliadosDe(p).includes(prevista.alvo) : inimigos.includes(prevista.alvo));
      if (alvoOk) return prevista;
    }
    return this.estrategiaDe(p).decidir(p, this.aliadosDe(p), inimigos);
  }

  private processarFila(mensagens: string[], decisaoJogador?: Decisao): void {
    while (this._fila.length && !this.acabouPorDerrota()) {
      const personagem = this._fila[0];
      const inimigos = this.inimigosVivosDe(personagem);
      if (!personagem.estaVivo() || inimigos.length === 0 || !this.lados().some(l => l.includes(personagem))) {
        this.encerrarTurno();
        continue;
      }
      if (!this._turnoIniciado) {
        // Início do turno: efeitos como veneno e atordoamento
        const inicio = personagem.iniciarTurno();
        mensagens.push(...inicio.mensagens);
        this._turnoIniciado = true;
        if (!inicio.podeAgir) {
          this.depoisDaAcao(mensagens);
          this.encerrarTurno();
          continue;
        }
      }
      let decisao: Decisao;
      if (this._controlados.has(personagem)) {
        if (!decisaoJogador) return; // espera o jogador
        decisao = decisaoJogador;
        decisaoJogador = undefined;
        // erro do jogador não gasta o turno: a interface mostra e ele escolhe de novo
        mensagens.push(...this.executar(personagem, decisao));
        this._decisoes.push({ tipo: decisao.tipo, alvo: decisao.alvo.id });
      } else {
        decisao = this.decisaoDaIA(personagem, inimigos);
        try {
          mensagens.push(...this.executar(personagem, decisao));
        } catch (erro) {
          // A IA errou: tentou a habilidade sem energia (ou silenciada) e perde a vez
          if (!(erro instanceof EnergiaInsuficienteError || erro instanceof HabilidadeBloqueadaError)) throw erro;
          const motivo = erro instanceof EnergiaInsuficienteError ? "sem energia" : "silenciado";
          mensagens.push(`${personagem.nome} tentou usar a habilidade ${motivo} e perdeu a vez! (${erro.message})`);
        }
      }
      this.depoisDaAcao(mensagens);
      this.encerrarTurno();
    }
    if (this.acabouPorDerrota() && this._fila.length) {
      this._fila = [];
      this.guardarVidas();
    }
  }

  private guardarVidas(): void {
    for (const [p, vidas] of this._historicoVida) vidas.push(p.vida);
  }

  private encerrarTurno(): void {
    this._fila.shift();
    this._turnoIniciado = false;
    if (this._fila.length === 0) this.guardarVidas();
  }

  protected registrar(mensagens: string[]): void {
    if (this.terminou() && !this._fimAnunciado) {
      this._fimAnunciado = true;
      if (this.empatou()) {
        mensagens.push(`Fim! Empate após ${this.limiteRodadas} rodadas: ninguém conseguiu vencer.`);
      } else {
        mensagens.push(`Fim! Vencedor(es): ${this.vencedores().map(p => p.nome).join(", ")}`);
      }
    }
    this._log.push(...mensagens);
  }

  // Ponto de extensão: a Sobrevivência troca de inimigo aqui
  protected depoisDaAcao(_mensagens: string[]): void {}

  protected vivos(lista: Personagem[]): Personagem[] {
    return lista.filter(p => p.estaVivo());
  }

  // Junta os personagens de todos os outros lados
  private inimigosDe(p: Personagem): Personagem[] {
    return this.lados().filter(lado => !lado.includes(p)).flat();
  }

  // Alvo na retaguarda, com um aliado vivo na frente, sofre menos de golpe corpo a corpo
  protegidoNaRetaguarda(autor: Personagem, alvo: Personagem): boolean {
    if (!this.usaFormacao || autor.aDistancia || alvo.linha !== "tras") return false;
    const lado = this.lados().find(l => l.includes(alvo)) ?? [];
    return lado.some(q => q !== alvo && q.estaVivo() && q.linha === "frente");
  }

  private executar(p: Personagem, d: Decisao): string[] {
    if (d.tipo === "defender") return [p.defender()];
    const emInimigo = !(d.tipo === "habilidade" && p.habilidadeEmAliado);
    const protegido = emInimigo && this.protegidoNaRetaguarda(p, d.alvo);
    const efeitosAntes = d.alvo.efeitos.map(e => e.nome);
    if (protegido) p.definirMultiplicadorTemporario(PROTECAO_RETAGUARDA);
    let mensagem: string;
    try {
      if (d.tipo === "habilidade") mensagem = p.usarHabilidade(d.alvo);
      else if (d.tipo === "ultimate") mensagem = p.usarUltimate(d.alvo);
      else mensagem = p.atacar(d.alvo);
    } finally {
      p.definirMultiplicadorTemporario(1);
    }
    const mensagens = [protegido ? `${mensagem} (${d.alvo.nome} estava protegido na retaguarda)` : mensagem];
    if (d.tipo === "habilidade" && emInimigo) {
      const combo = aplicarCombo(p, d.alvo, efeitosAntes);
      if (combo) { mensagens.push(combo); p.estatisticas.combos++; }
    }
    return mensagens;
  }
}
