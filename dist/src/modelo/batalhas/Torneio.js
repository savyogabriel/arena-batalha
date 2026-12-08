import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";
// Chave eliminatória de 4 ou 8: duelos um de cada vez; o vencedor volta com a vida cheia
export class Torneio extends Batalha {
    constructor(lutadores) {
        if (lutadores.length !== 4 && lutadores.length !== 8) {
            throw new BatalhaInvalidaError("o torneio precisa de exatamente 4 ou 8 lutadores.");
        }
        if (new Set(lutadores).size !== lutadores.length) {
            throw new BatalhaInvalidaError("um personagem não pode entrar duas vezes no torneio.");
        }
        super(lutadores);
        this._fase = 0;
        this._partida = 0;
        this._inicioPartida = 1;
        this._chave = [[...lutadores]];
    }
    get nome() { return "Torneio"; }
    get chave() { return this._chave; }
    get limiteRodadas() { return 1000; }
    get campeao() { return this.acabouPorDerrota() ? this._chave[this._chave.length - 1][0] : null; }
    // Os dois da partida atual
    partidaAtual() {
        const fase = this._chave[this._fase];
        if (!fase || fase.length < 2)
            return null;
        return [fase[this._partida * 2], fase[this._partida * 2 + 1]];
    }
    lados() {
        const partida = this.partidaAtual();
        return partida ? [[partida[0]], [partida[1]]] : [[this._chave[this._chave.length - 1][0]], []];
    }
    acabouPorDerrota() {
        return this.partidaAtual() === null;
    }
    vencedores() {
        const c = this.campeao;
        return c ? [c] : [];
    }
    depoisDaAcao(mensagens) {
        const partida = this.partidaAtual();
        if (!partida)
            return;
        const [a, b] = partida;
        let vencedor = null;
        if (!a.estaVivo())
            vencedor = b;
        else if (!b.estaVivo())
            vencedor = a;
        else if (this.rodada - this._inicioPartida >= Torneio.RODADAS_POR_PARTIDA) {
            // tempo esgotado: vence quem tem mais vida proporcional
            vencedor = a.vida / a.vidaMaxima >= b.vida / b.vidaMaxima ? a : b;
            mensagens.push(`Tempo esgotado! ${vencedor.nome} vence nos pontos.`);
        }
        if (!vencedor)
            return;
        const perdedor = vencedor === a ? b : a;
        if (perdedor.estaVivo())
            perdedor.perderVida(perdedor.vida); // eliminado
        this.avancar(vencedor, mensagens);
    }
    avancar(vencedor, mensagens) {
        if (!this._chave[this._fase + 1])
            this._chave.push([]);
        this._chave[this._fase + 1].push(vencedor);
        vencedor.recuperarTudo();
        this._partida++;
        this._inicioPartida = this.rodada + 1;
        if (this._partida * 2 >= this._chave[this._fase].length) {
            this._fase++;
            this._partida = 0;
        }
        const proxima = this.partidaAtual();
        mensagens.push(proxima
            ? `${vencedor.nome} avança! Próxima partida: ${proxima[0].nome} x ${proxima[1].nome}.`
            : `🏆 ${vencedor.nome} é o campeão do torneio!`);
    }
}
Torneio.RODADAS_POR_PARTIDA = 30;
