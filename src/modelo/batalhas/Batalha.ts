import { Personagem } from "../Personagem.js";
import { EnergiaInsuficienteError, HabilidadeBloqueadaError } from "../Erros.js";
import { Estrategia, Decisao, IAAgressiva } from "../Estrategias.js";
import { Arena, ARENAS } from "../Arenas.js";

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
        mensagens.push(this.executar(personagem, decisao));
      } else {
        decisao = this._estrategia.decidir(personagem, this.aliadosDe(personagem), inimigos);
        try {
          mensagens.push(this.executar(personagem, decisao));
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

  private registrar(mensagens: string[]): void {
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

  private executar(p: Personagem, d: Decisao): string {
    if (d.tipo === "habilidade") return p.usarHabilidade(d.alvo);
    if (d.tipo === "ultimate") return p.usarUltimate(d.alvo);
    if (d.tipo === "defender") return p.defender();
    return p.atacar(d.alvo);
  }
}
