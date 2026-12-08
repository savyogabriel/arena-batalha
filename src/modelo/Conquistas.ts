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
];

// Devolve só as que acabaram de ser obtidas
export function novasConquistas(r: ResumoBatalha, jaObtidas: Set<string>): Conquista[] {
  return CONQUISTAS.filter(c => !jaObtidas.has(c.id) && c.obtida(r));
}
