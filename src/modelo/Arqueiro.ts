import { Personagem } from "./Personagem.js";

export class Arqueiro extends Personagem {
  private _chanceCritico: number = 0.3;

  constructor(id: number, nome: string) {
    super(id, nome, 90, 14);
  }

  get chanceCritico(): number { return this._chanceCritico; }
  set chanceCritico(valor: number) {
    this._chanceCritico = Math.min(1, Math.max(0, valor));
  }

  get classe(): string { return "Arqueiro"; }
  get descricaoHabilidade(): string { return "Chuva de flechas: 2x o ataque. Ataques normais têm 30% de chance de crítico (dano dobrado)."; }
  get custoHabilidade(): number { return 15; }

  atacar(alvo: Personagem): string {
    if (Math.random() < this._chanceCritico) {
      super.atacar(alvo);
      const extra = alvo.receberDano(this.ataque);
      return `${this.nome} acertou um CRÍTICO em ${alvo.nome}! (+${extra} de dano extra)`;
    }
    return super.atacar(alvo);
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano = alvo.receberDano(this.ataque * 2);
    return `${this.nome} disparou uma chuva de flechas em ${alvo.nome} e causou ${dano} de dano.`;
  }
}
