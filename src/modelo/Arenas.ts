import type { Personagem } from "./Personagem.js";
import { Queimadura } from "./Efeitos.js";

// Cenário da luta: muda regras para todos que lutam nele
export interface Arena {
  readonly chave: string;
  readonly nome: string;
  readonly descricao: string;
  readonly multiplicadorCura: number;
  readonly turnosExtraVeneno: number;
  // Chamado no começo de cada rodada; devolve mensagens para o registro
  aoIniciarRodada(rodada: number, vivos: Personagem[]): string[];
}

class ArenaSimples implements Arena {
  constructor(
    readonly chave: string,
    readonly nome: string,
    readonly descricao: string,
    readonly multiplicadorCura = 1,
    readonly turnosExtraVeneno = 0,
  ) {}
  aoIniciarRodada(_rodada: number, _vivos: Personagem[]): string[] { return []; }
}

class Vulcao extends ArenaSimples {
  constructor() { super("vulcao", "Vulcão", "A cada 5 rodadas o vulcão entra em erupção e queima todos."); }
  aoIniciarRodada(rodada: number, vivos: Personagem[]): string[] {
    if (rodada % 5 !== 0) return [];
    vivos.forEach(p => p.adicionarEfeito(new Queimadura(2, 5)));
    return ["🌋 O vulcão entrou em erupção! Todos estão queimando."];
  }
}

class Tempestade extends ArenaSimples {
  constructor() { super("tempestade", "Tempestade", "A cada 3 rodadas um raio atinge um lutador ao acaso (12 de dano)."); }
  aoIniciarRodada(rodada: number, vivos: Personagem[]): string[] {
    if (rodada % 3 !== 0 || vivos.length === 0) return [];
    const alvo = vivos[Math.floor(Math.random() * vivos.length)];
    const dano = alvo.perderVida(12);
    return [`⚡ Um raio atinge ${alvo.nome}: ${dano} de dano!`];
  }
}

export const ARENAS: Arena[] = [
  new ArenaSimples("coliseu", "Coliseu", "Arena clássica, sem modificadores."),
  new Vulcao(),
  new ArenaSimples("templo", "Templo", "Curas são 50% mais fortes.", 1.5),
  new ArenaSimples("pantano", "Pântano", "O veneno dura 2 turnos a mais.", 1, 2),
  new Tempestade(),
];

export function arenaPorChave(chave: string): Arena {
  return ARENAS.find(a => a.chave === chave) ?? ARENAS[0];
}
