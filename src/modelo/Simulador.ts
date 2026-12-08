import { TIPOS, criarPersonagem } from "./Fabrica.js";
import { Duelo } from "./batalhas/Duelo.js";

export type ResultadoClasse = { classe: string; vitorias: number; lutas: number; taxa: number };

// Roda muitos duelos sem animação: cada classe enfrenta todas as outras
export function simularBalanceamento(lutasPorPar = 100): { ranking: ResultadoClasse[]; matriz: { [a: string]: { [b: string]: number } } } {
  const vitorias: { [c: string]: number } = {};
  const lutas: { [c: string]: number } = {};
  const matriz: { [a: string]: { [b: string]: number } } = {};
  for (const c of TIPOS) { vitorias[c] = 0; lutas[c] = 0; matriz[c] = {}; }
  for (let i = 0; i < TIPOS.length; i++) {
    for (let j = i + 1; j < TIPOS.length; j++) {
      const a = TIPOS[i], b = TIPOS[j];
      let ganhouA = 0, ganhouB = 0;
      for (let n = 0; n < lutasPorPar; n++) {
        // alterna quem fica em cada lado, para o empate de velocidade não favorecer ninguém
        const pa = criarPersonagem(a, 1, a), pb = criarPersonagem(b, 2, b);
        const duelo = n % 2 ? new Duelo(pa, pb) : new Duelo(pb, pa);
        duelo.lutarAteOFim();
        const v = duelo.vencedores()[0];
        if (v === pa) ganhouA++;
        else if (v === pb) ganhouB++;
      }
      vitorias[a] += ganhouA; vitorias[b] += ganhouB;
      lutas[a] += lutasPorPar; lutas[b] += lutasPorPar;
      matriz[a][b] = ganhouA / lutasPorPar;
      matriz[b][a] = ganhouB / lutasPorPar;
    }
  }
  const ranking = TIPOS.map(classe => ({ classe, vitorias: vitorias[classe], lutas: lutas[classe], taxa: vitorias[classe] / lutas[classe] }))
    .sort((x, y) => y.taxa - x.taxa);
  return { ranking, matriz };
}
