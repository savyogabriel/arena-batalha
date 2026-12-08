import type { Personagem } from "./Personagem.js";

// Resumo de uma batalha terminada, do ponto de vista do jogador (lado A)
export type ResumoBatalha = {
  modo: string;
  ladoA: Personagem[];
  ladoB: Personagem[];
  vencedores: Personagem[];
  controlada: boolean;
  andaresVencidos: number;
  campeao: Personagem | null;
  maiorNivel: number;
  itensEpicos: number;
  itensLendarios?: number;
  talentos?: number;
  campanhaVencida?: boolean;
  desafioVencido?: boolean;
  ia?: string;
  hotseat?: boolean;
  atosVencidos?: number;   // jornada
  herois?: number;         // tamanho do seu elenco
  contratou?: boolean;     // contratou na taverna
  itensComprados?: number;
  dueloLendario?: boolean; // venceu um duelo livre no nível máximo
};

export type Conquista = { id: string; nome: string; descricao: string; icone: string; obtida(r: ResumoBatalha): boolean };

const venceuA = (r: ResumoBatalha) => r.vencedores.length > 0 && r.vencedores.every(p => r.ladoA.includes(p));
const todos = (r: ResumoBatalha) => [...r.ladoA, ...r.ladoB];

export const CONQUISTAS: Conquista[] = [
  { id: "primeira", nome: "Primeiro sangue", icone: "🗡", descricao: "Vença uma batalha com o lado A.", obtida: venceuA },
  { id: "pacifista", nome: "Só com a cura", icone: "💚", descricao: "Vença tendo só Curandeiros no lado A.",
    obtida: r => venceuA(r) && r.ladoA.every(p => p.classe === "Curandeiro") },
  { id: "fantasma", nome: "Fantasma", icone: "👻", descricao: "Esquive 3 golpes seguidos.",
    obtida: r => todos(r).some(p => p.estatisticas.maxEsquivasSeguidas >= 3) },
  { id: "intocavel", nome: "Intocável", icone: "✨", descricao: "Vença sem perder vida no lado A.",
    obtida: r => venceuA(r) && r.ladoA.every(p => p.estatisticas.danoRecebido === 0) },
  { id: "golpe40", nome: "Golpe devastador", icone: "💥", descricao: "Cause 40 ou mais de dano em um só golpe.",
    obtida: r => todos(r).some(p => p.estatisticas.maiorGolpe >= 40) },
  { id: "supremo", nome: "Poder supremo", icone: "⚡", descricao: "Use uma ultimate.",
    obtida: r => todos(r).some(p => p.estatisticas.ultimates > 0) },
  { id: "comandante", nome: "Comandante", icone: "🎮", descricao: "Vença uma batalha controlando seus heróis.",
    obtida: r => r.controlada && venceuA(r) },
  { id: "torre5", nome: "Meio caminho", icone: "🗼", descricao: "Chegue ao andar 5 da torre (vença o primeiro chefe).",
    obtida: r => r.andaresVencidos >= 5 },
  { id: "torre10", nome: "Senhor da torre", icone: "👑", descricao: "Vença os 10 andares da torre.",
    obtida: r => r.andaresVencidos >= 10 },
  { id: "campeao", nome: "Campeão", icone: "🏆", descricao: "Vença um torneio.", obtida: r => r.campeao !== null },
  { id: "nivel5", nome: "Veterano", icone: "⭐", descricao: "Tenha um herói no nível 5.", obtida: r => r.maiorNivel >= 5 },
  { id: "epico", nome: "Colecionador", icone: "💎", descricao: "Compre um item épico.", obtida: r => r.itensEpicos > 0 },
  { id: "lendario", nome: "Ferreiro lendário", icone: "🔨", descricao: "Funda um item lendário.", obtida: r => (r.itensLendarios ?? 0) > 0 },
  { id: "talento", nome: "Talentoso", icone: "🌟", descricao: "Escolha um talento para um herói.", obtida: r => (r.talentos ?? 0) > 0 },
  { id: "combo", nome: "Combo!", icone: "🔗", descricao: "Dispare um combo entre habilidades.",
    obtida: r => r.ladoA.some(p => p.estatisticas.combos > 0) },
  { id: "dificil", nome: "Estrategista", icone: "🧠", descricao: "Vença a IA difícil.", obtida: r => r.ia === "dificil" && venceuA(r) },
  { id: "jornada", nome: "Fim da jornada", icone: "🗺", descricao: "Complete uma campanha.", obtida: r => !!r.campanhaVencida },
  { id: "diario", nome: "Desafiante", icone: "📅", descricao: "Vença um desafio diário.", obtida: r => !!r.desafioVencido },
  { id: "ato1", nome: "Mina limpa", icone: "⛏", descricao: "Derrote o Golem de Basalto (ato 1).", obtida: r => (r.atosVencidos ?? 0) >= 1 },
  { id: "ato2", nome: "Névoa dissipada", icone: "🌫", descricao: "Derrote a bruxa do pântano (ato 2).", obtida: r => (r.atosVencidos ?? 0) >= 2 },
  { id: "ato3", nome: "Amanhecer no castelo", icone: "🌅", descricao: "Derrote o Conde Vlador (ato 3).", obtida: r => (r.atosVencidos ?? 0) >= 3 },
  { id: "ato4", nome: "Matador de dragões", icone: "🐉", descricao: "Derrote Ignis (ato 4).", obtida: r => (r.atosVencidos ?? 0) >= 4 },
  { id: "ato5", nome: "Salvador do mundo", icone: "🌍", descricao: "Derrote Vorthak, o Devorador.", obtida: r => (r.atosVencidos ?? 0) >= 5 },
  { id: "grupo", nome: "Grupo completo", icone: "👥", descricao: "Vença uma luta da jornada com 3 heróis.",
    obtida: r => r.modo === "jornada" && r.ladoA.length >= 3 && venceuA(r) },
  { id: "sembaixas", nome: "Ninguém fica para trás", icone: "🫂", descricao: "Vença uma luta de chefe sem nenhum herói cair.",
    obtida: r => r.modo === "jornada" && r.ladoB.some(p => p.classe === "Chefe") && venceuA(r) && r.ladoA.every(p => p.estaVivo()) },
  { id: "elenco", nome: "Companhia", icone: "🛡", descricao: "Tenha 5 heróis no seu elenco.", obtida: r => (r.herois ?? 0) >= 5 },
  { id: "taverna", nome: "Rodada por minha conta", icone: "🍺", descricao: "Contrate um herói na taverna.", obtida: r => !!r.contratou },
  { id: "compras", nome: "Freguês", icone: "🛍", descricao: "Tenha 5 itens comprados ou saqueados.", obtida: r => (r.itensComprados ?? 0) >= 5 },
  { id: "lendas", nome: "Duelo de lendas", icone: "⚜", descricao: "Vença um duelo livre no nível máximo.", obtida: r => !!r.dueloLendario },
  { id: "duelistas", nome: "Rivais", icone: "🤝", descricao: "Termine uma partida de 2 jogadores.", obtida: r => !!r.hotseat && r.vencedores.length > 0 },
];

// Devolve só as que acabaram de ser obtidas
export function novasConquistas(r: ResumoBatalha, jaObtidas: Set<string>): Conquista[] {
  return CONQUISTAS.filter(c => !jaObtidas.has(c.id) && c.obtida(r));
}
