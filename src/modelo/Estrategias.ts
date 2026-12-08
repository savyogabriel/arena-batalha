import { Personagem } from "./Personagem.js";

export type TipoAcao = "atacar" | "habilidade" | "defender" | "ultimate";
export type Decisao = { tipo: TipoAcao; alvo: Personagem };

// Padrão Strategy: cada IA decide a ação de um jeito
export interface Estrategia {
  readonly nome: string;
  decidir(p: Personagem, aliados: Personagem[], inimigos: Personagem[]): Decisao;
}

function maisFraco(lista: Personagem[]): Personagem {
  let escolhido = lista[0];
  for (const p of lista) {
    if (p.vida < escolhido.vida) escolhido = p;
  }
  return escolhido;
}

function maisForte(lista: Personagem[]): Personagem {
  let escolhido = lista[0];
  for (const p of lista) {
    if (p.ataque > escolhido.ataque) escolhido = p;
  }
  return escolhido;
}

// Um item qualquer da lista: Math.random() * tamanho, arredondado para baixo, dá uma posição válida
function sortear<T>(lista: T[]): T {
  return lista[Math.floor(Math.random() * lista.length)];
}

function temEnergia(p: Personagem): boolean {
  return p.podeUsarHabilidade();
}

// Ataca o mais fraco e usa a habilidade sempre que pode
export class IAAgressiva implements Estrategia {
  readonly nome = "Agressiva";
  decidir(p: Personagem, aliados: Personagem[], inimigos: Personagem[]): Decisao {
    const alvo = maisFraco(inimigos);
    if (p.ultimatePronta) return { tipo: "ultimate", alvo };
    if (p.habilidadeEmAliado) {
      const apoio = p.alvoDeApoio(aliados);
      if (apoio && temEnergia(p)) return { tipo: "habilidade", alvo: apoio };
      return { tipo: "atacar", alvo };
    }
    if (temEnergia(p)) return { tipo: "habilidade", alvo };
    return { tipo: "atacar", alvo };
  }
}

// Defende com pouca vida e mira quem bate mais forte
export class IADefensiva implements Estrategia {
  readonly nome = "Defensiva";
  decidir(p: Personagem, aliados: Personagem[], inimigos: Personagem[]): Decisao {
    const alvo = maisForte(inimigos);
    if (p.ultimatePronta) return { tipo: "ultimate", alvo };
    if (p.habilidadeEmAliado) {
      const apoio = p.alvoDeApoio(aliados);
      if (apoio && temEnergia(p)) return { tipo: "habilidade", alvo: apoio };
    }
    if (p.vida < p.vidaMaxima * 0.35) return { tipo: "defender", alvo: p };
    if (!p.habilidadeEmAliado && temEnergia(p)) return { tipo: "habilidade", alvo };
    return { tipo: "atacar", alvo };
  }
}

// Escolhe qualquer ação ao acaso, sem conferir a energia:
// às vezes tenta a habilidade sem energia e perde a vez
export class IAAleatoria implements Estrategia {
  readonly nome = "Aleatória";
  decidir(p: Personagem, aliados: Personagem[], inimigos: Personagem[]): Decisao {
    const opcoes: Decisao[] = [
      { tipo: "atacar", alvo: sortear(inimigos) },
      { tipo: "defender", alvo: p },
      { tipo: "habilidade", alvo: p.habilidadeEmAliado ? sortear(aliados) : sortear(inimigos) },
    ];
    if (p.ultimatePronta) opcoes.push({ tipo: "ultimate", alvo: sortear(inimigos) });
    return sortear(opcoes);
  }
}

export const ESTRATEGIAS: { [chave: string]: () => Estrategia } = {
  agressiva: () => new IAAgressiva(),
  defensiva: () => new IADefensiva(),
  aleatoria: () => new IAAleatoria(),
};
