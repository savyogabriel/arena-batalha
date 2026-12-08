import { Personagem } from "./Personagem.js";
import { criarPersonagem } from "./Fabrica.js";

// Heróis prontos: entram no grupo pela jornada (ao vencer um chefe) ou pela taverna (com moedas).
// O visual fica em texto simples; quem desenha o sprite é a interface.
export type Visual = { pele: string; cabelo: string; corCabelo: string; roupa: string; corRoupa: string };
export type Origem = { tipo: "jornada"; ato: number } | { tipo: "taverna"; preco: number; aPartirDoAto: number };

export type HeroiPronto = {
  id: number; nome: string; classe: string; titulo: string; historia: string;
  nivel: number; visual: Visual; origem: Origem;
};

export const HEROIS: HeroiPronto[] = [
  // Libertados pelos chefes da jornada
  { id: 101, nome: "Brienne", classe: "Paladino", titulo: "a escudeira da mina", nivel: 3,
    historia: "Guardava a mina até o golem acordar. Livre, jura proteger o grupo.",
    visual: { pele: "clara", cabelo: "coque", corCabelo: "loiro", roupa: "armadura", corRoupa: "branco" },
    origem: { tipo: "jornada", ato: 1 } },
  { id: 102, nome: "Iara", classe: "Curandeiro", titulo: "a erva-doce do pântano", nivel: 5,
    historia: "Prisioneira da bruxa, conhece toda planta que cura e toda que mata.",
    visual: { pele: "media", cabelo: "longo", corCabelo: "preto", roupa: "manto", corRoupa: "verde" },
    origem: { tipo: "jornada", ato: 2 } },
  { id: 103, nome: "Dimitri", classe: "Vampiro", titulo: "o filho renegado", nivel: 7,
    historia: "Filho do conde, prefere caçar o pai a herdar o castelo.",
    visual: { pele: "palida", cabelo: "curto", corCabelo: "preto", roupa: "capuz", corRoupa: "vermelho" },
    origem: { tipo: "jornada", ato: 3 } },
  { id: 104, nome: "Kaida", classe: "Ninja", titulo: "a lâmina de cinzas", nivel: 9,
    historia: "Única sobrevivente da vila que o dragão queimou. Não erra duas vezes.",
    visual: { pele: "clara", cabelo: "moicano", corCabelo: "ruivo", roupa: "capuz", corRoupa: "preto" },
    origem: { tipo: "jornada", ato: 4 } },
  // Contratados na taverna
  { id: 111, nome: "Thorin", classe: "Guerreiro", titulo: "o machado de aluguel", nivel: 2,
    historia: "Luta por qualquer um que pague a próxima rodada.",
    visual: { pele: "media", cabelo: "curto", corCabelo: "castanho", roupa: "armadura", corRoupa: "cinza" },
    origem: { tipo: "taverna", preco: 60, aPartirDoAto: 1 } },
  { id: 112, nome: "Sylvia", classe: "Arqueiro", titulo: "o olho de falcão", nivel: 3,
    historia: "Acerta uma maçã a cem passos, e cobra pela maçã.",
    visual: { pele: "clara", cabelo: "longo", corCabelo: "loiro", roupa: "tunica", corRoupa: "verde" },
    origem: { tipo: "taverna", preco: 90, aPartirDoAto: 1 } },
  { id: 113, nome: "Merlin", classe: "Mago", titulo: "o velho das estrelas", nivel: 4,
    historia: "Diz que já foi rei. Ninguém acredita, mas ninguém duvida das bolas de fogo.",
    visual: { pele: "clara", cabelo: "longo", corCabelo: "branco", roupa: "manto", corRoupa: "azul" },
    origem: { tipo: "taverna", preco: 140, aPartirDoAto: 2 } },
  { id: 114, nome: "Lira", classe: "Bardo", titulo: "a voz do vale", nivel: 4,
    historia: "Canta a coragem dos outros até eles acreditarem nela.",
    visual: { pele: "escura", cabelo: "coque", corCabelo: "ruivo", roupa: "tunica", corRoupa: "roxo" },
    origem: { tipo: "taverna", preco: 150, aPartirDoAto: 2 } },
  { id: 115, nome: "Grom", classe: "Berserker", titulo: "o que não para", nivel: 6,
    historia: "Quanto mais apanha, mais ri. Ninguém gosta de ouvir essa risada.",
    visual: { pele: "verde", cabelo: "moicano", corCabelo: "preto", roupa: "tunica", corRoupa: "vermelho" },
    origem: { tipo: "taverna", preco: 220, aPartirDoAto: 3 } },
  { id: 116, nome: "Morgana", classe: "Necromante", titulo: "a que fala com ossos", nivel: 7,
    historia: "Os mortos lhe devem favores. Ela cobra todos.",
    visual: { pele: "palida", cabelo: "longo", corCabelo: "preto", roupa: "capuz", corRoupa: "roxo" },
    origem: { tipo: "taverna", preco: 260, aPartirDoAto: 4 } },
  { id: 117, nome: "Véu", classe: "Ilusionista", titulo: "o nome que ninguém lembra", nivel: 8,
    historia: "Talvez já tenha lutado ao seu lado. Talvez nunca tenha existido.",
    visual: { pele: "palida", cabelo: "careca", corCabelo: "branco", roupa: "manto", corRoupa: "dourado" },
    origem: { tipo: "taverna", preco: 300, aPartirDoAto: 4 } },
];

export function heroiPronto(id: number): HeroiPronto | undefined {
  return HEROIS.find(h => h.id === id);
}

// Cria o personagem do herói pronto, já no nível em que ele chega
export function criarHeroiPronto(h: HeroiPronto): Personagem {
  const p = criarPersonagem(h.classe, h.id, h.nome);
  p.definirProgresso(h.nivel, 0);
  return p;
}

export function heroisDaTaverna(atoLiberado: number): HeroiPronto[] {
  return HEROIS.filter(h => h.origem.tipo === "taverna" && h.origem.aPartirDoAto <= atoLiberado);
}
