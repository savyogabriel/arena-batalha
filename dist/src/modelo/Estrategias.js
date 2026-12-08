function maisFraco(lista) {
    let escolhido = lista[0];
    for (const p of lista) {
        if (p.vida < escolhido.vida)
            escolhido = p;
    }
    return escolhido;
}
function maisForte(lista) {
    let escolhido = lista[0];
    for (const p of lista) {
        if (p.ataque > escolhido.ataque)
            escolhido = p;
    }
    return escolhido;
}
// Um item qualquer da lista: Math.random() * tamanho, arredondado para baixo, dá uma posição válida
function sortear(lista) {
    return lista[Math.floor(Math.random() * lista.length)];
}
function temEnergia(p) {
    return p.podeUsarHabilidade();
}
// Ataca o mais fraco e usa a habilidade sempre que pode
export class IAAgressiva {
    constructor() {
        this.nome = "Agressiva";
    }
    decidir(p, aliados, inimigos) {
        const alvo = maisFraco(inimigos);
        if (p.ultimatePronta)
            return { tipo: "ultimate", alvo };
        if (p.habilidadeEmAliado) {
            const apoio = p.alvoDeApoio(aliados);
            if (apoio && temEnergia(p))
                return { tipo: "habilidade", alvo: apoio };
            return { tipo: "atacar", alvo };
        }
        if (temEnergia(p))
            return { tipo: "habilidade", alvo };
        return { tipo: "atacar", alvo };
    }
}
// Defende com pouca vida e mira quem bate mais forte
export class IADefensiva {
    constructor() {
        this.nome = "Defensiva";
    }
    decidir(p, aliados, inimigos) {
        const alvo = maisForte(inimigos);
        if (p.ultimatePronta)
            return { tipo: "ultimate", alvo };
        if (p.habilidadeEmAliado) {
            const apoio = p.alvoDeApoio(aliados);
            if (apoio && temEnergia(p))
                return { tipo: "habilidade", alvo: apoio };
        }
        if (p.vida < p.vidaMaxima * 0.35)
            return { tipo: "defender", alvo: p };
        if (!p.habilidadeEmAliado && temEnergia(p))
            return { tipo: "habilidade", alvo };
        return { tipo: "atacar", alvo };
    }
}
// Escolhe qualquer ação ao acaso, sem conferir a energia:
// às vezes tenta a habilidade sem energia e perde a vez
export class IAAleatoria {
    constructor() {
        this.nome = "Aleatória";
    }
    decidir(p, aliados, inimigos) {
        const opcoes = [
            { tipo: "atacar", alvo: sortear(inimigos) },
            { tipo: "defender", alvo: p },
            { tipo: "habilidade", alvo: p.habilidadeEmAliado ? sortear(aliados) : sortear(inimigos) },
        ];
        if (p.ultimatePronta)
            opcoes.push({ tipo: "ultimate", alvo: sortear(inimigos) });
        return sortear(opcoes);
    }
}
export const ESTRATEGIAS = {
    agressiva: () => new IAAgressiva(),
    defensiva: () => new IADefensiva(),
    aleatoria: () => new IAAleatoria(),
};
