import { Personagem } from "./Personagem.js";
import { Veneno, Lentidao } from "./Efeitos.js";

// Mago sombrio: amaldiçoa o alvo com um veneno forte e rouba a energia dele
export class Necromante extends Personagem {
  constructor(id: number, nome: string) {
    super(id, nome, 95, 13, 6);
  }

  get classe(): string { return "Necromante"; }
  get descricaoHabilidade(): string { return "Maldição: causa 1,5x o ataque, envenena por 4 turnos (6 por turno), deixa lento e rouba 10 de energia."; }
  get custoHabilidade(): number { return 20; }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano = this.causarDano(alvo, Math.round(this.ataque * 1.5));
    if (alvo.estaVivo()) {
      alvo.adicionarEfeito(new Veneno(4, 6));
      alvo.adicionarEfeito(new Lentidao(2));
      let roubada = 10;
      if (alvo.energia < roubada) roubada = alvo.energia;
      alvo.recarregarEnergia(-roubada);
      this.recarregarEnergia(roubada);
    }
    return `${this.nome} amaldiçoou ${alvo.nome}: ${dano} de dano, veneno e lentidão.`;
  }
}
