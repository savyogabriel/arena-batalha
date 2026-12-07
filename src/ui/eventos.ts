// Observa o que os personagens fazem para a cena poder reproduzir os golpes.
// Cada método observado chama o original e devolve o MESMO resultado: só anota.
import { Personagem } from "../modelo/Personagem.js";

export type Evento =
  | { tipo: "acao"; autor: Personagem; alvo: Personagem; especial: boolean }
  | { tipo: "dano"; alvo: Personagem; valor: number; vivo: boolean }
  | { tipo: "cura"; alvo: Personagem; valor: number };

let gravacao: Evento[] | null = null;
let profundidade = 0; // evita anotar a mesma ação duas vezes (habilidade que chama atacar)
const observados = new WeakSet<Personagem>();

export function observar(p: Personagem): void {
  if (observados.has(p)) return;
  observados.add(p);
  const atacar = p.atacar.bind(p);
  const usarHabilidade = p.usarHabilidade.bind(p);
  const receberDano = p.receberDano.bind(p);
  const curar = p.curar.bind(p);

  const acao = (alvo: Personagem, especial: boolean, executar: () => string): string => {
    if (gravacao && profundidade === 0) gravacao.push({ tipo: "acao", autor: p, alvo, especial });
    profundidade++;
    try {
      return executar();
    } finally {
      profundidade--;
    }
  };

  p.atacar = alvo => acao(alvo, false, () => atacar(alvo));
  p.usarHabilidade = alvo => acao(alvo, true, () => usarHabilidade(alvo));
  p.receberDano = dano => {
    const valor = receberDano(dano);
    gravacao?.push({ tipo: "dano", alvo: p, valor, vivo: p.estaVivo() });
    return valor;
  };
  p.curar = quantia => {
    const valor = curar(quantia);
    gravacao?.push({ tipo: "cura", alvo: p, valor });
    return valor;
  };
}

export function gravar<T>(executar: () => T): { resultado: T; eventos: Evento[] } {
  const eventos: Evento[] = [];
  gravacao = eventos;
  profundidade = 0;
  try {
    return { resultado: executar(), eventos };
  } finally {
    gravacao = null;
  }
}
