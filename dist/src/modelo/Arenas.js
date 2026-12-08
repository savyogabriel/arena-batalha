import { Queimadura } from "./Efeitos.js";
class ArenaSimples {
    constructor(chave, nome, descricao, multiplicadorCura = 1, turnosExtraVeneno = 0) {
        this.chave = chave;
        this.nome = nome;
        this.descricao = descricao;
        this.multiplicadorCura = multiplicadorCura;
        this.turnosExtraVeneno = turnosExtraVeneno;
    }
    aoIniciarRodada(_rodada, _vivos) { return []; }
}
class Vulcao extends ArenaSimples {
    constructor() { super("vulcao", "Vulcão", "A cada 5 rodadas o vulcão entra em erupção e queima todos."); }
    aoIniciarRodada(rodada, vivos) {
        if (rodada % 5 !== 0)
            return [];
        vivos.forEach(p => p.adicionarEfeito(new Queimadura(2, 5)));
        return ["🌋 O vulcão entrou em erupção! Todos estão queimando."];
    }
}
class Tempestade extends ArenaSimples {
    constructor() { super("tempestade", "Tempestade", "A cada 3 rodadas um raio atinge um lutador ao acaso (12 de dano)."); }
    aoIniciarRodada(rodada, vivos) {
        if (rodada % 3 !== 0 || vivos.length === 0)
            return [];
        const alvo = vivos[Math.floor(Math.random() * vivos.length)];
        const dano = alvo.perderVida(12);
        return [`⚡ Um raio atinge ${alvo.nome}: ${dano} de dano!`];
    }
}
export const ARENAS = [
    new ArenaSimples("coliseu", "Coliseu", "Arena clássica, sem modificadores."),
    new Vulcao(),
    new ArenaSimples("templo", "Templo", "Curas são 50% mais fortes.", 1.5),
    new ArenaSimples("pantano", "Pântano", "O veneno dura 2 turnos a mais.", 1, 2),
    new Tempestade(),
];
export function arenaPorChave(chave) {
    return ARENAS.find(a => a.chave === chave) ?? ARENAS[0];
}
