import { Personagem } from "./Personagem.js";
import { Chefe } from "./Chefe.js";
import { criarPersonagem } from "./Fabrica.js";
import { GolemDeBasalto, BruxaDoPantano, CondeSangrento, DragaoIgnis, Devorador } from "./Chefes.js";
import { HEROIS, HeroiPronto, heroiPronto, heroisDaTaverna, criarHeroiPronto } from "./Herois.js";
import { Carteira } from "./Loja.js";
import { GrupoInvalidoError, JornadaInvalidaError, RecrutamentoInvalidoError } from "./Erros.js";

// A jornada é o modo principal: cinco atos, cada um com três lutas e um chefe.
// O herói criado no início sempre vai junto; o grupo tem até três heróis.
// Diferente da Campanha (roguelite), o progresso fica: níveis, atos vencidos e recrutas.

export const TAMANHO_DO_GRUPO = 3;

export type Ato = {
  numero: number; nome: string; regiao: string; descricao: string;
  inimigos: string[]; nivelBase: number; moedas: number; arena: string;
  chefe(id: number): Chefe; capangas: number;
};

export const ATOS: Ato[] = [
  { numero: 1, arena: "coliseu", nome: "A mina desperta", regiao: "Minas de Ferrobruto", nivelBase: 1, moedas: 80, capangas: 0,
    descricao: "Algo acordou no fundo da mina. Os mineiros fugiram; só o eco ficou.",
    inimigos: ["Guerreiro", "Berserker"], chefe: id => new GolemDeBasalto(id) },
  { numero: 2, arena: "pantano", nome: "Névoa verde", regiao: "Pântano de Lodomar", nivelBase: 3, moedas: 120, capangas: 1,
    descricao: "A névoa do pântano avança sobre as vilas. Dizem que uma bruxa a respira.",
    inimigos: ["Necromante", "Arqueiro", "Ilusionista"], chefe: id => new BruxaDoPantano(id) },
  { numero: 3, arena: "templo", nome: "O castelo sem sol", regiao: "Castelo Vlador", nivelBase: 5, moedas: 160, capangas: 1,
    descricao: "No castelo nunca amanhece. O conde dá festas, e os convidados não voltam.",
    inimigos: ["Vampiro", "Ninja", "Bardo"], chefe: id => new CondeSangrento(id) },
  { numero: 4, arena: "vulcao", nome: "Cinzas no céu", regiao: "Picos de Brasa", nivelBase: 7, moedas: 220, capangas: 2,
    descricao: "O céu chove cinza. No alto dos picos, um dragão conta o tesouro que queimou.",
    inimigos: ["Mago", "Paladino", "Berserker", "Arqueiro"], chefe: id => new DragaoIgnis(id) },
  { numero: 5, arena: "tempestade", nome: "A boca do mundo", regiao: "Abismo de Vorthak", nivelBase: 9, moedas: 400, capangas: 2,
    descricao: "Tudo o que vocês venceram servia a ele. O Devorador espera no fim do mundo.",
    inimigos: ["Guerreiro", "Mago", "Vampiro", "Ninja", "Necromante"], chefe: id => new Devorador(id) },
];

export const ETAPAS = ["Patrulha", "Emboscada", "Elite", "Chefe"];

const NOMES = ["Grak", "Selene", "Vorn", "Mira", "Dusk", "Kael", "Zora", "Brutus", "Lyss", "Orin", "Tarn", "Nyx"];

export type JornadaSalva = { protagonista: number; ato: number; etapa: number; grupo: number[]; concluida: boolean };

export type ResultadoEtapa = {
  mensagens: string[]; moedas: number; recrutado: HeroiPronto | null;
  atoVencido: number | null; jornadaCompleta: boolean;
};

export class Jornada {
  private _protagonista: number;
  private _ato = 1;
  private _etapa = 0;
  private _grupo: number[];
  private _concluida = false;

  constructor(protagonista: number) {
    this._protagonista = protagonista;
    this._grupo = [protagonista];
  }

  static carregar(s: JornadaSalva): Jornada {
    const j = new Jornada(s.protagonista);
    j._ato = Math.min(ATOS.length, Math.max(1, s.ato));
    j._etapa = Math.min(ETAPAS.length - 1, Math.max(0, s.etapa));
    j._grupo = s.grupo?.length ? [...new Set(s.grupo)].slice(0, TAMANHO_DO_GRUPO) : [s.protagonista];
    if (!j._grupo.includes(s.protagonista)) j._grupo = [s.protagonista, ...j._grupo].slice(0, TAMANHO_DO_GRUPO);
    j._concluida = !!s.concluida;
    return j;
  }

  dados(): JornadaSalva {
    return { protagonista: this._protagonista, ato: this._ato, etapa: this._etapa, grupo: [...this._grupo], concluida: this._concluida };
  }

  get protagonista(): number { return this._protagonista; }
  get ato(): Ato { return ATOS[this._ato - 1]; }
  get numeroDoAto(): number { return this._ato; }
  get etapa(): number { return this._etapa; }
  get nomeDaEtapa(): string { return ETAPAS[this._etapa]; }
  get grupo(): number[] { return [...this._grupo]; }
  get concluida(): boolean { return this._concluida; }
  get atosVencidos(): number { return this._concluida ? ATOS.length : this._ato - 1; }
  get noChefe(): boolean { return this._etapa === ETAPAS.length - 1; }

  // Escolhe quem vai para a próxima luta; o protagonista é obrigatório
  definirGrupo(ids: number[], roster: Personagem[]): void {
    if (new Set(ids).size !== ids.length) throw new GrupoInvalidoError("o mesmo herói apareceu duas vezes.");
    if (ids.length === 0) throw new GrupoInvalidoError("escolha pelo menos um herói.");
    if (ids.length > TAMANHO_DO_GRUPO) throw new GrupoInvalidoError(`o grupo tem no máximo ${TAMANHO_DO_GRUPO} heróis.`);
    if (!ids.includes(this._protagonista)) throw new GrupoInvalidoError("o seu herói sempre vai na jornada.");
    for (const id of ids) {
      if (!roster.some(p => p.id === id)) throw new GrupoInvalidoError(`não há herói com ID ${id} no seu grupo.`);
    }
    this._grupo = [...ids];
  }

  // Monta os inimigos da etapa atual; ficam mais fortes a cada ato e a cada etapa
  inimigos(): Personagem[] {
    if (this._concluida) throw new JornadaInvalidaError("a jornada já terminou. O mundo está salvo.");
    const ato = this.ato;
    const base = -1000 - this._ato * 50 - this._etapa * 10;
    const gerar = (i: number, extra: number, sufixo: string) => {
      const tipo = ato.inimigos[(i + this._etapa) % ato.inimigos.length];
      const p = criarPersonagem(tipo, base - i, `${NOMES[(this._ato * 3 + this._etapa + i) % NOMES.length]}${sufixo}`);
      p.definirProgresso(ato.nivelBase + extra, 0);
      return p;
    };
    if (this.noChefe) {
      const capangas = Array.from({ length: ato.capangas }, (_, i) => gerar(i, 0, " (capanga)"));
      return [ato.chefe(base - 9), ...capangas];
    }
    // Um inimigo por herói (no máximo 3); a elite traz um a mais, sem passar de 3, e vem um nível acima
    const quantidade = Math.min(3, this._grupo.length + (this._etapa === 2 ? 1 : 0));
    const extra = this._etapa === 2 ? 1 : 0;
    return Array.from({ length: quantidade }, (_, i) => gerar(i, extra, this._etapa === 2 && i === 0 ? " (elite)" : ""));
  }

  // Depois da luta: avança (vitória) ou fica na mesma etapa para tentar de novo (derrota)
  concluirEtapa(venceu: boolean): ResultadoEtapa {
    if (this._concluida) throw new JornadaInvalidaError("a jornada já terminou.");
    const r: ResultadoEtapa = { mensagens: [], moedas: 0, recrutado: null, atoVencido: null, jornadaCompleta: false };
    if (!venceu) {
      r.mensagens.push(`O grupo recua. ${this.nomeDaEtapa} do ato ${this._ato} continua esperando.`);
      r.moedas = 5;
      return r;
    }
    const ato = this.ato;
    if (!this.noChefe) {
      r.moedas = 15 + this._ato * 5 + (this._etapa === 2 ? 15 : 0);
      r.mensagens.push(`${this.nomeDaEtapa} vencida!`);
      this._etapa++;
      return r;
    }
    r.moedas = ato.moedas;
    r.atoVencido = ato.numero;
    r.mensagens.push(`Ato ${ato.numero} completo: ${ato.nome}!`);
    r.recrutado = heroiPronto(this.idDoRecruta(ato.numero) ?? -1) ?? null;
    if (r.recrutado) r.mensagens.push(`${r.recrutado.nome}, ${r.recrutado.titulo}, se junta a vocês!`);
    if (this._ato === ATOS.length) {
      this._concluida = true;
      r.jornadaCompleta = true;
      r.mensagens.push("O Devorador caiu. A jornada está completa!");
    } else {
      this._ato++;
      this._etapa = 0;
    }
    return r;
  }

  private idDoRecruta(ato: number): number | undefined {
    return HEROIS.find(h => h.origem.tipo === "jornada" && h.origem.ato === ato)?.id;
  }
}

// ---------- Taverna ----------

// Contrata um herói pronto com moedas. O ato alcançado libera heróis mais fortes.
export function contratar(heroi: HeroiPronto, carteira: Carteira, roster: Personagem[], atoAlcancado: number): Personagem {
  if (heroi.origem.tipo !== "taverna") throw new RecrutamentoInvalidoError(`${heroi.nome} não está à venda; ele aparece na jornada.`);
  if (roster.some(p => p.id === heroi.id)) throw new RecrutamentoInvalidoError(`${heroi.nome} já está no seu grupo.`);
  if (!heroisDaTaverna(atoAlcancado).includes(heroi)) {
    throw new RecrutamentoInvalidoError(`${heroi.nome} só aparece na taverna a partir do ato ${heroi.origem.aPartirDoAto}.`);
  }
  carteira.gastar(heroi.origem.preco);
  return criarHeroiPronto(heroi);
}
