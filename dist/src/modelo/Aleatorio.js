// Sorteio com semente (mulberry32): a mesma semente repete a mesma luta.
// Sem semente, usa Math.random. O desafio diário e o link de replay dependem disso.
let estado = null;
export function semear(semente) {
    estado = semente === null ? null : (semente >>> 0);
}
export function aleatorio() {
    if (estado === null)
        return Math.random();
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export function sortear(lista) {
    return lista[Math.floor(aleatorio() * lista.length)];
}
// Semente a partir de um texto (ex.: a data do desafio)
export function sementeDe(texto) {
    let h = 2166136261;
    for (let i = 0; i < texto.length; i++)
        h = Math.imul(h ^ texto.charCodeAt(i), 16777619);
    return h >>> 0;
}
export function novaSemente() {
    return Math.floor(Math.random() * 4294967296);
}
