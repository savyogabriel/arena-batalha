import { aleatorio } from "./Aleatorio.js";
import { Personagem } from "./Personagem.js";
import { multiplicadorVantagem, temVantagem } from "./Vantagens.js";

export type TipoAcao = "atacar" | "habilidade" | "defender" | "ultimate";
export type Decisao = { tipo: TipoAcao; alvo: Personagem };

// Padrão Strategy: cada IA decide a ação de um jeito
export interface Estrategia {
  readonly nome: string;
  readonly icone?: string;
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

// Um item qualquer da lista: aleatorio() * tamanho, arredondado para baixo, dá uma posição válida
function sortear<T>(lista: T[]): T {
  return lista[Math.floor(aleatorio() * lista.length)];
}


function temEnergia(p: Personagem): boolean {
  return p.podeUsarHabilidade();
}

// Ataca o mais fraco e usa a habilidade sempre que pode
export class IAAgressiva implements Estrategia {
  readonly nome = "Agressiva";
  readonly icone = "🔥";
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
  readonly icone = "🛡";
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
  readonly icone = "🎲";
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

// Fácil: ataca alguém qualquer, às vezes defende à toa, quase nunca usa a habilidade
export class IAFacil implements Estrategia {
  readonly nome = "Fácil";
  readonly icone = "🐣";
  decidir(p: Personagem, aliados: Personagem[], inimigos: Personagem[]): Decisao {
    const alvo = sortear(inimigos);
    const r = aleatorio();
    if (r < 0.25) return { tipo: "defender", alvo: p };
    if (r < 0.4 && temEnergia(p)) {
      return { tipo: "habilidade", alvo: p.habilidadeEmAliado ? (p.alvoDeApoio(aliados) ?? p) : alvo };
    }
    return { tipo: "atacar", alvo };
  }
}

// Dano esperado de uma ação contra um alvo (sem contar sorte)
export function danoEstimado(p: Personagem, alvo: Personagem, tipo: TipoAcao): number {
  const mult = tipo === "ultimate" ? 3 : tipo === "habilidade" && !p.habilidadeEmAliado ? 1.7 : tipo === "atacar" ? 1 : 0;
  const bruto = p.ataque * mult * multiplicadorVantagem(p.classe, alvo.classe);
  return Math.max(Math.ceil(bruto / 2), bruto - alvo.defesa);
}

const SUPORTES = ["Curandeiro", "Bardo", "Paladino"];

// Difícil: olha um turno à frente. Finaliza quem pode cair, foca o suporte inimigo,
// guarda a ultimate para quando vale a pena e defende se o próximo turno pode matá-lo.
export class IADificil implements Estrategia {
  readonly nome = "Difícil";
  readonly icone = "🧠";
  decidir(p: Personagem, aliados: Personagem[], inimigos: Personagem[]): Decisao {
    // 1. Matar agora, com a ação mais barata que basta
    for (const tipo of ["atacar", "habilidade", "ultimate"] as TipoAcao[]) {
      if (tipo === "habilidade" && (p.habilidadeEmAliado || !temEnergia(p))) continue;
      if (tipo === "ultimate" && !p.ultimatePronta) continue;
      const presa = inimigos.find(i => danoEstimado(p, i, tipo) >= i.vida);
      if (presa) return { tipo, alvo: presa };
    }
    // 2. Apoio a um aliado em perigo
    if (p.habilidadeEmAliado && temEnergia(p)) {
      const apoio = p.alvoDeApoio(aliados);
      if (apoio) return { tipo: "habilidade", alvo: apoio };
    }
    // 3. Sobreviver: se os inimigos podem derrubá-lo no próximo turno, defende
    const ameaca = inimigos.reduce((s, i) => s + danoEstimado(i, p, "atacar"), 0);
    if (ameaca >= p.vida && p.vida < p.vidaMaxima * 0.4 && aliados.length > 1) return { tipo: "defender", alvo: p };
    // 4. Escolhe o alvo: suporte primeiro, depois quem dá mais dano por vida restante
    const suporte = inimigos.find(i => SUPORTES.includes(i.classe));
    const alvo = suporte ?? [...inimigos].sort((a, b) => b.ataque / b.vida - a.ataque / a.vida)[0];
    if (p.ultimatePronta && alvo.vida > danoEstimado(p, alvo, "habilidade")) return { tipo: "ultimate", alvo };
    if (!p.habilidadeEmAliado && temEnergia(p)) return { tipo: "habilidade", alvo };
    return { tipo: "atacar", alvo };
  }
}

// Oportunista: mira quem está com menos vida proporcional ou quem ele domina;
// guarda energia e só gasta a habilidade quando ela deixa o alvo quase morto.
export class IAOportunista implements Estrategia {
  readonly nome = "Oportunista";
  readonly icone = "🦊";
  decidir(p: Personagem, aliados: Personagem[], inimigos: Personagem[]): Decisao {
    const nota = (i: Personagem) => i.vida / i.vidaMaxima - (temVantagem(p.classe, i.classe) ? 0.25 : 0);
    const alvo = [...inimigos].sort((a, b) => nota(a) - nota(b))[0];
    if (p.ultimatePronta && alvo.vida <= danoEstimado(p, alvo, "ultimate") * 1.5) return { tipo: "ultimate", alvo };
    if (p.habilidadeEmAliado) {
      const apoio = p.alvoDeApoio(aliados);
      if (apoio && temEnergia(p)) return { tipo: "habilidade", alvo: apoio };
      return { tipo: "atacar", alvo };
    }
    const vale = alvo.vida - danoEstimado(p, alvo, "habilidade") <= alvo.vidaMaxima * 0.25 || p.energia >= 60;
    if (temEnergia(p) && vale) return { tipo: "habilidade", alvo };
    return { tipo: "atacar", alvo };
  }
}

export const ESTRATEGIAS: { [chave: string]: () => Estrategia } = {
  agressiva: () => new IAAgressiva(),
  defensiva: () => new IADefensiva(),
  aleatoria: () => new IAAleatoria(),
  facil: () => new IAFacil(),
  dificil: () => new IADificil(),
  oportunista: () => new IAOportunista(),
};

// Personalidades sorteadas para cada inimigo
export const PERSONALIDADES = ["agressiva", "defensiva", "oportunista"];
