import { aleatorio } from "./Aleatorio.js";
import { Personagem } from "./Personagem.js";
import { Chefe } from "./Chefe.js";
import { criarPersonagem, TIPOS } from "./Fabrica.js";

export const ANDARES_DA_TORRE = 10;
export const CHEFE_A_CADA = 5;
const NOMES = ["Grimm", "Vex", "Sombra", "Krull", "Nyx", "Brann", "Ossos", "Raze", "Ilsa", "Torv"];
const CHEFES = [["Golias", "o Guardião"], ["Malakar", "o Senhor da Torre"]];

// Inimigos da torre: um por andar, mais fortes a cada andar; chefe a cada 5
export function gerarAndares(quantidade = ANDARES_DA_TORRE, sortear: () => number = aleatorio): Personagem[] {
  const inimigos: Personagem[] = [];
  for (let andar = 1; andar <= quantidade; andar++) {
    const id = -andar; // IDs negativos: não colidem com o cadastro
    if (andar % CHEFE_A_CADA === 0) {
      const [nome, titulo] = CHEFES[(andar / CHEFE_A_CADA - 1) % CHEFES.length];
      inimigos.push(new Chefe(id, nome, titulo, andar));
      continue;
    }
    const tipo = TIPOS[Math.floor(sortear() * TIPOS.length)];
    const p = criarPersonagem(tipo, id, `${NOMES[(andar - 1) % NOMES.length]} (andar ${andar})`);
    p.definirProgresso(1 + Math.floor(andar / 2), 0);
    inimigos.push(p);
  }
  return inimigos;
}

export function moedasDoAndar(andar: number): number {
  return andar % CHEFE_A_CADA === 0 ? 40 : 10 + andar * 2;
}
