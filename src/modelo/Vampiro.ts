import { Personagem } from "./Personagem.js";

export class Vampiro extends Personagem {
  constructor(id: number, nome: string) {
    super(id, nome, 100, 12);
  }

  get classe(): string { return "Vampiro"; }
  get descricaoHabilidade(): string { return "Mordida: 1,5x o ataque. Sempre recupera metade do dano que causa."; }
  get custoHabilidade(): number { return 15; }

  // Recupera metade do dano causado, sem passar da vida máxima
  private sugar(alvo: Personagem, vidaAntes: number): string {
    const curado = this.curar(Math.floor((vidaAntes - alvo.vida) / 2));
    return ` ${this.nome} recuperou ${curado} de vida.`;
  }

  atacar(alvo: Personagem): string {
    const vidaAntes = alvo.vida;
    return super.atacar(alvo) + this.sugar(alvo, vidaAntes);
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    const vidaAntes = alvo.vida;
    const dano = alvo.receberDano(Math.round(this.ataque * 1.5));
    return `${this.nome} mordeu ${alvo.nome} e causou ${dano} de dano.` + this.sugar(alvo, vidaAntes);
  }
}
