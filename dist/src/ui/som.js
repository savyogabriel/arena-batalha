// Efeitos sonoros e trilha 8-bit sintetizados com Web Audio: nenhum arquivo de áudio.
let ctx = null;
let somLigado = localStorage.getItem("som") !== "0";
// Ligada por padrão; o navegador só deixa tocar depois do primeiro clique
let musicaLigada = localStorage.getItem("musica") !== "0";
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
const FAIXAS = {
    // Abertura da landing page: heroica, em tom maior
    titulo: [
        { nome: "Chamado da Arena", bpm: 132, estilo: "epico", timbre: "square", acordes: ["C", "G", "Am", "F"],
            a: "C5 - G4 C5 E5 - G5 - | D5 - B4 D5 G5 - - - | E5 - C5 E5 A5 - G5 E5 | F5 - A5 - C6 - - -",
            b: "G5 - C6 - B5 - G5 - | D6 - B5 G5 D5 - G5 B5 | C6 - A5 E5 A5 - C6 E6 | D6 - C6 A5 F5 - G5 -" },
        { nome: "Estandartes", bpm: 124, estilo: "epico", timbre: "square", acordes: ["D", "Bm", "G", "A"],
            a: "D5 - F#5 A5 D6 - C#6 B5 | B5 - F#5 - D5 - F#5 - | G5 - B5 D6 G5 - B5 - | A5 - - - E5 - C#5 -",
            b: "F#5 - G5 A5 - F#5 D5 - | B5 - A5 F#5 - D5 B4 - | G5 - A5 B5 D6 - B5 G5 | A5 - C#6 - E6 - - -" },
    ],
    menu: [
        { nome: "Taverna", bpm: 112, estilo: "calmo", timbre: "triangle", acordes: ["C", "Am", "F", "G"],
            a: "E5 - G5 - C6 - B5 A5 | A5 - E5 - C5 - E5 - | F5 - A5 - C6 - A5 F5 | G5 - - - D5 - G5 -",
            b: "C6 - B5 G5 A5 - E5 - | C5 - D5 E5 A5 - G5 E5 | F5 - E5 D5 C5 - A4 C5 | B4 - D5 - G5 - F5 D5" },
        { nome: "Estrada", bpm: 96, estilo: "calmo", timbre: "square", acordes: ["G", "Em", "C", "D"],
            a: "B4 - D5 G5 - - F#5 E5 | E5 - - B4 G5 - E5 - | C5 - E5 G5 - - E5 C5 | D5 - - - A4 - F#5 -",
            b: "G5 - A5 B5 - G5 D5 - | E5 - G5 B5 - A5 G5 - | E5 - C5 E5 G5 - C6 - | A5 - G5 F#5 D5 - - -" },
        { nome: "Fogueira", bpm: 88, estilo: "calmo", timbre: "triangle", acordes: ["Dm", "Bb", "F", "C"],
            a: "A4 - D5 - F5 - E5 D5 | D5 - - - F5 - Bb5 - | A5 - - F5 C5 - F5 A5 | G5 - - - E5 - C5 -",
            b: "D6 - - C6 A5 - F5 - | F5 - G5 A5 Bb5 - D6 - | C6 - A5 F5 A5 - C6 - | G5 - E5 - C5 - - -" },
    ],
    batalha: [
        { nome: "Choque de Aço", bpm: 160, estilo: "epico", timbre: "square", acordes: ["Dm", "Bb", "C", "A"],
            a: "D5 - A4 D5 F5 - E5 D5 | F5 - D5 F5 Bb5 - A5 G5 | E5 - C5 E5 G5 - F5 E5 | A5 - - - C#5 - E5 -",
            b: "D6 - C6 A5 - F5 G5 A5 | Bb5 - A5 G5 - F5 D5 F5 | G5 - F5 E5 - C5 E5 G5 | A5 - G5 F5 E5 C#5 A4 -" },
        { nome: "Fúria", bpm: 150, estilo: "epico", timbre: "square", acordes: ["Em", "C", "D", "B"],
            a: "E5 . E5 G5 B5 - A5 G5 | C6 - B5 A5 G5 - E5 - | D5 - F#5 A5 D6 - C6 A5 | B5 - - - D#5 - F#5 -",
            b: "G5 - F#5 E5 B4 - E5 G5 | A5 - G5 E5 C5 - E5 A5 | F#5 - A5 D6 C6 - A5 F#5 | B5 - A5 G5 F#5 - D#5 -" },
        { nome: "Cerco", bpm: 140, estilo: "epico", timbre: "sawtooth", acordes: ["Cm", "Ab", "Eb", "G"],
            a: "C5 - - G4 C5 Eb5 G5 - | Ab5 - G5 F5 Eb5 - C5 - | Bb4 - Eb5 G5 Bb5 - G5 Eb5 | D5 - B4 - G4 - B4 D5",
            b: "G5 - Ab5 G5 F5 - Eb5 D5 | Eb5 - C5 Ab4 C5 Eb5 Ab5 - | G5 - Bb5 G5 Eb5 - Bb4 Eb5 | D5 - F5 - B5 - D6 -" },
        { nome: "Lâminas ao Vento", bpm: 168, estilo: "epico", timbre: "square", acordes: ["Am", "G", "F", "E"],
            a: "A5 - E5 A5 C6 - B5 A5 | G5 - D5 G5 B5 - A5 G5 | F5 - C5 F5 A5 - G5 F5 | E5 - G#5 - B5 - E6 -",
            b: "C6 - D6 E6 - D6 C6 B5 | B5 - C6 D6 - C6 B5 G5 | A5 - B5 C6 - A5 F5 A5 | G#5 - E5 G#5 B5 - G#5 -" },
    ],
    chefe: [
        { nome: "Trono Sombrio", bpm: 172, estilo: "chefe", timbre: "sawtooth", acordes: ["Am", "F", "Dm", "E"],
            a: "A4 C5 E5 A5 G#5 - E5 - | F5 - A5 C6 B5 - A5 - | D5 F5 A5 D6 C6 - A5 F5 | E5 - G#5 B5 E6 - D6 B5",
            b: "A5 - - E5 A5 - C6 B5 | A5 - - F5 C6 - D6 C6 | D6 - C6 A5 F5 - D5 F5 | E5 - F5 E5 D#5 - E5 -" },
        { nome: "Coroa de Cinzas", bpm: 164, estilo: "chefe", timbre: "square", acordes: ["Em", "F", "Em", "D#dim"],
            a: "E5 - B4 E5 G5 - F#5 E5 | F5 - C5 F5 A5 - G5 F5 | E5 G5 B5 E6 D6 - B5 G5 | D#5 - F#5 A5 C6 - B5 -",
            b: "E6 - - B5 G5 - E5 - | F5 - A5 C6 F6 - E6 C6 | B5 - G5 E5 G5 - B5 E6 | D#6 - C6 A5 F#5 - D#5 -" },
    ],
};
const NOTAS = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const freqMidi = (m) => 440 * Math.pow(2, (m - 69) / 12);
function midiDe(nome) {
    const m = /^([A-G])([#b]?)(-?\d)$/.exec(nome);
    return NOTAS[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (Number(m[3]) + 1) * 12;
}
// Acorde → notas MIDI a partir da oitava 3 ("Am", "Bb", "D#dim")
function acorde(nome) {
    const m = /^([A-G][#b]?)(m|dim)?$/.exec(nome);
    const raiz = midiDe(m[1] + "3");
    return m[2] === "dim" ? [raiz, raiz + 3, raiz + 6] : m[2] === "m" ? [raiz, raiz + 3, raiz + 7] : [raiz, raiz + 4, raiz + 7];
}
// Melodia em colcheias: nota, "-" segura a anterior, "." pausa. Vira [midi|null, duração em colcheias]
function melodia(texto) {
    const tokens = texto.replace(/\|/g, " ").split(/\s+/).filter(Boolean);
    const saida = tokens.map(() => null);
    let ultima = -1;
    tokens.forEach((t, i) => {
        if (t === "-") {
            if (ultima >= 0)
                saida[ultima][1]++;
            return;
        }
        if (t === ".") {
            ultima = -1;
            return;
        }
        saida[i] = [midiDe(t), 1];
        ultima = i;
    });
    return saida;
}
let ruidoBuffer = null;
function bufferRuido(c) {
    if (!ruidoBuffer) {
        ruidoBuffer = c.createBuffer(1, c.sampleRate, c.sampleRate);
        const d = ruidoBuffer.getChannelData(0);
        for (let i = 0; i < d.length; i++)
            d[i] = Math.random() * 2 - 1;
    }
    return ruidoBuffer;
}
function tom(c, saida, t, freq, dur, tipo, vol, deslizarPara, vibrato = false) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, t);
    if (deslizarPara)
        osc.frequency.exponentialRampToValueAtTime(deslizarPara, t + dur);
    if (vibrato && dur > 0.25) {
        const lfo = c.createOscillator(), prof = c.createGain();
        lfo.frequency.value = 6;
        prof.gain.setValueAtTime(0, t);
        prof.gain.linearRampToValueAtTime(freq * 0.012, t + dur);
        lfo.connect(prof).connect(osc.frequency);
        lfo.start(t);
        lfo.stop(t + dur + 0.02);
    }
    g.gain.setValueAtTime(vol, t);
    g.gain.setValueAtTime(vol, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(saida);
    osc.start(t);
    osc.stop(t + dur + 0.02);
}
function batida(c, saida, t, peca, vol = 1) {
    if (peca === "bumbo") {
        tom(c, saida, t, 150, 0.12, "sine", 0.22 * vol, 40);
        return;
    }
    const fonte = c.createBufferSource(), g = c.createGain(), filtro = c.createBiquadFilter();
    fonte.buffer = bufferRuido(c);
    filtro.type = peca === "chimbal" ? "highpass" : "bandpass";
    filtro.frequency.value = peca === "chimbal" ? 7000 : 1800;
    const dur = peca === "chimbal" ? 0.04 : 0.13;
    g.gain.setValueAtTime((peca === "chimbal" ? 0.04 : 0.11) * vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    fonte.connect(filtro).connect(g).connect(saida);
    fonte.start(t, Math.random() * 0.5, dur + 0.02);
    if (peca === "caixa")
        tom(c, saida, t, 220, 0.06, "triangle", 0.05 * vol, 120);
}
let tocando = null;
let ambienteAtual = "menu";
let timerAmbiente = null;
const ultimaFaixa = {};
// Arranjo de 4 seções (4 compassos cada): A, A com harmonia, B, A uma oitava acima no chefe
const ARRANJO = ["A", "A2", "B", "A3"];
function agendarPasso(c, s, t) {
    const { faixa } = s;
    const semicolcheia = 60 / faixa.bpm / 4;
    const passoNaSecao = s.passo % 64;
    const secao = ARRANJO[Math.floor(s.passo / 64) % ARRANJO.length];
    const compasso = Math.floor(passoNaSecao / 16);
    const noCompasso = passoNaSecao % 16;
    const notas = acorde(faixa.acordes[compasso % faixa.acordes.length]);
    const epico = faixa.estilo !== "calmo";
    const ultimoCompasso = compasso === 3;
    // Na segunda volta da faixa, as variações trocam de lugar
    const variante = s.volta % 2 === 1;
    // Bateria
    if (epico) {
        const viradaFinal = ultimoCompasso && noCompasso >= 12;
        if (viradaFinal)
            batida(c, s.saida, t, "caixa", 0.6 + (noCompasso - 12) * 0.15);
        else {
            if (noCompasso === 0 || noCompasso === 8 || noCompasso === 6 || (faixa.estilo === "chefe" && (noCompasso === 10 || noCompasso === 3)))
                batida(c, s.saida, t, "bumbo");
            if (noCompasso === 4 || noCompasso === 12)
                batida(c, s.saida, t, "caixa");
            if (noCompasso % 2 === 0 || (faixa.estilo === "chefe" && secao === "B"))
                batida(c, s.saida, t, "chimbal", noCompasso % 4 === 2 ? 1.3 : 0.8);
        }
        if (passoNaSecao === 0 && (secao === "B" || secao === "A3")) {
            ruidoPrato(c, s.saida, t);
        }
    }
    else if (secao !== "A") {
        if (noCompasso === 0)
            batida(c, s.saida, t, "bumbo", 0.6);
        if (noCompasso === 8)
            batida(c, s.saida, t, "caixa", 0.35);
        if (noCompasso % 4 === 2)
            batida(c, s.saida, t, "chimbal", 0.5);
    }
    // Baixo: galope de colcheias no épico, semicolcheias no chefe, raiz e quinta no calmo
    const raiz = notas[0] - 12;
    if (faixa.estilo === "chefe")
        tom(c, s.saida, t, freqMidi(noCompasso % 4 === 3 ? raiz + 12 : raiz), semicolcheia * 0.9, "square", 0.045);
    else if (epico) {
        if (noCompasso % 2 === 0)
            tom(c, s.saida, t, freqMidi(noCompasso % 4 === 2 ? raiz + 12 : raiz), semicolcheia * 1.8, "square", 0.045);
    }
    else if (noCompasso === 0 || noCompasso === 8)
        tom(c, s.saida, t, freqMidi(noCompasso === 0 ? raiz : raiz + 7), semicolcheia * 7, "triangle", 0.07);
    // Arpejo de fundo (sobe e desce; na variante, desce e sobe)
    const ordem = [0, 1, 2, 1];
    const idx = ordem[(noCompasso + (variante ? 2 : 0)) % 4];
    if (epico || noCompasso % 2 === 0)
        tom(c, s.saida, t, freqMidi(notas[idx] + (epico ? 12 : 24)), semicolcheia * (epico ? 0.9 : 1.8), epico ? "square" : "triangle", epico ? 0.014 : 0.02);
    // Melodia (colcheias)
    if (noCompasso % 2 !== 0)
        return;
    const linha = secao === "B" ? s.b : s.a;
    const evento = linha[(compasso * 8 + noCompasso / 2) % linha.length];
    if (!evento)
        return;
    let [midi, colcheias] = evento;
    if (secao === "A3" && (faixa.estilo === "chefe" || variante))
        midi += 12;
    if (midi > 96)
        midi -= 12;
    const dur = colcheias * semicolcheia * 2 * 0.95;
    const timbre = variante && faixa.timbre === "square" ? "sawtooth" : faixa.timbre;
    const volLead = timbre === "sawtooth" ? 0.022 : timbre === "triangle" ? 0.06 : 0.03;
    tom(c, s.saida, t, freqMidi(midi), dur, timbre, volLead, undefined, true);
    // Harmonia uma terça abaixo (nota do acorde mais próxima) no A2 e no B do épico
    if (secao === "A2" || (epico && secao === "B")) {
        const candidatas = [...notas, ...notas.map(n => n + 12), ...notas.map(n => n + 24), ...notas.map(n => n + 36)].filter(n => n < midi - 2);
        const voz = candidatas.length ? Math.max(...candidatas) : midi - 12;
        tom(c, s.saida, t, freqMidi(voz), dur, "triangle", 0.035);
    }
}
function ruidoPrato(c, saida, t) {
    const fonte = c.createBufferSource(), g = c.createGain(), filtro = c.createBiquadFilter();
    fonte.buffer = bufferRuido(c);
    filtro.type = "highpass";
    filtro.frequency.value = 4000;
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    fonte.connect(filtro).connect(g).connect(saida);
    fonte.start(t, 0, 0.95);
}
function sortearFaixa(amb) {
    const opcoes = FAIXAS[amb].filter(f => f.nome !== ultimaFaixa[amb]);
    const f = opcoes[Math.floor(Math.random() * opcoes.length)] ?? FAIXAS[amb][0];
    ultimaFaixa[amb] = f.nome;
    return f;
}
function pararFaixa() {
    if (!tocando || !ctx) {
        tocando = null;
        return;
    }
    const g = tocando.saida.gain, t = ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(0, t + 0.4);
    const saida = tocando.saida;
    setTimeout(() => saida.disconnect(), 800);
    tocando = null;
}
function comecarFaixa(amb) {
    const c = audio();
    if (!c)
        return;
    pararFaixa();
    const faixa = sortearFaixa(amb);
    const saida = c.createGain();
    saida.gain.setValueAtTime(0, c.currentTime);
    saida.gain.linearRampToValueAtTime(0.8, c.currentTime + 0.5);
    saida.connect(c.destination);
    tocando = { faixa, a: melodia(faixa.a), b: melodia(faixa.b), passo: 0, proximo: c.currentTime + 0.1, volta: 0, saida, ambiente: amb };
}
function relogio() {
    if (!tocando || !ctx)
        return;
    // Agenda um pouco à frente do relógio do áudio: o ritmo não depende do setInterval
    while (tocando.proximo < ctx.currentTime + 0.15) {
        agendarPasso(ctx, tocando, tocando.proximo);
        tocando.proximo += 60 / tocando.faixa.bpm / 4;
        tocando.passo++;
        if (tocando.passo % (64 * ARRANJO.length) === 0) {
            tocando.volta++;
            // No menu, troca de faixa a cada duas voltas; na luta, segue na mesma (com variações)
            if ((tocando.ambiente === "menu" || tocando.ambiente === "titulo") && tocando.volta >= 2) {
                comecarFaixa(tocando.ambiente);
                return;
            }
        }
    }
}
function atualizarMusica() {
    if (timerMusica !== null) {
        clearInterval(timerMusica);
        timerMusica = null;
    }
    if (!musicaLigada) {
        pararFaixa();
        return;
    }
    comecarFaixa(ambienteAtual);
    timerMusica = window.setInterval(relogio, 40);
}
// Troca o clima da música: "batalha" sorteia uma trilha épica, "chefe" a do chefe.
// atrasoSeg deixa a fanfarra de vitória/derrota tocar sozinha antes de voltar ao menu.
export function definirAmbiente(amb, atrasoSeg = 0) {
    if (timerAmbiente !== null) {
        clearTimeout(timerAmbiente);
        timerAmbiente = null;
    }
    ambienteAtual = amb;
    if (!musicaLigada || !ctx)
        return;
    if ((amb === "menu" || amb === "titulo") && tocando?.ambiente === amb)
        return;
    if (atrasoSeg > 0) {
        pararFaixa();
        timerAmbiente = window.setTimeout(() => { timerAmbiente = null; if (musicaLigada && ambienteAtual === amb)
            atualizarMusica(); }, atrasoSeg * 1000);
    }
    else
        atualizarMusica();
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
    // pointerdown nem sempre conta como gesto do usuário (toque, alguns navegadores): o áudio
    // nasceria suspenso. Tenta em cada gesto até o contexto estar de fato rodando.
    const eventos = ["pointerdown", "pointerup", "click", "keydown", "touchend"];
    const iniciar = (e) => {
        // O próprio botão de música decide sozinho (senão o clique ligaria e desligaria)
        if (e.target?.closest?.("#alternar-musica"))
            return;
        if (!musicaLigada)
            return;
        if (!tocando)
            atualizarMusica();
        else if (ctx?.state === "suspended")
            ctx.resume();
        if (ctx?.state === "running")
            eventos.forEach(ev => document.removeEventListener(ev, iniciar));
        else
            ctx?.resume().then(() => { if (ctx?.state === "running")
                eventos.forEach(ev => document.removeEventListener(ev, iniciar)); });
    };
    eventos.forEach(ev => document.addEventListener(ev, iniciar));
    // Tenta já ao abrir: funciona se o navegador permitir autoplay neste site
    // (Chrome libera para sites que a pessoa já usa com som, ou se ela permitir "Som" no site)
    if (musicaLigada) {
        const c = audio();
        c?.resume().then(() => {
            if (c.state !== "running" || !musicaLigada)
                return;
            if (!tocando)
                atualizarMusica();
            eventos.forEach(ev => document.removeEventListener(ev, iniciar));
        }).catch(() => { });
    }
}
