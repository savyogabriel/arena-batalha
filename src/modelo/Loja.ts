import { SaldoInsuficienteError, EquipamentoInvalidoError } from "./Erros.js";
import { EQUIPAMENTOS, Equipamento } from "./Equipamento.js";

// Moedas e itens comprados. Itens comuns são de graça; raros e épicos se compram.
export class Carteira {
  private _moedas: number;
  private _itens: Set<string>;

  constructor(moedas = 0, itens: string[] = []) {
    this._moedas = moedas;
    this._itens = new Set(itens);
  }

  get moedas(): number { return this._moedas; }
  get itens(): string[] { return [...this._itens]; }

  ganhar(quantia: number): void {
    this._moedas += Math.max(0, Math.floor(quantia));
  }

  possui(item: Equipamento): boolean {
    return item.raridade === "comum" || this._itens.has(item.nome);
  }

  // Itens que podem ser equipados agora
  disponiveis(): Equipamento[] {
    return EQUIPAMENTOS.filter(e => this.possui(e));
  }

  comprar(item: Equipamento): void {
    if (this.possui(item)) {
      throw new EquipamentoInvalidoError(`Você já tem ${item.nome}.`);
    }
    if (this._moedas < item.preco) {
      throw new SaldoInsuficienteError(item.preco, this._moedas);
    }
    this._moedas -= item.preco;
    this._itens.add(item.nome);
  }
}

export function itensDaLoja(): Equipamento[] {
  return EQUIPAMENTOS.filter(e => e.raridade !== "comum");
}
