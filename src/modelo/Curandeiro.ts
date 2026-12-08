import { Personagem } from "./Personagem.js";

export class Curandeiro extends Personagem {
  static readonly REGENERACAO = 4;

  constructor(id: number, nome: string) {
    super(id, nome, 100, 12, 5);
  }

  get classe(): string { return "Curandeiro"; }
  get descricaoHabilidade(): string { return "Cura: recupera 35 de vida de um aliado (ou de si mesmo). Bênção: regenera 4 de vida por turno."; }
  get custoHabilidade(): number { return 15; }
  get habilidadeEmAliado(): boolean { return true; }

  // Bênção (passiva): recupera um pouco de vida no começo de cada turno
  iniciarTurno(): { mensagens: string[]; podeAgir: boolean } {
    const inicio = super.iniciarTurno();
    if (this.estaVivo()) {
      const curado = this.curar(Curandeiro.REGENERACAO);
      if (curado > 0) inicio.mensagens.push(`${this.nome} recupera ${curado} de vida com a bênção.`);
    }
    return inicio;
  }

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
    const curado = this.curarAliado(aliado, 35);
    return `${this.nome} curou ${aliado.nome} em ${curado} de vida.`;
  }
}
