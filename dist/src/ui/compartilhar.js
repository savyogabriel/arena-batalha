import { criarPersonagem } from "../modelo/Fabrica.js";
import { equipamentoPorNome } from "../modelo/Equipamento.js";
import { aparencias } from "./sprites.js";
export function fichaDe(p) {
    return { t: p.classe, i: p.id, n: p.nome, nv: p.nivel, eq: p.equipamentos.map(e => e.nome), tal: p.talentos, l: p.linha, ap: aparencias.get(p.id) };
}
export function lutadorDe(f) {
    const p = criarPersonagem(f.t, f.i, f.n);
    p.definirProgresso(f.nv, 0, f.tal);
    for (const nome of f.eq) {
        const item = equipamentoPorNome(nome);
        if (item) {
            try {
                p.equipar(item);
            }
            catch { /* ignora */ }
        }
    }
    p.linha = f.l;
    if (f.ap && !aparencias.has(f.i))
        aparencias.set(f.i, f.ap);
    return p;
}
// base64 que aceita acentos e pode ir na URL
export function codificar(luta) {
    const bytes = new TextEncoder().encode(JSON.stringify(luta));
    let bin = "";
    bytes.forEach(b => bin += String.fromCharCode(b));
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodificar(texto) {
    try {
        const bin = atob(texto.replace(/-/g, "+").replace(/_/g, "/"));
        const dados = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
        return dados && dados.v === 1 && Array.isArray(dados.a) ? dados : null;
    }
    catch {
        return null;
    }
}
