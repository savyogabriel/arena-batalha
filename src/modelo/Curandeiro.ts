import { Personagem } from "./Personagem.js";

export class Curandeiro extends Personagem {
  constructor(id: number, nome: string) {
    super(id, nome, 90, 8);
  }

  get classe(): string { return "Curandeiro"; }
  get descricaoHabilidade(): string { return "Cura: recupera 30 de vida de um aliado (ou de si mesmo)."; }
  get custoHabilidade(): number { return 15; }
  get habilidadeEmAliado(): boolean { return true; }

  protected efeitoHabilidade(aliado: Personagem): string {
    const curado = aliado.curar(30);
    return `${this.nome} curou ${aliado.nome} em ${curado} de vida.`;
  }
}
