import { Personagem } from "../Personagem.js";
import { EnergiaInsuficienteError } from "../Erros.js";
import { Estrategia, Decisao, IAAgressiva } from "../Estrategias.js";

export abstract class Batalha {
  private _log: string[] = [];
  private _rodada: number = 0;
  private _estrategia: Estrategia = new IAAgressiva();
  static readonly LIMITE_RODADAS = 100;

  constructor(participantes: Personagem[]) {
    participantes.forEach(p => p.restaurar());
  }

  get log(): string[] { return this._log; }
  get rodada(): number { return this._rodada; }
  get estrategia(): Estrategia { return this._estrategia; }
  set estrategia(e: Estrategia) { this._estrategia = e; }

  abstract get nome(): string;
  // Os lados que estão lutando agora
  protected abstract lados(): Personagem[][];

  // Ninguém consegue derrotar ninguém: a batalha acaba empatada no limite de rodadas
  empatou(): boolean {
    return this._rodada >= Batalha.LIMITE_RODADAS && !this.acabouPorDerrota();
  }

  terminou(): boolean {
    return this.acabouPorDerrota() || this._rodada >= Batalha.LIMITE_RODADAS;
  }

  protected acabouPorDerrota(): boolean {
    return this.lados().filter(lado => this.vivos(lado).length > 0).length < 2;
  }

  vencedores(): Personagem[] {
    if (!this.acabouPorDerrota()) return [];
    const lado = this.lados().find(l => this.vivos(l).length > 0);
    return lado ? this.vivos(lado) : [];
  }

  proximaRodada(): string[] {
    if (this.terminou()) return [];
    this._rodada++;
    const mensagens = [`--- Rodada ${this._rodada} ---`];
    for (const aliados of this.lados()) {
      for (const personagem of aliados) {
        if (!personagem.estaVivo() || this.terminou()) continue;
        const inimigos = this.vivos(this.inimigosDe(personagem));
        if (inimigos.length === 0) continue;

        // Início do turno: efeitos como veneno e atordoamento
        const inicio = personagem.iniciarTurno();
        mensagens.push(...inicio.mensagens);
        if (inicio.podeAgir) {
          const decisao = this._estrategia.decidir(personagem, this.vivos(aliados), inimigos);
          try {
            mensagens.push(this.executar(personagem, decisao));
          } catch (erro) {
            // A IA errou: tentou a habilidade sem energia e perde a vez
            if (!(erro instanceof EnergiaInsuficienteError)) throw erro;
            mensagens.push(`${personagem.nome} tentou usar a habilidade sem energia e perdeu a vez! (${erro.message})`);
          }
        }
        this.depoisDaAcao(mensagens);
      }
    }
    if (this.empatou()) {
      mensagens.push(`Fim! Empate após ${Batalha.LIMITE_RODADAS} rodadas: ninguém conseguiu vencer.`);
    } else if (this.terminou()) {
      mensagens.push(`Fim! Vencedor(es): ${this.vencedores().map(p => p.nome).join(", ")}`);
    }
    this._log.push(...mensagens);
    return mensagens;
  }

  lutarAteOFim(): string[] {
    const mensagens: string[] = [];
    while (!this.terminou()) {
      mensagens.push(...this.proximaRodada());
    }
    return mensagens;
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
    if (d.tipo === "defender") return p.defender();
    return p.atacar(d.alvo);
  }
}
