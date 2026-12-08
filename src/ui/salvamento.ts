// Guarda o progresso no navegador (localStorage): cadastro, níveis, moedas, itens e conquistas
import { Jogo } from "../modelo/Jogo.js";
import { Carteira } from "../modelo/Loja.js";
import { equipamentoPorNome } from "../modelo/Equipamento.js";
import { Aparencia, aparencias } from "./sprites.js";

const CHAVE = "arena-batalha:save:v1";

type PersonagemSalvo = { tipo: string; id: number; nome: string; nivel: number; xp: number; equipamentos: string[]; aparencia?: Aparencia };
type Save = { personagens: PersonagemSalvo[]; moedas: number; itens: string[]; conquistas: string[]; melhorAndar: number };

export type Progresso = { carteira: Carteira; conquistas: Set<string>; melhorAndar: number };

export function salvar(jogo: Jogo, progresso: Progresso): void {
  const save: Save = {
    personagens: jogo.personagens.map(p => ({
      tipo: p.classe, id: p.id, nome: p.nome, nivel: p.nivel, xp: p.xp,
      equipamentos: p.equipamentos.map(e => e.nome), aparencia: aparencias.get(p.id),
    })),
    moedas: progresso.carteira.moedas,
    itens: progresso.carteira.itens,
    conquistas: [...progresso.conquistas],
    melhorAndar: progresso.melhorAndar,
  };
  try { localStorage.setItem(CHAVE, JSON.stringify(save)); } catch { /* armazenamento cheio ou bloqueado */ }
}

// Devolve null se não houver nada salvo (ou se o save estiver corrompido)
export function carregar(jogo: Jogo): Progresso | null {
  let save: Save;
  try {
    const texto = localStorage.getItem(CHAVE);
    if (!texto) return null;
    save = JSON.parse(texto);
  } catch {
    return null;
  }
  for (const s of save.personagens ?? []) {
    try {
      const p = jogo.criar(s.tipo, s.id, s.nome);
      p.definirProgresso(s.nivel ?? 1, s.xp ?? 0);
      for (const nome of s.equipamentos ?? []) {
        const item = equipamentoPorNome(nome);
        if (item) p.equipar(item);
      }
      if (s.aparencia) aparencias.set(s.id, s.aparencia);
    } catch { /* ignora um personagem inválido e segue com o resto */ }
  }
  return {
    carteira: new Carteira(save.moedas ?? 0, save.itens ?? []),
    conquistas: new Set(save.conquistas ?? []),
    melhorAndar: save.melhorAndar ?? 0,
  };
}

export function apagarSave(): void {
  localStorage.removeItem(CHAVE);
}
