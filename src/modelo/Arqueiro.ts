import { aleatorio } from "./Aleatorio.js";
import { Personagem } from "./Personagem.js";
import { Sangramento } from "./Efeitos.js";

export class Arqueiro extends Personagem {
  private _chanceCritico: number = 0.2;

  constructor(id: number, nome: string) {
    super(id, nome, 85, 14, 8);
  }

  get chanceCritico(): number { return this._chanceCritico; }
  set chanceCritico(valor: number) { this._chanceCritico = valor; }

  get classe(): string { return "Arqueiro"; }
  get descricaoHabilidade(): string { return "Chuva de flechas: 2x o ataque e causa sangramento. Ataques normais têm 20% de chance de crítico (dano dobrado)."; }
  get custoHabilidade(): number { return 20; }

  protected golpear(alvo: Personagem): string {
    if (aleatorio() < this._chanceCritico) {
      const dano = this.causarDano(alvo, this.ataque * 2, true);
      return `${this.nome} acertou um CRÍTICO em ${alvo.nome} e causou ${dano} de dano!`;
    }
    return super.golpear(alvo);
  }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano = this.causarDano(alvo, this.ataque * 2);
    if (alvo.estaVivo()) alvo.adicionarEfeito(new Sangramento());
    return `${this.nome} disparou uma chuva de flechas em ${alvo.nome} e causou ${dano} de dano. ${alvo.nome} está sangrando.`;
  }
}
