import { Personagem } from "./Personagem.js";
import { TIPOS, criarPersonagem } from "./Fabrica.js";
import { JogadorDuplicadoError, JogadorNaoEncontradoError, CadastroInvalidoError } from "./Erros.js";

export class Jogo {
  private _personagens: Personagem[] = [];

  get personagens(): Personagem[] { return this._personagens; }

  cadastrar(personagem: Personagem): void {
    if (this._personagens.some(p => p.id === personagem.id)) {
      throw new JogadorDuplicadoError(personagem.id);
    }
    this._personagens.push(personagem);
  }

  static readonly TIPOS = TIPOS;

  // Cria o personagem pelo nome do tipo e já cadastra
  criar(tipo: string, id: number, nome: string): Personagem {
    if (nome.trim() === "" || !Number.isInteger(id) || id < 1) {
      throw new CadastroInvalidoError("Informe um ID inteiro maior que zero e um nome.");
    }
    const personagem = criarPersonagem(tipo, id, nome);
    this.cadastrar(personagem);
    return personagem;
  }

  remover(id: number): void {
    this.buscar(id);
    this._personagens = this._personagens.filter(p => p.id !== id);
  }

  // Converte "1, 2, 3" na lista de personagens
  buscarVarios(ids: string): Personagem[] {
    return ids.split(",").filter(t => t.trim() !== "").map(t => this.buscar(Number(t)));
  }

  buscar(id: number): Personagem {
    const personagem = this._personagens.find(p => p.id === id);
    if (!personagem) {
      throw new JogadorNaoEncontradoError(id);
    }
    return personagem;
  }
}
