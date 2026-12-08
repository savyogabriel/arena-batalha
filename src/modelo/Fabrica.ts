import { Personagem } from "./Personagem.js";
import { CadastroInvalidoError } from "./Erros.js";
import { Guerreiro } from "./Guerreiro.js";
import { Mago } from "./Mago.js";
import { Arqueiro } from "./Arqueiro.js";
import { Vampiro } from "./Vampiro.js";
import { Ninja } from "./Ninja.js";
import { Curandeiro } from "./Curandeiro.js";
import { Paladino } from "./Paladino.js";
import { Necromante } from "./Necromante.js";
import { Bardo } from "./Bardo.js";
import { Berserker } from "./Berserker.js";
import { Ilusionista } from "./Ilusionista.js";

export const TIPOS = ["Guerreiro", "Mago", "Arqueiro", "Vampiro", "Ninja", "Curandeiro", "Paladino", "Necromante", "Bardo", "Berserker", "Ilusionista"];

// Cria o personagem pelo nome do tipo
export function criarPersonagem(tipo: string, id: number, nome: string): Personagem {
  switch (tipo) {
    case "Guerreiro": return new Guerreiro(id, nome);
    case "Mago": return new Mago(id, nome);
    case "Arqueiro": return new Arqueiro(id, nome);
    case "Vampiro": return new Vampiro(id, nome);
    case "Ninja": return new Ninja(id, nome);
    case "Curandeiro": return new Curandeiro(id, nome);
    case "Paladino": return new Paladino(id, nome);
    case "Necromante": return new Necromante(id, nome);
    case "Bardo": return new Bardo(id, nome);
    case "Berserker": return new Berserker(id, nome);
    case "Ilusionista": return new Ilusionista(id, nome);
    default: throw new CadastroInvalidoError(`Tipo desconhecido: ${tipo}`);
  }
}
