import { Personagem } from "./Personagem.js";
export class Curandeiro extends Personagem {
    constructor(id, nome) {
        super(id, nome, 90, 8, 5);
    }
    get classe() { return "Curandeiro"; }
    get descricaoHabilidade() { return "Cura: recupera 30 de vida de um aliado (ou de si mesmo)."; }
    get custoHabilidade() { return 15; }
    get habilidadeEmAliado() { return true; }
    // Cura o aliado com menos vida, se ele estiver abaixo de 70% da vida máxima
    alvoDeApoio(aliados) {
        let maisFerido = null;
        for (const aliado of aliados) {
            if (!aliado.estaVivo())
                continue;
            if (maisFerido === null || aliado.vida < maisFerido.vida)
                maisFerido = aliado;
        }
        if (maisFerido && maisFerido.vida < maisFerido.vidaMaxima * 0.7)
            return maisFerido;
        return null;
    }
    efeitoHabilidade(aliado) {
        const curado = this.curarAliado(aliado, 30);
        return `${this.nome} curou ${aliado.nome} em ${curado} de vida.`;
    }
}
