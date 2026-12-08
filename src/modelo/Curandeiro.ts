import { Personagem } from "./Personagem.js";

export class Curandeiro extends Personagem {
  constructor(id: number, nome: string) {
    super(id, nome, 90, 8, 5);
  }

  get classe(): string { return "Curandeiro"; }
  get descricaoHabilidade(): string { return "Cura: recupera 30 de vida de um aliado (ou de si mesmo)."; }
  get custoHabilidade(): number { return 15; }
  get habilidadeEmAliado(): boolean { return true; }

  // Cura o aliado com menos vida, se ele estiver abaixo de 70% da vida máxima
  alvoDeApoio(aliados: Personagem[]): Personagem | null {
    let maisFerido: Personagem | null = null;
    for (const aliado of aliados) {
      if (!aliado.estaVivo()) continue;
      if (maisFerido === null || aliado.vida < maisFerido.vida) maisFerido = aliado;
    }
    if (maisFerido && maisFerido.vida < maisFerido.vidaMaxima * 0.7) return maisFerido;
    return null;
  }

  protected efeitoHabilidade(aliado: Personagem): string {
    const curado = this.curarAliado(aliado, 30);
    return `${this.nome} curou ${aliado.nome} em ${curado} de vida.`;
  }
}
