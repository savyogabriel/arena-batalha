import { Guerreiro } from "./Guerreiro.js";
import { Mago } from "./Mago.js";
import { Arqueiro } from "./Arqueiro.js";
import { Vampiro } from "./Vampiro.js";
import { Ninja } from "./Ninja.js";
import { Curandeiro } from "./Curandeiro.js";
import { JogadorDuplicadoError, JogadorNaoEncontradoError } from "./Erros.js";
export class Jogo {
    constructor() {
        this._personagens = [];
    }
    get personagens() { return this._personagens; }
    cadastrar(personagem) {
        if (this._personagens.some(p => p.id === personagem.id)) {
            throw new JogadorDuplicadoError(personagem.id);
        }
        this._personagens.push(personagem);
    }
    // Cria o personagem pelo nome do tipo e já cadastra
    criar(tipo, id, nome) {
        if (nome.trim() === "" || isNaN(id)) {
            throw new Error("Informe um ID numérico e um nome.");
        }
        let personagem;
        switch (tipo) {
            case "Guerreiro":
                personagem = new Guerreiro(id, nome);
                break;
            case "Mago":
                personagem = new Mago(id, nome);
                break;
            case "Arqueiro":
                personagem = new Arqueiro(id, nome);
                break;
            case "Vampiro":
                personagem = new Vampiro(id, nome);
                break;
            case "Ninja":
                personagem = new Ninja(id, nome);
                break;
            case "Curandeiro":
                personagem = new Curandeiro(id, nome);
                break;
            default: throw new Error(`Tipo desconhecido: ${tipo}`);
        }
        this.cadastrar(personagem);
        return personagem;
    }
    // Converte "1, 2, 3" na lista de personagens
    buscarVarios(ids) {
        return ids.split(",").filter(t => t.trim() !== "").map(t => this.buscar(Number(t)));
    }
    buscar(id) {
        const personagem = this._personagens.find(p => p.id === id);
        if (!personagem) {
            throw new JogadorNaoEncontradoError(id);
        }
        return personagem;
    }
}
Jogo.TIPOS = ["Guerreiro", "Mago", "Arqueiro", "Vampiro", "Ninja", "Curandeiro"];
