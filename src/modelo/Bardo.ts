import { Personagem } from "./Personagem.js";
import { Inspirado, Silencio } from "./Efeitos.js";
import { aleatorio } from "./Aleatorio.js";

// Apoio: inspira um aliado, que bate mais forte e recupera energia
export class Bardo extends Personagem {
  constructor(id: number, nome: string) {
    super(id, nome, 125, 16, 6);
  }

  get classe(): string { return "Bardo"; }
  get descricaoHabilidade(): string { return "Canção de batalha: um aliado fica inspirado (+30% de dano por 3 turnos) recupera 15 de energia e 10 de vida. Acorde dissonante: o ataque normal tem 30% de chance de silenciar."; }
  get custoHabilidade(): number { return 15; }
  get habilidadeEmAliado(): boolean { return true; }

  // Inspira o aliado de maior ataque que ainda não está inspirado
  alvoDeApoio(aliados: Personagem[]): Personagem | null {
    let melhor: Personagem | null = null;
    for (const a of aliados) {
      if (!a.estaVivo() || a.temEfeito("Inspirado")) continue;
      if (!melhor || a.ataque > melhor.ataque) melhor = a;
    }
    return melhor;
  }

  protected golpear(alvo: Personagem): string {
    let msg = super.golpear(alvo);
    if (alvo.estaVivo() && aleatorio() < 0.3) {
      alvo.adicionarEfeito(new Silencio(2));
      msg += ` O acorde dissonante silencia ${alvo.nome}!`;
    }
    return msg;
  }

  protected efeitoHabilidade(aliado: Personagem): string {
    aliado.adicionarEfeito(new Inspirado(3));
    aliado.recarregarEnergia(15);
    const curado = this.curarAliado(aliado, 10);
    return `${this.nome} tocou uma canção de batalha: ${aliado.nome} está inspirado${curado ? ` e recupera ${curado} de vida` : ""}!`;
  }
}
