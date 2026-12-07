export class Equipamento {
    constructor(nome, bonusAtaque = 0, bonusVida = 0, bonusDefesa = 0) {
        this.nome = nome;
        this.bonusAtaque = bonusAtaque;
        this.bonusVida = bonusVida;
        this.bonusDefesa = bonusDefesa;
    }
    descricao() {
        const partes = [];
        if (this.bonusAtaque)
            partes.push(`+${this.bonusAtaque} ataque`);
        if (this.bonusVida)
            partes.push(`+${this.bonusVida} vida`);
        if (this.bonusDefesa)
            partes.push(`+${this.bonusDefesa} defesa`);
        return partes.join(", ");
    }
}
export const EQUIPAMENTOS = [
    new Equipamento("Espada longa", 4),
    new Equipamento("Armadura de placas", 0, 25, 1),
    new Equipamento("Amuleto de proteção", 0, 0, 3),
    new Equipamento("Elmo de ferro", 0, 15, 1),
    new Equipamento("Anel do poder", 2, 10),
];
export const MAX_EQUIPAMENTOS = 2;
export function equipamentoPorNome(nome) {
    return EQUIPAMENTOS.find(e => e.nome === nome);
}
