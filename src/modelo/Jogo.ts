import { Personagem } from "./Personagem.js";

export class Jogo {
  private _personagens: Personagem[] = [];

  get personagens(): Personagem[] { return this._personagens; }

  cadastrar(personagem: Personagem): void {
    this._personagens.push(personagem);
  }

  buscar(id: number): Personagem | undefined {
    return this._personagens.find(p => p.id === id);
  }

  atacar(idAtacante: number, idAlvo: number): string {
    const atacante = this.buscar(idAtacante)!;
    const alvo = this.buscar(idAlvo)!;
    return atacante.atacar(alvo);
  }
}
