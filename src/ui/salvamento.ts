// Guarda o progresso no navegador (localStorage): cadastro, níveis, talentos, moedas, itens,
// conquistas, bestiário e recordes. Também exporta e importa o progresso como JSON.
import { Jogo } from "../modelo/Jogo.js";
import { Carteira } from "../modelo/Loja.js";
import { equipamentoPorNome } from "../modelo/Equipamento.js";
import { Linha } from "../modelo/Personagem.js";
import { Bestiario } from "../modelo/Bestiario.js";
import { SaveInvalidoError } from "../modelo/Erros.js";
import { JornadaSalva } from "../modelo/Jornada.js";
import { Aparencia, aparencias } from "./sprites.js";

// v2: a jornada virou o modo principal; o progresso da v1 não é lido (começo novo)
const CHAVE = "cronicas-de-ferro:save:v2";
const CHAVE_ANTIGA = "arena-batalha:save:v2"; // nome antigo do jogo: lido para não perder progresso

type PersonagemSalvo = {
  tipo: string; id: number; nome: string; nivel: number; xp: number; equipamentos: string[];
  aparencia?: Aparencia; talentos?: string[]; linha?: Linha;
};
type Save = {
  personagens: PersonagemSalvo[]; moedas: number; itens: string[]; conquistas: string[]; melhorAndar: number;
  bestiario?: Bestiario; desafios?: { [data: string]: number }; campanhasVencidas?: number;
  jornada?: JornadaSalva | null; contratou?: boolean;
};

export type Progresso = {
  carteira: Carteira; conquistas: Set<string>; melhorAndar: number;
  bestiario: Bestiario; desafios: { [data: string]: number }; campanhasVencidas: number;
  jornada: JornadaSalva | null; contratou: boolean;
};

export function progressoVazio(): Progresso {
  return { carteira: new Carteira(), conquistas: new Set(), melhorAndar: 0, bestiario: {}, desafios: {}, campanhasVencidas: 0, jornada: null, contratou: false };
}

function montarSave(jogo: Jogo, progresso: Progresso): Save {
  return {
    personagens: jogo.personagens.map(p => ({
      tipo: p.classe, id: p.id, nome: p.nome, nivel: p.nivel, xp: p.xp,
      equipamentos: p.equipamentos.map(e => e.nome), aparencia: aparencias.get(p.id),
      talentos: p.talentos, linha: p.linha,
    })),
    moedas: progresso.carteira.moedas,
    itens: progresso.carteira.itens,
    conquistas: [...progresso.conquistas],
    melhorAndar: progresso.melhorAndar,
    bestiario: progresso.bestiario,
    desafios: progresso.desafios,
    campanhasVencidas: progresso.campanhasVencidas,
    jornada: progresso.jornada,
    contratou: progresso.contratou,
  };
}

export function salvar(jogo: Jogo, progresso: Progresso): void {
  try { localStorage.setItem(CHAVE, JSON.stringify(montarSave(jogo, progresso))); } catch { /* armazenamento cheio ou bloqueado */ }
}

function aplicarSave(jogo: Jogo, save: Save): Progresso {
  for (const s of save.personagens ?? []) {
    try {
      const p = jogo.criar(s.tipo, s.id, s.nome);
      p.definirProgresso(s.nivel ?? 1, s.xp ?? 0, s.talentos ?? []);
      for (const nome of s.equipamentos ?? []) {
        const item = equipamentoPorNome(nome);
        if (item) p.equipar(item);
      }
      if (s.linha === "frente" || s.linha === "tras") p.linha = s.linha;
      if (s.aparencia) aparencias.set(s.id, s.aparencia);
    } catch { /* ignora um personagem inválido e segue com o resto */ }
  }
  return {
    carteira: new Carteira(save.moedas ?? 0, save.itens ?? []),
    conquistas: new Set(save.conquistas ?? []),
    melhorAndar: save.melhorAndar ?? 0,
    bestiario: save.bestiario ?? {},
    desafios: save.desafios ?? {},
    campanhasVencidas: save.campanhasVencidas ?? 0,
    jornada: save.jornada ?? null,
    contratou: !!save.contratou,
  };
}

// Devolve null se não houver nada salvo (ou se o save estiver corrompido)
export function carregar(jogo: Jogo): Progresso | null {
  let save: Save;
  try {
    const texto = localStorage.getItem(CHAVE) ?? localStorage.getItem(CHAVE_ANTIGA);
    if (!texto) return null;
    save = JSON.parse(texto);
    if (!save || typeof save !== "object") return null;
    return aplicarSave(jogo, save);
  } catch {
    return null;
  }
}

export function apagarSave(): void {
  localStorage.removeItem(CHAVE);
  localStorage.removeItem(CHAVE_ANTIGA);
}

export function exportarSave(jogo: Jogo, progresso: Progresso): string {
  return JSON.stringify({ formato: "cronicas-de-ferro", versao: 2, ...montarSave(jogo, progresso) }, null, 2);
}

// Confere o arquivo e substitui o save do navegador; a página recarrega depois
export function importarSave(texto: string): void {
  let dados: Save & { formato?: string };
  try {
    dados = JSON.parse(texto);
  } catch {
    throw new SaveInvalidoError("o arquivo não é um JSON válido.");
  }
  if (!dados || typeof dados !== "object" || (dados.formato !== "cronicas-de-ferro" && dados.formato !== "arena-batalha") || !Array.isArray(dados.personagens)) {
    throw new SaveInvalidoError("não parece um progresso exportado das Crônicas de Ferro.");
  }
  const teste = new Jogo();
  aplicarSave(teste, dados);
  if (dados.personagens.length && !teste.personagens.length) throw new SaveInvalidoError("nenhum personagem pôde ser lido.");
  localStorage.setItem(CHAVE, JSON.stringify(dados));
}
