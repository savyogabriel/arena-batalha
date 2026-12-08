export const NIVEIS_DE_TALENTO = [3, 6, 9];
export const TALENTOS = [
    { id: "forca", nivel: 3, nome: "Força bruta", icone: "💪", descricao: "+3 de ataque.", passiva: { ataque: 3 } },
    { id: "vigor", nivel: 3, nome: "Vigor", icone: "❤", descricao: "+18 de vida máxima.", passiva: { vida: 18 } },
    { id: "vampirismo", nivel: 6, nome: "Vampirismo", icone: "🩸", descricao: "Recupera 12% do dano que causa.", passiva: { rouboVida: 0.12 } },
    { id: "regeneracao", nivel: 6, nome: "Regeneração", icone: "🌿", descricao: "Recupera 3 de vida no início de cada turno.", passiva: { regeneracao: 3 } },
    { id: "pele", nivel: 9, nome: "Pele de ferro", icone: "🛡", descricao: "+3 de defesa.", passiva: { defesa: 3 } },
    { id: "adrenalina", nivel: 9, nome: "Adrenalina", icone: "⚡", descricao: "Começa a luta com +25 de energia e tem +2 de velocidade.", passiva: { energiaInicial: 25, velocidade: 2 } },
];
export function talentoPorId(id) {
    return TALENTOS.find(t => t.id === id);
}
export function opcoesDoNivel(nivel) {
    return TALENTOS.filter(t => t.nivel === nivel);
}
export function somarPassivas(lista) {
    const total = { ataque: 0, vida: 0, defesa: 0, velocidade: 0, rouboVida: 0, regeneracao: 0, energiaInicial: 0 };
    for (const p of lista) {
        for (const chave of Object.keys(total))
            total[chave] += p[chave] ?? 0;
    }
    return total;
}
export function descreverPassiva(p) {
    const partes = [];
    if (p.rouboVida)
        partes.push(`rouba ${Math.round(p.rouboVida * 100)}% do dano como vida`);
    if (p.regeneracao)
        partes.push(`regenera ${p.regeneracao} por turno`);
    if (p.energiaInicial)
        partes.push(`+${p.energiaInicial} energia inicial`);
    return partes.join(", ");
}
