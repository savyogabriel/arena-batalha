import { Personagem } from "./Personagem.js";
import { Atordoado, Furia } from "./Efeitos.js";

// Inimigo especial da torre: fica mais forte na metade da vida
export class Chefe extends Personagem {
  private _faseDois = false;
  private _titulo: string;

  constructor(id: number, nome: string, titulo: string, andar: number) {
    super(id, nome, 160 + andar * 12, 14 + andar, 4);
    this._titulo = titulo;
  }

  get classe(): string { return "Chefe"; }
  get titulo(): string { return this._titulo; }
  get faseDois(): boolean { return this._faseDois; }
  get descricaoHabilidade(): string { return "Terremoto: 2x o ataque e atordoa. Na metade da vida, entra em fúria e se cura."; }
  get custoHabilidade(): number { return 25; }

  receberDano(dano: number): number {
    const valor = super.receberDano(dano);
    if (!this._faseDois && this.estaVivo() && this.vida <= this.vidaMaxima / 2) {
      this._faseDois = true;
      this.curar(Math.round(this.vidaMaxima * 0.15));
      this.adicionarEfeito(new Furia(99));
    }
    return valor;
  }

  restaurar(): void {
    super.restaurar();
    this._faseDois = false;
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano = this.causarDano(alvo, this.ataque * 2);
    if (alvo.estaVivo()) alvo.adicionarEfeito(new Atordoado());
    return `${this.nome} faz o chão tremer: ${dano} de dano em ${alvo.nome}, que fica atordoado!`;
  }
}
