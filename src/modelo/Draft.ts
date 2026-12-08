import { TIPOS } from "./Fabrica.js";
import { DraftInvalidoError } from "./Erros.js";
import { VANTAGENS, temVantagem } from "./Vantagens.js";
import { sortear } from "./Aleatorio.js";

export type Etapa = { lado: 0 | 1; tipo: "ban" | "pick" };

// Ordem em "cobra": cada lado bane uma classe, depois escolhem 3 cada, alternando
export const ORDEM_DRAFT: Etapa[] = [
  { lado: 0, tipo: "ban" }, { lado: 1, tipo: "ban" },
  { lado: 0, tipo: "pick" }, { lado: 1, tipo: "pick" }, { lado: 1, tipo: "pick" },
  { lado: 0, tipo: "pick" }, { lado: 0, tipo: "pick" }, { lado: 1, tipo: "pick" },
];

export class Draft {
  private _passo = 0;
  private _bans: [string[], string[]] = [[], []];
  private _picks: [string[], string[]] = [[], []];

  get etapa(): Etapa | null { return ORDEM_DRAFT[this._passo] ?? null; }
  get terminou(): boolean { return this._passo >= ORDEM_DRAFT.length; }
  get bans(): [string[], string[]] { return [[...this._bans[0]], [...this._bans[1]]]; }
  get picks(): [string[], string[]] { return [[...this._picks[0]], [...this._picks[1]]]; }

  // Cada classe só pode ser banida ou escolhida uma vez, por qualquer lado
  disponiveis(): string[] {
    const usadas = [...this._bans[0], ...this._bans[1], ...this._picks[0], ...this._picks[1]];
    return TIPOS.filter(t => !usadas.includes(t));
  }

  escolher(classe: string): Etapa {
    const etapa = this.etapa;
    if (!etapa) throw new DraftInvalidoError("o draft já terminou.");
    if (!TIPOS.includes(classe)) throw new DraftInvalidoError(`classe desconhecida: ${classe}.`);
    if (!this.disponiveis().includes(classe)) throw new DraftInvalidoError(`${classe} já foi banida ou escolhida.`);
    (etapa.tipo === "ban" ? this._bans : this._picks)[etapa.lado].push(classe);
    this._passo++;
    return etapa;
  }

  // A IA bane a classe que mais domina suas escolhas e escolhe quem domina as do oponente
  sugestao(): string {
    const etapa = this.etapa;
    if (!etapa) throw new DraftInvalidoError("o draft já terminou.");
    const livres = this.disponiveis();
    const meus = this._picks[etapa.lado];
    const deles = this._picks[1 - etapa.lado];
    const nota = (c: string) => etapa.tipo === "ban"
      ? (VANTAGENS[c] ?? []).length + meus.filter(m => temVantagem(c, m)).length * 2
      : deles.filter(d => temVantagem(c, d)).length * 2 - deles.filter(d => temVantagem(d, c)).length * 2 + (VANTAGENS[c] ?? []).length * 0.5;
    const melhor = Math.max(...livres.map(nota));
    return sortear(livres.filter(c => nota(c) === melhor));
  }
}
