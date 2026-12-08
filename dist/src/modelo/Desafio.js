import { TIPOS } from "./Fabrica.js";
import { ARENAS } from "./Arenas.js";
import { sementeDe } from "./Aleatorio.js";
export const REGRAS = [
    { id: "fragil", nome: "Vidro", icone: "🥚", descricao: "Todos lutam com metade da vida máxima.",
        aplicar: ps => ps.forEach(p => p.receberBonus({ vida: -Math.floor(p.vidaMaxima / 2) })) },
    { id: "supremos", nome: "Só ultimates", icone: "⚡", descricao: "Todos começam com a ultimate carregada.",
        aplicar: ps => ps.forEach(p => p.encherUltimate()) },
    { id: "frenesi", nome: "Frenesi", icone: "😡", descricao: "+6 de ataque para todos.",
        aplicar: ps => ps.forEach(p => p.receberBonus({ ataque: 6 })) },
    { id: "energia", nome: "Energia infinita", icone: "🔋", descricao: "Todos começam com 100 de energia.",
        aplicar: ps => ps.forEach(p => p.recarregarEnergia(100)) },
    { id: "tanques", nome: "Muralhas", icone: "🧱", descricao: "+50 de vida e +2 de defesa para todos.",
        aplicar: ps => ps.forEach(p => p.receberBonus({ vida: 50, defesa: 2 })) },
    { id: "relampago", nome: "Relâmpago", icone: "💨", descricao: "+5 de velocidade e +3 de ataque para todos.",
        aplicar: ps => ps.forEach(p => p.receberBonus({ velocidade: 5, ataque: 3 })) },
];
export const TAMANHO_EQUIPE_DESAFIO = 3;
// Data local no formato AAAA-MM-DD
export function hoje(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
// O mesmo dia gera o mesmo desafio para todo mundo
export function gerarDesafio(data) {
    const semente = sementeDe(`desafio:${data}`);
    let s = semente;
    const prox = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
    const escolher = (lista) => lista[Math.floor(prox() * lista.length)];
    const equipe = () => Array.from({ length: TAMANHO_EQUIPE_DESAFIO }, () => escolher(TIPOS));
    return { data, semente, regra: escolher(REGRAS), ladoA: equipe(), ladoB: equipe(), arena: escolher(ARENAS).chave, nivel: 3 };
}
// Pontos: vitória vale 1000, menos 10 por rodada; derrota vale o dano causado
export function pontuarDesafio(venceu, rodadas, danoCausado) {
    return venceu ? Math.max(100, 1000 - rodadas * 10) : Math.min(99, Math.floor(danoCausado / 5));
}
