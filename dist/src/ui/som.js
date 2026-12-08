// Efeitos sonoros e trilha 8-bit sintetizados com Web Audio: nenhum arquivo de áudio.
let ctx = null;
let somLigado = localStorage.getItem("som") !== "0";
let musicaLigada = localStorage.getItem("musica") === "1";
let timerMusica = null;
function audio() {
    if (!somLigado && !musicaLigada)
        return null;
    if (!ctx) {
        try {
            ctx = new AudioContext();
        }
        catch {
            return null;
        }
    }
    if (ctx.state === "suspended")
        ctx.resume();
    return ctx;
}
function nota(freq, inicio, dur, tipo = "square", volume = 0.06, deslizarPara) {
    const c = audio();
    if (!c)
        return;
    const t = c.currentTime + inicio;
    const osc = c.createOscillator();
    const ganho = c.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, t);
    if (deslizarPara)
        osc.frequency.exponentialRampToValueAtTime(deslizarPara, t + dur);
    ganho.gain.setValueAtTime(volume, t);
    ganho.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(ganho).connect(c.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
}
function ruido(dur, volume = 0.08) {
    const c = audio();
    if (!c)
        return;
    const buffer = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const dados = buffer.getChannelData(0);
    for (let i = 0; i < dados.length; i++)
        dados[i] = (Math.random() * 2 - 1) * (1 - i / dados.length);
    const fonte = c.createBufferSource();
    const ganho = c.createGain();
    ganho.gain.value = volume;
    fonte.buffer = buffer;
    fonte.connect(ganho).connect(c.destination);
    fonte.start();
}
export function tocarSom(som) {
    if (!somLigado)
        return;
    switch (som) {
        case "golpe":
            ruido(0.08);
            nota(180, 0, 0.08, "square", 0.05, 90);
            break;
        case "critico":
            ruido(0.12, 0.1);
            nota(660, 0, 0.06);
            nota(880, 0.06, 0.1);
            break;
        case "esquiva":
            nota(500, 0, 0.12, "triangle", 0.05, 1200);
            break;
        case "cura":
            [523, 659, 784].forEach((f, i) => nota(f, i * 0.07, 0.12, "triangle", 0.05));
            break;
        case "efeito":
            nota(330, 0, 0.1, "sawtooth", 0.03, 220);
            break;
        case "queda":
            nota(300, 0, 0.4, "square", 0.05, 60);
            break;
        case "ultimate":
            ruido(0.3, 0.1);
            [262, 392, 523, 784].forEach((f, i) => nota(f, i * 0.05, 0.2, "sawtooth", 0.04));
            break;
        case "vitoria":
            [523, 659, 784, 1047, 784, 1047].forEach((f, i) => nota(f, i * 0.12, 0.16));
            break;
        case "derrota":
            [392, 349, 311, 262].forEach((f, i) => nota(f, i * 0.18, 0.22, "triangle"));
            break;
        case "clique":
            nota(800, 0, 0.03, "square", 0.03);
            break;
        // Interface
        case "cursor":
            nota(1200, 0, 0.025, "square", 0.015);
            break;
        case "aba":
            nota(660, 0, 0.04, "square", 0.03);
            nota(990, 0.04, 0.05, "square", 0.025);
            break;
        case "pagina":
            [392, 523, 659].forEach((f, i) => nota(f, i * 0.05, 0.09, "triangle", 0.045));
            break;
        case "selecionar":
            nota(587, 0, 0.05, "square", 0.035);
            nota(880, 0.05, 0.08, "square", 0.03);
            break;
        case "desmarcar":
            nota(700, 0, 0.05, "square", 0.03, 400);
            break;
        case "alternar":
            nota(520, 0, 0.035, "triangle", 0.05);
            break;
        case "equipar":
            ruido(0.04, 0.05);
            nota(1400, 0.02, 0.07, "triangle", 0.04);
            nota(1870, 0.07, 0.08, "triangle", 0.03);
            break;
        case "moeda":
            nota(988, 0, 0.06, "square", 0.04);
            nota(1319, 0.06, 0.22, "square", 0.04);
            break;
        case "forja":
            [0, 0.16, 0.32].forEach(t => { nota(1760, t, 0.12, "square", 0.03, 1400); nota(110, t, 0.08, "square", 0.04); });
            [523, 784, 1047].forEach((f, i) => nota(f, 0.5 + i * 0.09, 0.16, "triangle", 0.05));
            break;
        case "talento":
            [659, 831, 988, 1319].forEach((f, i) => nota(f, i * 0.06, 0.14, "triangle", 0.045));
            break;
        case "conquista":
            [784, 988, 1175, 1568].forEach((f, i) => nota(f, i * 0.08, 0.18, "square", 0.035));
            nota(1568, 0.34, 0.4, "triangle", 0.04);
            break;
        case "erro":
            nota(196, 0, 0.09, "square", 0.04);
            nota(165, 0.1, 0.16, "square", 0.04);
            break;
        case "remover":
            nota(440, 0, 0.12, "sawtooth", 0.03, 110);
            break;
        case "iniciar":
            ruido(0.15, 0.06);
            [196, 262, 330, 392].forEach((f, i) => nota(f, i * 0.07, 0.12, "square", 0.04));
            nota(523, 0.3, 0.3, "square", 0.04);
            break;
        case "abrir":
            nota(440, 0, 0.06, "triangle", 0.04, 660);
            break;
        case "fala":
            nota(520 + Math.random() * 120, 0, 0.025, "square", 0.012);
            break;
    }
}
// Trilha: arpejo em loop, 4 compassos
const TRILHA = [220, 262, 330, 262, 196, 247, 294, 247, 175, 220, 262, 220, 196, 247, 294, 392];
function tocarCompasso(passo) {
    const base = TRILHA[passo % TRILHA.length];
    nota(base, 0, 0.18, "triangle", 0.035);
    if (passo % 4 === 0)
        nota(base / 2, 0, 0.4, "square", 0.02);
}
function atualizarMusica() {
    if (timerMusica !== null) {
        clearInterval(timerMusica);
        timerMusica = null;
    }
    if (!musicaLigada)
        return;
    let passo = 0;
    timerMusica = window.setInterval(() => tocarCompasso(passo++), 220);
}
export function somAtivo() { return somLigado; }
export function musicaAtiva() { return musicaLigada; }
export function alternarSom() {
    somLigado = !somLigado;
    localStorage.setItem("som", somLigado ? "1" : "0");
    if (somLigado)
        tocarSom("clique");
    return somLigado;
}
export function alternarMusica() {
    musicaLigada = !musicaLigada;
    localStorage.setItem("musica", musicaLigada ? "1" : "0");
    atualizarMusica();
    return musicaLigada;
}
// O navegador só deixa tocar som depois de um clique: a música começa no primeiro clique
export function iniciarAudioNoPrimeiroClique() {
    const iniciar = () => { if (musicaLigada)
        atualizarMusica(); };
    document.addEventListener("pointerdown", iniciar, { once: true });
}
