import { Personagem } from "../Personagem.js";
import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";

// Chave eliminatória de 4 ou 8: duelos um de cada vez; o vencedor volta com a vida cheia
export class Torneio extends Batalha {
  private _chave: Personagem[][]; // uma lista por fase: [quartas, semi, final, campeão]
  private _fase = 0;
  private _partida = 0;
  private _inicioPartida = 1;
  static readonly RODADAS_POR_PARTIDA = 30;

  constructor(lutadores: Personagem[]) {
    if (lutadores.length !== 4 && lutadores.length !== 8) {
      throw new BatalhaInvalidaError("o torneio precisa de exatamente 4 ou 8 lutadores.");
    }
    if (new Set(lutadores).size !== lutadores.length) {
      throw new BatalhaInvalidaError("um personagem não pode entrar duas vezes no torneio.");
    }
    super(lutadores);
    this._chave = [[...lutadores]];
  }

  get nome(): string { return "Torneio"; }
  get chave(): Personagem[][] { return this._chave; }
  get limiteRodadas(): number { return 1000; }
  get campeao(): Personagem | null { return this.acabouPorDerrota() ? this._chave[this._chave.length - 1][0] : null; }

  // Os dois da partida atual
  partidaAtual(): [Personagem, Personagem] | null {
    const fase = this._chave[this._fase];
    if (!fase || fase.length < 2) return null;
    return [fase[this._partida * 2], fase[this._partida * 2 + 1]];
  }

  protected lados(): Personagem[][] {
    const partida = this.partidaAtual();
    return partida ? [[partida[0]], [partida[1]]] : [[this._chave[this._chave.length - 1][0]], []];
  }

  protected acabouPorDerrota(): boolean {
    return this.partidaAtual() === null;
  }

  vencedores(): Personagem[] {
    const c = this.campeao;
    return c ? [c] : [];
  }

  protected depoisDaAcao(mensagens: string[]): void {
    const partida = this.partidaAtual();
    if (!partida) return;
    const [a, b] = partida;
    let vencedor: Personagem | null = null;
    if (!a.estaVivo()) vencedor = b;
    else if (!b.estaVivo()) vencedor = a;
    else if (this.rodada - this._inicioPartida >= Torneio.RODADAS_POR_PARTIDA) {
      // tempo esgotado: vence quem tem mais vida proporcional
      vencedor = a.vida / a.vidaMaxima >= b.vida / b.vidaMaxima ? a : b;
      mensagens.push(`Tempo esgotado! ${vencedor.nome} vence nos pontos.`);
    }
    if (!vencedor) return;
    const perdedor = vencedor === a ? b : a;
    if (perdedor.estaVivo()) perdedor.perderVida(perdedor.vida); // eliminado
    this.avancar(vencedor, mensagens);
  }

  private avancar(vencedor: Personagem, mensagens: string[]): void {
    if (!this._chave[this._fase + 1]) this._chave.push([]);
    this._chave[this._fase + 1].push(vencedor);
    vencedor.recuperarTudo();
    this._partida++;
    this._inicioPartida = this.rodada + 1;
    if (this._partida * 2 >= this._chave[this._fase].length) {
      this._fase++;
      this._partida = 0;
    }
    const proxima = this.partidaAtual();
    mensagens.push(proxima
      ? `${vencedor.nome} avança! Próxima partida: ${proxima[0].nome} x ${proxima[1].nome}.`
      : `🏆 ${vencedor.nome} é o campeão do torneio!`);
  }
}
