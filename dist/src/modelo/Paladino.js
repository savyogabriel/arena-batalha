import { Personagem } from "./Personagem.js";
import { Escudo, Reflexo } from "./Efeitos.js";
// Tanque que protege aliados com um escudo que absorve dano
export class Paladino extends Personagem {
    constructor(id, nome) {
        super(id, nome, 130, 12, 4);
        this._defesaBase = 2;
    }
    get defesa() { return this._defesaBase + super.defesa; }
    get classe() { return "Paladino"; }
    get descricaoHabilidade() { return "Escudo divino: um aliado (ou ele mesmo) absorve até 30 de dano por 3 turnos e reflete 30% dos golpes por 2. Tem 2 de defesa."; }
    get custoHabilidade() { return 20; }
    get habilidadeEmAliado() { return true; }
    // Protege o primeiro aliado ferido (abaixo de 85% da vida) que ainda não tem escudo
    alvoDeApoio(aliados) {
        for (const aliado of aliados) {
            if (aliado.estaVivo() && !aliado.temEfeito("Escudo") && aliado.vida < aliado.vidaMaxima * 0.85) {
                return aliado;
            }
        }
        return null;
    }
    efeitoHabilidade(aliado) {
        aliado.adicionarEfeito(new Escudo(30, 3));
        aliado.adicionarEfeito(new Reflexo(2));
        return `${this.nome} envolveu ${aliado.nome} em um escudo divino que reflete golpes.`;
    }
}
