import { Personagem } from "./Personagem.js";
import { Escudo, Reflexo } from "./Efeitos.js";

// Tanque que protege aliados com um escudo que absorve dano
export class Paladino extends Personagem {
  private _defesaBase = 2;

  constructor(id: number, nome: string) {
    super(id, nome, 130, 11, 4);
  }

  get defesa(): number { return this._defesaBase + super.defesa; }
  get classe(): string { return "Paladino"; }
  get descricaoHabilidade(): string { return "Escudo divino: um aliado (ou ele mesmo) absorve até 30 de dano por 3 turnos e reflete 30% dos golpes por 2. Tem 2 de defesa."; }
  get custoHabilidade(): number { return 20; }
  get habilidadeEmAliado(): boolean { return true; }

  // Protege o primeiro aliado ferido (abaixo de 85% da vida) que ainda não tem escudo
  alvoDeApoio(aliados: Personagem[]): Personagem | null {
    for (const aliado of aliados) {
      if (aliado.estaVivo() && !aliado.temEfeito("Escudo") && aliado.vida < aliado.vidaMaxima * 0.85) {
        return aliado;
      }
    }
    return null;
  }

  protected efeitoHabilidade(aliado: Personagem): string {
    aliado.adicionarEfeito(new Escudo(30, 3));
    aliado.adicionarEfeito(new Reflexo(2));
    return `${this.nome} envolveu ${aliado.nome} em um escudo divino que reflete golpes.`;
  }
}
