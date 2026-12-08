// Observa o que os personagens fazem para a cena poder reproduzir os golpes.
// Cada método observado chama o original e devolve o MESMO resultado: só anota.
import { Personagem } from "../modelo/Personagem.js";
import { Efeito } from "../modelo/Efeitos.js";

export type Evento =
  | { tipo: "acao"; autor: Personagem; alvo: Personagem; especial: boolean; ultimate?: boolean }
  | { tipo: "defesa"; autor: Personagem }
  | { tipo: "dano"; alvo: Personagem; valor: number; vivo: boolean; direto: boolean }
  | { tipo: "cura"; alvo: Personagem; valor: number }
  | { tipo: "efeito"; alvo: Personagem; nome: string; icone: string };

let gravacao: Evento[] | null = null;
let profundidade = 0; // evita anotar a mesma ação duas vezes (habilidade que chama atacar)
let emGolpe = 0; // receberDano chama perderVida por dentro: o dano já é anotado como golpe
const observados = new WeakSet<Personagem>();

export function observar(p: Personagem): void {
  if (observados.has(p)) return;
  observados.add(p);
  const atacar = p.atacar.bind(p);
  const usarHabilidade = p.usarHabilidade.bind(p);
  const usarUltimate = p.usarUltimate.bind(p);
  const defender = p.defender.bind(p);
  const receberDano = p.receberDano.bind(p);
  const perderVida = p.perderVida.bind(p);
  const curar = p.curar.bind(p);
  const adicionarEfeito = p.adicionarEfeito.bind(p);

  const acao = (alvo: Personagem, especial: boolean, executar: () => string, ultimate = false): string => {
    const indice = gravacao?.length ?? 0;
    if (gravacao && profundidade === 0) gravacao.push({ tipo: "acao", autor: p, alvo, especial, ultimate });
    profundidade++;
    try {
      return executar();
    } catch (e) {
      gravacao?.splice(indice); // ação recusada (ex.: sem energia): não aconteceu
      throw e;
    } finally {
      profundidade--;
    }
  };

  p.atacar = alvo => acao(alvo, false, () => atacar(alvo));
  p.usarHabilidade = alvo => acao(alvo, true, () => usarHabilidade(alvo));
  p.usarUltimate = alvo => acao(alvo, true, () => usarUltimate(alvo), true);
  p.defender = () => {
    const msg = defender();
    gravacao?.push({ tipo: "defesa", autor: p });
    return msg;
  };
  p.receberDano = dano => {
    emGolpe++;
    let valor: number;
    try {
      valor = receberDano(dano);
    } finally {
      emGolpe--;
    }
    gravacao?.push({ tipo: "dano", alvo: p, valor, vivo: p.estaVivo(), direto: false });
    return valor;
  };
  p.perderVida = quantia => {
    const valor = perderVida(quantia);
    if (emGolpe === 0) gravacao?.push({ tipo: "dano", alvo: p, valor, vivo: p.estaVivo(), direto: true });
    return valor;
  };
  p.curar = quantia => {
    const valor = curar(quantia);
    gravacao?.push({ tipo: "cura", alvo: p, valor });
    return valor;
  };
  p.adicionarEfeito = (efeito: Efeito) => {
    adicionarEfeito(efeito);
    gravacao?.push({ tipo: "efeito", alvo: p, nome: efeito.nome, icone: efeito.icone });
  };
}

export function gravar<T>(executar: () => T): { resultado: T; eventos: Evento[] } {
  const eventos: Evento[] = [];
  gravacao = eventos;
  profundidade = 0;
  emGolpe = 0;
  try {
    return { resultado: executar(), eventos };
  } finally {
    gravacao = null;
  }
}
