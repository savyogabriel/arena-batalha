// Testes simples, sem framework. Rode com: npm test
import { Jogo } from "../src/modelo/Jogo.js";
import { Guerreiro } from "../src/modelo/Guerreiro.js";
import { Mago } from "../src/modelo/Mago.js";
import { Arqueiro } from "../src/modelo/Arqueiro.js";
import { Vampiro } from "../src/modelo/Vampiro.js";
import { Ninja } from "../src/modelo/Ninja.js";
import { Curandeiro } from "../src/modelo/Curandeiro.js";
import { Duelo } from "../src/modelo/batalhas/Duelo.js";
import { Sobrevivencia } from "../src/modelo/batalhas/Sobrevivencia.js";
import { JogadorDuplicadoError, JogadorNaoEncontradoError, JogadorDerrotadoError, EnergiaInsuficienteError, BatalhaInvalidaError, } from "../src/modelo/Erros.js";
let falhas = 0;
function teste(nome, funcao) {
    try {
        funcao();
        console.log(`✅ ${nome}`);
    }
    catch (e) {
        falhas++;
        console.log(`❌ ${nome}: ${e instanceof Error ? e.message : e}`);
    }
}
function esperar(condicao, mensagem) {
    if (!condicao)
        throw new Error(mensagem);
}
function esperarErro(funcao, tipo) {
    try {
        funcao();
    }
    catch (e) {
        esperar(e instanceof tipo, `esperava ${tipo.name}, veio ${e}`);
        return;
    }
    throw new Error(`esperava ${tipo.name}, mas nenhum erro foi lançado`);
}
teste("Cadastrar ID repetido lança JogadorDuplicadoError", () => {
    const jogo = new Jogo();
    jogo.criar("Guerreiro", 1, "A");
    esperarErro(() => jogo.criar("Mago", 1, "B"), JogadorDuplicadoError);
});
teste("Buscar ID inexistente lança JogadorNaoEncontradoError", () => {
    const jogo = new Jogo();
    esperarErro(() => jogo.buscar(99), JogadorNaoEncontradoError);
});
teste("Personagem derrotado não pode atacar", () => {
    const mago = new Mago(1, "Mago");
    const guerreiro = new Guerreiro(2, "Guerreiro");
    mago.receberDano(1000);
    esperarErro(() => mago.atacar(guerreiro), JogadorDerrotadoError);
});
teste("Habilidade sem energia lança EnergiaInsuficienteError", () => {
    const mago = new Mago(1, "Mago"); // começa com 30 de energia, habilidade custa 20
    const alvo = new Guerreiro(2, "Alvo");
    mago.usarHabilidade(alvo);
    esperarErro(() => mago.usarHabilidade(alvo), EnergiaInsuficienteError);
});
teste("Duelo de um personagem consigo mesmo lança BatalhaInvalidaError", () => {
    const ninja = new Ninja(1, "Ninja");
    esperarErro(() => new Duelo(ninja, ninja), BatalhaInvalidaError);
});
teste("Guerreiro reduz o dano recebido com a defesa", () => {
    const guerreiro = new Guerreiro(1, "G");
    guerreiro.receberDano(20);
    esperar(guerreiro.vida === 105, `vida esperada 105, veio ${guerreiro.vida}`);
});
teste("Vampiro recupera metade do dano causado sem passar da vida máxima", () => {
    const vampiro = new Vampiro(1, "V");
    const alvo = new Mago(2, "M");
    vampiro.receberDano(20); // 80 de vida
    vampiro.atacar(alvo); // causa 12, recupera 6
    esperar(vampiro.vida === 86, `vida esperada 86, veio ${vampiro.vida}`);
    vampiro.curar(1000);
    esperar(vampiro.vida === vampiro.vidaMaxima, "vida passou do máximo");
});
teste("Arqueiro com 100% de crítico causa dano dobrado", () => {
    const arqueiro = new Arqueiro(1, "A");
    arqueiro.chanceCritico = 1;
    const alvo = new Mago(2, "M");
    arqueiro.atacar(alvo);
    esperar(alvo.vida === 80 - 28, `vida esperada 52, veio ${alvo.vida}`);
});
teste("Ninja com 100% de esquiva não recebe dano", () => {
    const ninja = new Ninja(1, "N");
    ninja.chanceEsquiva = 1;
    ninja.receberDano(50);
    esperar(ninja.vida === ninja.vidaMaxima, "ninja deveria ter desviado");
});
teste("Curandeiro recupera a vida de um aliado", () => {
    const curandeiro = new Curandeiro(1, "C");
    const aliado = new Guerreiro(2, "G");
    aliado.receberDano(55); // perde 50 por causa da defesa
    curandeiro.usarHabilidade(aliado);
    esperar(aliado.vida === 100, `vida esperada 100, veio ${aliado.vida}`);
});
teste("Duelo termina com um vencedor", () => {
    const duelo = new Duelo(new Guerreiro(1, "G"), new Mago(2, "M"));
    duelo.lutarAteOFim();
    esperar(duelo.terminou(), "duelo não terminou");
    esperar(duelo.vencedores().length === 1, "deveria haver um vencedor");
});
teste("Sobrevivência: herói forte derrota todos os inimigos em sequência", () => {
    const heroi = new Vampiro(1, "Herói");
    const inimigos = [new Mago(2, "M1"), new Mago(3, "M2")];
    const batalha = new Sobrevivencia(heroi, inimigos);
    batalha.lutarAteOFim();
    esperar(batalha.terminou(), "batalha não terminou");
    esperar(heroi.estaVivo() && batalha.derrotados === 2, "o herói deveria vencer os dois magos");
});
console.log(falhas === 0 ? "\nTodos os testes passaram!" : `\n${falhas} teste(s) falharam.`);
if (falhas > 0)
    process.exit(1);
