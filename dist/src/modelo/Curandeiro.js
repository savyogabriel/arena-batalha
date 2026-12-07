import { Personagem } from "./Personagem.js";
export class Curandeiro extends Personagem {
    constructor(id, nome) {
        super(id, nome, 90, 8);
    }
    get classe() { return "Curandeiro"; }
    get descricaoHabilidade() { return "Cura: recupera 30 de vida de um aliado (ou de si mesmo)."; }
    get custoHabilidade() { return 15; }
    get habilidadeEmAliado() { return true; }
    efeitoHabilidade(aliado) {
        const curado = aliado.curar(30);
        return `${this.nome} curou ${aliado.nome} em ${curado} de vida.`;
    }
}
