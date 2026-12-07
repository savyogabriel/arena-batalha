import { Personagem } from "./Personagem.js";

export class Arqueiro extends Personagem {
  private _chanceCritico: number = 0.3;

  constructor(id: number, nome: string) {
    super(id, nome, 90, 14);
  }

  get chanceCritico(): number { return this._chanceCritico; }
  set chanceCritico(valor: number) { this._chanceCritico = valor; }

  get classe(): string { return "Arqueiro"; }
  get descricaoHabilidade(): string { return "Chuva de flechas: 2x o ataque. Ataques normais têm 30% de chance de crítico (dano dobrado)."; }
  get custoHabilidade(): number { return 15; }

  atacar(alvo: Personagem): string {
    if (Math.random() < this._chanceCritico) {
      this.verificarSeVivo();
      this.recarregarEnergia(10);
      const dano = alvo.receberDano(this.ataque * 2);
      return `${this.nome} acertou um CRÍTICO em ${alvo.nome} e causou ${dano} de dano!`;
    }
    return super.atacar(alvo);
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano = alvo.receberDano(this.ataque * 2);
    return `${this.nome} disparou uma chuva de flechas em ${alvo.nome} e causou ${dano} de dano.`;
  }
}
