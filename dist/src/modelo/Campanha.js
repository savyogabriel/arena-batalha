import { Chefe } from "./Chefe.js";
import { criarPersonagem, TIPOS } from "./Fabrica.js";
import { CampanhaInvalidaError } from "./Erros.js";
import { aleatorio, sortear } from "./Aleatorio.js";
export const CAMADAS = 7; // a última é o chefe
export const ICONES_NO = { combate: "⚔", elite: "💀", evento: "❓", loja: "🛒", descanso: "🔥", chefe: "👑" };
export const RELIQUIAS = [
    { id: "dente", nome: "Dente de dragão", icone: "🦷", descricao: "+4 de ataque", bonus: { ataque: 4 }, preco: 45 },
    { id: "pena", nome: "Pena de fênix", icone: "🪶", descricao: "+25 de vida máxima", bonus: { vida: 25 }, preco: 40 },
    { id: "casco", nome: "Casco de tartaruga", icone: "🐢", descricao: "+3 de defesa", bonus: { defesa: 3 }, preco: 50 },
    { id: "asa", nome: "Asa de morcego", icone: "🦇", descricao: "+3 de velocidade", bonus: { velocidade: 3 }, preco: 35 },
    { id: "coracao", nome: "Coração de golem", icone: "🪨", descricao: "+40 de vida máxima, -1 de velocidade", bonus: { vida: 40, velocidade: -1 }, preco: 55 },
    { id: "olho", nome: "Olho do ciclope", icone: "👁", descricao: "+6 de ataque, -10 de vida máxima", bonus: { ataque: 6, vida: -10 }, preco: 50 },
    { id: "trevo", nome: "Trevo de quatro folhas", icone: "🍀", descricao: "+2 de ataque, +10 de vida e +1 de defesa", bonus: { ataque: 2, vida: 10, defesa: 1 }, preco: 60 },
];
export const EVENTOS = [
    { titulo: "Fonte encantada", texto: "Uma fonte brilha no meio da floresta.", opcoes: [
            { rotulo: "Beber (cura 35% da vida)", resolver: c => `Você recupera ${c.curar(0.35)} de vida.` },
            { rotulo: "Jogar uma moeda (−10 ouro, +1 relíquia ao acaso)", resolver: c => {
                    if (c.ouro < 10)
                        return "Você não tem ouro. A fonte fica em silêncio.";
                    c.gastar(10);
                    const r = c.ganharReliquiaAleatoria();
                    return r ? `A fonte devolve ${r.icone} ${r.nome}!` : "A fonte não tem mais nada a oferecer.";
                } },
        ] },
    { titulo: "Altar de sangue", texto: "Um altar pede um sacrifício.", opcoes: [
            { rotulo: "Sangrar (−20% da vida, +1 relíquia)", resolver: c => {
                    c.ferir(0.2);
                    const r = c.ganharReliquiaAleatoria();
                    return r ? `Dói, mas você recebe ${r.icone} ${r.nome}.` : "O altar aceita o sangue, mas não tem mais nada.";
                } },
            { rotulo: "Ir embora", resolver: () => "Você segue o caminho, sem olhar para trás." },
        ] },
    { titulo: "Baú esquecido", texto: "Um baú velho, meio enterrado.", opcoes: [
            { rotulo: "Abrir (ouro, ou uma armadilha)", resolver: c => {
                    if (aleatorio() < 0.7) {
                        const o = 25 + Math.floor(aleatorio() * 25);
                        c.ganharOuro(o);
                        return `${o} de ouro!`;
                    }
                    c.ferir(0.15);
                    return "Era uma armadilha! Você perde vida.";
                } },
            { rotulo: "Deixar quieto", resolver: () => "Melhor não arriscar." },
        ] },
    { titulo: "Mercador ferido", texto: "Um mercador pede ajuda na estrada.", opcoes: [
            { rotulo: "Ajudar (−15% da vida, +40 ouro)", resolver: c => { c.ferir(0.15); c.ganharOuro(40); return "Agradecido, ele te paga 40 de ouro."; } },
            { rotulo: "Roubar (+20 ouro)", resolver: c => { c.ganharOuro(20); return "Você pega 20 de ouro e foge."; } },
        ] },
];
const NOMES = ["Grak", "Selene", "Vorn", "Mira", "Dusk", "Kael", "Zora", "Brutus", "Lyss", "Orin"];
export class Campanha {
    constructor(heroi) {
        this._mapa = [];
        this._atual = null;
        this._ouro = 0;
        this._reliquias = [];
        this._fim = null;
        this._emCombate = false;
        this._eventoAtual = null;
        this._lojaAtual = null;
        this._lutasVencidas = 0;
        this._heroi = heroi;
        heroi.restaurar();
        this._vida = heroi.vidaMaxima;
        this.gerarMapa();
    }
    get heroi() { return this._heroi; }
    get mapa() { return this._mapa; }
    get atual() { return this._atual; }
    get vida() { return this._vida; }
    get ouro() { return this._ouro; }
    get reliquias() { return [...this._reliquias]; }
    get terminou() { return this._fim !== null; }
    get venceu() { return this._fim === "vitoria"; }
    get emCombate() { return this._emCombate; }
    get eventoAtual() { return this._eventoAtual; }
    get lojaAtual() { return this._lojaAtual; }
    get lutasVencidas() { return this._lutasVencidas; }
    get ocupado() { return this._emCombate || !!this._eventoAtual || !!this._lojaAtual; }
    // Vida máxima com as relíquias
    get vidaMaxima() {
        return this._heroi.vidaMaxima + this._reliquias.reduce((s, r) => s + (r.bonus.vida ?? 0), 0);
    }
    gerarMapa() {
        let id = 0;
        const camadas = [];
        for (let c = 0; c < CAMADAS; c++) {
            const ultima = c === CAMADAS - 1;
            const quantidade = ultima ? 1 : c === 0 ? 2 : 2 + Math.floor(aleatorio() * 2);
            const camada = [];
            for (let i = 0; i < quantidade; i++) {
                let tipo = ultima ? "chefe" : c === 0 ? "combate" : sortear(["combate", "combate", "elite", "evento", "evento", "loja", "descanso"]);
                if (c === CAMADAS - 2 && i === 0)
                    tipo = "descanso"; // sempre há como descansar antes do chefe
                camada.push({ id: id++, camada: c, tipo, ligacoes: [] });
            }
            camadas.push(camada);
        }
        // Cada nó leva a 1 ou 2 nós da camada seguinte, e todo nó da seguinte é alcançável
        for (let c = 0; c < CAMADAS - 1; c++) {
            const atual = camadas[c], prox = camadas[c + 1];
            atual.forEach((no, i) => {
                const base = Math.min(prox.length - 1, Math.floor((i / atual.length) * prox.length));
                no.ligacoes.push(prox[base].id);
                if (base + 1 < prox.length && aleatorio() < 0.5)
                    no.ligacoes.push(prox[base + 1].id);
            });
            prox.forEach(n => {
                if (!atual.some(a => a.ligacoes.includes(n.id)))
                    atual[atual.length - 1].ligacoes.push(n.id);
            });
        }
        this._mapa = camadas.flat();
    }
    no(id) {
        const no = this._mapa.find(n => n.id === id);
        if (!no)
            throw new CampanhaInvalidaError("esse lugar não existe no mapa.");
        return no;
    }
    // Para onde dá para ir agora
    opcoes() {
        if (this.terminou || this.ocupado)
            return [];
        if (!this._atual)
            return this._mapa.filter(n => n.camada === 0);
        return this._atual.ligacoes.map(id => this.no(id));
    }
    // Entra num nó. Combate: a interface monta a luta com inimigos(). Os outros resolvem aqui.
    entrar(id) {
        if (this.terminou)
            throw new CampanhaInvalidaError("a jornada já acabou.");
        if (this.ocupado)
            throw new CampanhaInvalidaError("termine o que está fazendo antes de seguir.");
        const no = this.no(id);
        if (!this.opcoes().includes(no))
            throw new CampanhaInvalidaError("não há caminho até lá.");
        this._atual = no;
        if (no.tipo === "combate" || no.tipo === "elite" || no.tipo === "chefe")
            this._emCombate = true;
        else if (no.tipo === "evento")
            this._eventoAtual = sortear(EVENTOS);
        else if (no.tipo === "loja") {
            const livres = RELIQUIAS.filter(r => !this._reliquias.includes(r));
            const oferta = [];
            while (oferta.length < 3 && oferta.length < livres.length) {
                const r = sortear(livres);
                if (!oferta.includes(r))
                    oferta.push(r);
            }
            this._lojaAtual = oferta;
        }
        return no;
    }
    descansar() {
        if (this._atual?.tipo !== "descanso")
            throw new CampanhaInvalidaError("só dá para descansar numa fogueira.");
        return `Você descansa na fogueira e recupera ${this.curar(0.4)} de vida.`;
    }
    // Inimigos do nó de combate atual; ficam mais fortes a cada camada
    inimigos() {
        const no = this._atual;
        if (!no || !this._emCombate)
            throw new CampanhaInvalidaError("não há luta aqui.");
        const c = no.camada;
        if (no.tipo === "chefe")
            return [new Chefe(-900, "Vorthak", "o Devorador", 6)];
        const tipo = sortear(TIPOS);
        const p = criarPersonagem(tipo, -800 - no.id, `${sortear(NOMES)} (${no.tipo === "elite" ? "elite" : tipo})`);
        p.definirProgresso(Math.max(1, this._heroi.nivel - 1) + Math.floor(c / 2) + (no.tipo === "elite" ? 2 : 0), 0);
        return [p];
    }
    // Depois de criar a batalha (que restaura o herói): aplica relíquias e a vida que sobrou
    prepararLuta(heroiDaLuta) {
        this._reliquias.forEach(r => heroiDaLuta.receberBonus(r.bonus));
        heroiDaLuta.definirVida(this._vida);
    }
    concluirCombate(heroiDaLuta, venceu) {
        if (!this._emCombate || !this._atual)
            throw new CampanhaInvalidaError("não há luta para concluir.");
        this._emCombate = false;
        const msgs = [];
        if (!venceu) {
            this._vida = 0;
            this._fim = "derrota";
            msgs.push("Seu herói caiu. A jornada termina aqui.");
            return msgs;
        }
        this._vida = heroiDaLuta.vida;
        this._lutasVencidas++;
        const tipo = this._atual.tipo;
        const ouro = tipo === "elite" ? 40 : tipo === "chefe" ? 100 : 18 + this._atual.camada * 3;
        this.ganharOuro(ouro);
        msgs.push(`+${ouro} de ouro.`);
        if (tipo === "elite") {
            const r = this.ganharReliquiaAleatoria();
            if (r)
                msgs.push(`A elite deixou ${r.icone} ${r.nome}!`);
        }
        if (tipo === "chefe") {
            this._fim = "vitoria";
            msgs.push("Você derrotou o Devorador e completou a jornada!");
        }
        return msgs;
    }
    resolverEvento(indice) {
        const ev = this._eventoAtual;
        if (!ev)
            throw new CampanhaInvalidaError("não há evento aqui.");
        const opcao = ev.opcoes[indice];
        if (!opcao)
            throw new CampanhaInvalidaError("opção inválida.");
        this._eventoAtual = null;
        const msg = opcao.resolver(this);
        if (this._vida <= 0) {
            this._vida = 1;
        }
        return msg;
    }
    comprarReliquia(id) {
        const loja = this._lojaAtual;
        const r = loja?.find(x => x.id === id);
        if (!loja || !r)
            throw new CampanhaInvalidaError("essa relíquia não está à venda.");
        if (this._ouro < r.preco)
            throw new CampanhaInvalidaError(`custa ${r.preco} de ouro e você tem ${this._ouro}.`);
        this._ouro -= r.preco;
        this.adicionarReliquia(r);
        this._lojaAtual = loja.filter(x => x !== r);
        return r;
    }
    sairDaLoja() {
        this._lojaAtual = null;
    }
    // ---------- Usados pelos eventos ----------
    curar(fracao) {
        const antes = this._vida;
        this._vida = Math.min(this.vidaMaxima, this._vida + Math.round(this.vidaMaxima * fracao));
        return this._vida - antes;
    }
    ferir(fracao) {
        this._vida = Math.max(1, this._vida - Math.round(this.vidaMaxima * fracao));
    }
    ganharOuro(q) { this._ouro += Math.max(0, Math.floor(q)); }
    gastar(q) {
        if (q > this._ouro)
            throw new CampanhaInvalidaError("ouro insuficiente.");
        this._ouro -= q;
    }
    ganharReliquiaAleatoria() {
        const livres = RELIQUIAS.filter(r => !this._reliquias.includes(r));
        if (!livres.length)
            return null;
        const r = sortear(livres);
        this.adicionarReliquia(r);
        return r;
    }
    adicionarReliquia(r) {
        this._reliquias.push(r);
        if (r.bonus.vida && r.bonus.vida > 0)
            this._vida += r.bonus.vida; // a vida extra já vem cheia
        this._vida = Math.max(1, Math.min(this._vida, this.vidaMaxima));
    }
}
