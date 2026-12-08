import { Personagem } from "../Personagem.js";
import { BatalhaInvalidaError } from "../Erros.js";
import { Batalha } from "./Batalha.js";
import { Sinergia, aplicarSinergias } from "../Sinergias.js";

export class BatalhaEquipes extends Batalha {
  private _timeA: Personagem[];
  private _timeB: Personagem[];
  private _sinergias: [Sinergia[], Sinergia[]];

  constructor(timeA: Personagem[], timeB: Personagem[]) {
    if (timeA.length === 0 || timeB.length === 0) {
      throw new BatalhaInvalidaError("as duas equipes precisam de pelo menos um personagem.");
    }
    if (timeA.some(p => timeB.includes(p))) {
      throw new BatalhaInvalidaError("um personagem não pode estar nas duas equipes.");
    }
    super([...timeA, ...timeB]);
    this._timeA = timeA;
    this._timeB = timeB;
    // Classes que combinam dão bônus para a equipe toda
    this._sinergias = [aplicarSinergias(timeA), aplicarSinergias(timeB)];
  }

  get sinergias(): [Sinergia[], Sinergia[]] { return this._sinergias; }

  get nome(): string { return "Equipes"; }
  get usaFormacao(): boolean { return true; }

  protected lados(): Personagem[][] {
    return [this._timeA, this._timeB];
  }
}
