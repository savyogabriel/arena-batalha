export class Batalha {
    constructor(participantes) {
        this._log = [];
        this._rodada = 0;
        participantes.forEach(p => p.restaurar());
    }
    get log() { return this._log; }
    get rodada() { return this._rodada; }
    terminou() {
        return this.lados().filter(lado => this.vivos(lado).length > 0).length < 2;
    }
    vencedores() {
        if (!this.terminou())
            return [];
        const lado = this.lados().find(l => this.vivos(l).length > 0);
        return lado ? this.vivos(lado) : [];
    }
    proximaRodada() {
        if (this.terminou())
            return [];
        this._rodada++;
        const mensagens = [`--- Rodada ${this._rodada} ---`];
        const lados = this.lados();
        for (const aliados of lados) {
            for (const personagem of aliados) {
                if (!personagem.estaVivo() || this.terminou())
                    continue;
                const inimigos = this.inimigosDe(lados, aliados);
                if (this.vivos(inimigos).length === 0)
                    continue;
                mensagens.push(this.agir(personagem, aliados, inimigos));
            }
        }
        if (this.terminou()) {
            mensagens.push(`Fim! Vencedor(es): ${this.vencedores().map(p => p.nome).join(", ")}`);
        }
        this._log.push(...mensagens);
        return mensagens;
    }
    lutarAteOFim() {
        const mensagens = [];
        while (!this.terminou() && this._rodada < 100) {
            mensagens.push(...this.proximaRodada());
        }
        return mensagens;
    }
    // O sistema decide a ação: usa a habilidade quando tem energia, senão ataca
    agir(p, aliados, inimigos) {
        const alvo = this.maisFraco(this.vivos(inimigos));
        const temEnergia = p.energia >= p.custoHabilidade;
        if (p.habilidadeEmAliado) {
            const ferido = this.maisFraco(this.vivos(aliados));
            if (temEnergia && ferido.vida < ferido.vidaMaxima * 0.7) {
                return p.usarHabilidade(ferido);
            }
            return p.atacar(alvo);
        }
        return temEnergia ? p.usarHabilidade(alvo) : p.atacar(alvo);
    }
    vivos(lista) {
        return lista.filter(p => p.estaVivo());
    }
    // Junta os personagens de todos os outros lados
    inimigosDe(lados, aliados) {
        const inimigos = [];
        for (const lado of lados) {
            if (lado !== aliados) {
                inimigos.push(...lado);
            }
        }
        return inimigos;
    }
    // Escolhe o personagem com menos vida
    maisFraco(lista) {
        let escolhido = lista[0];
        for (const p of lista) {
            if (p.vida < escolhido.vida) {
                escolhido = p;
            }
        }
        return escolhido;
    }
}
