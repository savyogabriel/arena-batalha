import { Personagem } from "./Personagem.js";
import { Veneno } from "./Efeitos.js";
// Mago sombrio: amaldiçoa o alvo com um veneno forte e rouba a energia dele
export class Necromante extends Personagem {
    constructor(id, nome) {
        super(id, nome, 85, 12);
    }
    get classe() { return "Necromante"; }
    get descricaoHabilidade() { return "Maldição: causa o ataque, envenena por 4 turnos (6 por turno) e rouba 10 de energia."; }
    get custoHabilidade() { return 20; }
    efeitoHabilidade(alvo) {
        const dano = alvo.receberDano(this.ataque);
        if (alvo.estaVivo()) {
            alvo.adicionarEfeito(new Veneno(4, 6));
            let roubada = 10;
            if (alvo.energia < roubada)
                roubada = alvo.energia;
            alvo.recarregarEnergia(-roubada);
            this.recarregarEnergia(roubada);
        }
        return `${this.nome} amaldiçoou ${alvo.nome}: ${dano} de dano e veneno.`;
    }
}
