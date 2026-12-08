export function registrarNoBestiario(bestiario, oponentes, venceu, empate = false) {
    for (const o of oponentes) {
        const r = bestiario[o.classe] ?? (bestiario[o.classe] = { enfrentados: 0, vitorias: 0, derrotas: 0, maiorGolpe: 0 });
        r.enfrentados++;
        if (!empate)
            venceu ? r.vitorias++ : r.derrotas++;
        r.maiorGolpe = Math.max(r.maiorGolpe, o.estatisticas.maiorGolpe);
    }
}
