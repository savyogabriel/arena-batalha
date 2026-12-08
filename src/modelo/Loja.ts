import { SaldoInsuficienteError, EquipamentoInvalidoError, FusaoInvalidaError } from "./Erros.js";
import { EQUIPAMENTOS, Equipamento, Raridade, equipamentoPorNome } from "./Equipamento.js";
import { sortear } from "./Aleatorio.js";

// Fusão: 3 raros viram 1 épico; 2 épicos viram 1 lendário
export const RECEITAS: { de: Raridade; quantidade: number; para: Raridade }[] = [
  { de: "raro", quantidade: 3, para: "épico" },
  { de: "épico", quantidade: 2, para: "lendário" },
];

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

  // Saque de chefe: entra de graça (ignora se já tiver)
  receber(item: Equipamento): boolean {
    if (this.possui(item)) return false;
    this._itens.add(item.nome);
    return true;
  }

  gastar(quantia: number): void {
    if (this._moedas < quantia) throw new SaldoInsuficienteError(quantia, this._moedas);
    this._moedas -= quantia;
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

  // Consome os itens escolhidos e devolve o item novo (sorteado entre os que ainda não tem)
  fundir(nomes: string[]): Equipamento {
    const itens = nomes.map(n => equipamentoPorNome(n));
    if (itens.some(i => !i)) throw new FusaoInvalidaError("item desconhecido.");
    if (new Set(nomes).size !== nomes.length) throw new FusaoInvalidaError("escolha itens diferentes.");
    const lista = itens as Equipamento[];
    if (lista.some(i => !this._itens.has(i.nome))) throw new FusaoInvalidaError("você só pode fundir itens que comprou.");
    const receita = RECEITAS.find(r => lista.every(i => i.raridade === r.de) && lista.length === r.quantidade);
    if (!receita) throw new FusaoInvalidaError("use 3 itens raros ou 2 épicos.");
    const opcoes = EQUIPAMENTOS.filter(e => e.raridade === receita.para && !this._itens.has(e.nome));
    if (opcoes.length === 0) throw new FusaoInvalidaError(`você já tem todos os itens ${receita.para}s.`);
    const novo = sortear(opcoes);
    lista.forEach(i => this._itens.delete(i.nome));
    this._itens.add(novo.nome);
    return novo;
  }
}

export function itensDaLoja(): Equipamento[] {
  return EQUIPAMENTOS.filter(e => e.raridade === "raro" || e.raridade === "épico");
}
