import { aleatorio } from "./Aleatorio.js";
import type { Personagem } from "./Personagem.js";
import { Queimadura, Veneno } from "./Efeitos.js";

// Interação que o jogador dispara na arena, na sua vez, sem gastar o turno
export type PoderArena = {
  nome: string;
  icone: string;
  descricao: string;
  recarga: number; // rodadas entre um uso e outro
  alvo: "inimigo" | "aliado";
  usar(alvo: Personagem): string;
};

// Cenário da luta: muda regras para todos que lutam nele
export interface Arena {
  readonly chave: string;
  readonly nome: string;
  readonly descricao: string;
  readonly multiplicadorCura: number;
  readonly turnosExtraVeneno: number;
  readonly poder?: PoderArena;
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
    readonly poder?: PoderArena,
  ) {}
  aoIniciarRodada(_rodada: number, _vivos: Personagem[]): string[] { return []; }
}

class Vulcao extends ArenaSimples {
  constructor() {
    super("vulcao", "Vulcão", "A cada 5 rodadas o vulcão entra em erupção e queima todos.", 1, 0, {
      nome: "Desviar a lava", icone: "🌋", alvo: "inimigo", recarga: 4,
      descricao: "Abre um canal de lava sob um inimigo: queima forte por 3 turnos.",
      usar: p => { p.adicionarEfeito(new Queimadura(3, 7)); return `🌋 A lava escorre sob ${p.nome}, que começa a queimar!`; },
    });
  }
  aoIniciarRodada(rodada: number, vivos: Personagem[]): string[] {
    if (rodada % 5 !== 0) return [];
    vivos.forEach(p => p.adicionarEfeito(new Queimadura(2, 5)));
    return ["🌋 O vulcão entrou em erupção! Todos estão queimando."];
  }
}

class Tempestade extends ArenaSimples {
  constructor() {
    super("tempestade", "Tempestade", "A cada 3 rodadas um raio atinge um lutador ao acaso (12 de dano).", 1, 0, {
      nome: "Chamar o raio", icone: "⚡", alvo: "inimigo", recarga: 4,
      descricao: "Você escolhe onde o raio cai: 15 de dano direto.",
      usar: p => `⚡ Você chamou o raio sobre ${p.nome}: ${p.perderVida(15)} de dano!`,
    });
  }
  aoIniciarRodada(rodada: number, vivos: Personagem[]): string[] {
    if (rodada % 3 !== 0 || vivos.length === 0) return [];
    const alvo = vivos[Math.floor(aleatorio() * vivos.length)];
    const dano = alvo.perderVida(12);
    return [`⚡ Um raio atinge ${alvo.nome}: ${dano} de dano!`];
  }
}

export const ARENAS: Arena[] = [
  new ArenaSimples("coliseu", "Coliseu", "Arena clássica, sem modificadores.", 1, 0, {
    nome: "Grito da plateia", icone: "📣", alvo: "aliado", recarga: 5,
    descricao: "A plateia anima um aliado: +25 de energia.",
    usar: p => { p.recarregarEnergia(25); return `📣 A plateia grita o nome de ${p.nome}: +25 de energia!`; },
  }),
  new Vulcao(),
  new ArenaSimples("templo", "Templo", "Curas são 50% mais fortes.", 1.5, 0, {
    nome: "Orar no altar", icone: "🙏", alvo: "aliado", recarga: 5,
    descricao: "O altar cura um aliado em 20 (fica 30 com o bônus do templo).",
    usar: p => `🙏 O altar brilha: ${p.nome} recupera ${p.curar(20)} de vida.`,
  }),
  new ArenaSimples("pantano", "Pântano", "O veneno dura 2 turnos a mais.", 1, 2, {
    nome: "Gás do pântano", icone: "🫧", alvo: "inimigo", recarga: 4,
    descricao: "Uma bolha de gás estoura sob um inimigo: veneno por 3 turnos (+2 no pântano).",
    usar: p => { p.adicionarEfeito(new Veneno(3, 5)); return `🫧 Uma bolha de gás estoura sob ${p.nome}: envenenado!`; },
  }),
  new Tempestade(),
];

export function arenaPorChave(chave: string): Arena {
  return ARENAS.find(a => a.chave === chave) ?? ARENAS[0];
}
