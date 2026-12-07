import { Personagem } from "./Personagem.js";
import { JogadorDuplicadoError, JogadorNaoEncontradoError } from "./Erros.js";

export class Jogo {
  private _personagens: Personagem[] = [];

  get personagens(): Personagem[] { return this._personagens; }

  cadastrar(personagem: Personagem): void {
    if (this._personagens.some(p => p.id === personagem.id)) {
      throw new JogadorDuplicadoError(personagem.id);
    }
    this._personagens.push(personagem);
  }

  buscar(id: number): Personagem {
    const personagem = this._personagens.find(p => p.id === id);
    if (!personagem) {
      throw new JogadorNaoEncontradoError(id);
    }
    return personagem;
  }
}
