import { Personagem } from "./Personagem.js";
import { Ilusao } from "./Efeitos.js";

// Cria imagens de si mesmo que absorvem golpes inteiros
export class Ilusionista extends Personagem {
  constructor(id: number, nome: string) {
    super(id, nome, 85, 12, 7);
  }

  get classe(): string { return "Ilusionista"; }
  get descricaoHabilidade(): string { return "Espelhos: ataca e cria 2 imagens; cada imagem anula um golpe inteiro (dura 3 turnos)."; }
  get custoHabilidade(): number { return 20; }

  protected efeitoHabilidade(alvo: Personagem): string {
    const dano = this.causarDano(alvo, this.ataque);
    this.adicionarEfeito(new Ilusao(2, 3));
    return `${this.nome} atacou ${alvo.nome} (${dano} de dano) e se cercou de 2 imagens ilusórias.`;
  }
}
