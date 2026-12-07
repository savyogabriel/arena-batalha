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
import { JogadorDuplicadoError, JogadorNaoEncontradoError, JogadorDerrotadoError, EnergiaInsuficienteError, BatalhaInvalidaError, EquipamentoInvalidoError, CadastroInvalidoError, } from "../src/modelo/Erros.js";
import { Paladino } from "../src/modelo/Paladino.js";
import { Necromante } from "../src/modelo/Necromante.js";
import { Veneno, Atordoado, Escudo } from "../src/modelo/Efeitos.js";
import { EQUIPAMENTOS, equipamentoPorNome } from "../src/modelo/Equipamento.js";
import { IAAgressiva, IADefensiva, IAAleatoria } from "../src/modelo/Estrategias.js";
import { observar, gravar } from "../src/ui/eventos.js";
import { BatalhaEquipes } from "../src/modelo/batalhas/BatalhaEquipes.js";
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
    heroi.equipar(equipamentoPorNome("Espada longa"));
    heroi.equipar(equipamentoPorNome("Armadura de placas"));
    const inimigos = [new Mago(2, "M1"), new Mago(3, "M2")];
    const batalha = new Sobrevivencia(heroi, inimigos);
    batalha.lutarAteOFim();
    esperar(batalha.terminou(), "batalha não terminou");
    esperar(heroi.estaVivo() && batalha.derrotados === 2, "o herói deveria vencer os dois magos");
});
teste("Defender corta o dano pela metade e recarrega energia", () => {
    const mago = new Mago(1, "M");
    mago.defender();
    esperar(mago.energia === 45, `energia esperada 45, veio ${mago.energia}`);
    mago.receberDano(20);
    esperar(mago.vida === 70, `vida esperada 70, veio ${mago.vida}`);
    mago.iniciarTurno(); // a defesa acaba no turno seguinte
    esperar(!mago.defendendo, "ainda está defendendo");
});
teste("Veneno tira vida no início do turno e acaba", () => {
    const g = new Guerreiro(1, "G");
    g.adicionarEfeito(new Veneno(2, 5));
    g.iniciarTurno();
    g.iniciarTurno();
    esperar(g.vida === 110, `vida esperada 110 (veneno ignora defesa), veio ${g.vida}`);
    esperar(!g.temEfeito("Veneno"), "o veneno deveria ter acabado");
});
teste("Atordoado perde a vez", () => {
    const m = new Mago(1, "M");
    m.adicionarEfeito(new Atordoado());
    esperar(!m.iniciarTurno().podeAgir, "deveria perder a vez");
    esperar(m.iniciarTurno().podeAgir, "o atordoamento dura um turno só");
});
teste("Escudo absorve dano até se esgotar", () => {
    const m = new Mago(1, "M");
    m.adicionarEfeito(new Escudo(25));
    m.receberDano(20);
    esperar(m.vida === 80, "o escudo deveria absorver os 20");
    m.receberDano(20); // sobram 5 no escudo
    esperar(m.vida === 65, `vida esperada 65, veio ${m.vida}`);
    esperar(!m.temEfeito("Escudo"), "escudo esgotado deveria sumir");
});
teste("Paladino protege um aliado ferido com escudo", () => {
    const paladino = new Paladino(1, "P");
    const aliado = new Mago(2, "M");
    aliado.receberDano(40);
    esperar(paladino.alvoDeApoio([paladino, aliado]) === aliado, "deveria escolher o mago ferido");
    paladino.usarHabilidade(aliado);
    esperar(aliado.temEfeito("Escudo"), "o aliado deveria ganhar escudo");
});
teste("Necromante envenena e rouba energia", () => {
    const n = new Necromante(1, "N");
    const alvo = new Mago(2, "M");
    n.usarHabilidade(alvo);
    esperar(alvo.temEfeito("Veneno"), "alvo sem veneno");
    esperar(alvo.energia === 20 && n.energia === 20, `energias ${alvo.energia}/${n.energia}`);
});
teste("Mago queima o alvo com a bola de fogo", () => {
    const mago = new Mago(1, "M");
    const alvo = new Vampiro(2, "V");
    mago.usarHabilidade(alvo);
    esperar(alvo.temEfeito("Queimadura"), "alvo sem queimadura");
});
teste("Equipamentos somam bônus e têm limite", () => {
    const m = new Mago(1, "M");
    m.equipar(equipamentoPorNome("Espada longa"));
    m.equipar(equipamentoPorNome("Elmo de ferro"));
    esperar(m.ataque === 14 && m.vidaMaxima === 95 && m.vida === 95, `ataque ${m.ataque}, vida ${m.vida}/${m.vidaMaxima}`);
    esperarErro(() => m.equipar(EQUIPAMENTOS[2]), EquipamentoInvalidoError);
    m.desequipar("Elmo de ferro");
    esperar(m.vidaMaxima === 80 && m.vida === 80, "vida deveria voltar ao normal");
});
teste("Cópia de personagem não compartilha efeitos", () => {
    const m = new Mago(1, "M");
    const copia = m.clonar();
    copia.adicionarEfeito(new Veneno());
    esperar(!m.temEfeito("Veneno"), "o original foi afetado");
});
teste("Estratégias sempre devolvem uma ação válida", () => {
    for (const ia of [new IAAgressiva(), new IADefensiva(), new IAAleatoria()]) {
        const b = new BatalhaEquipes([new Curandeiro(1, "C"), new Paladino(2, "P")], [new Ninja(3, "N"), new Necromante(4, "X")]);
        b.estrategia = ia;
        b.lutarAteOFim();
        esperar(b.terminou(), `${ia.nome} travou a batalha`);
    }
});
teste("IA que tenta a habilidade sem energia perde a vez", () => {
    const mago = new Mago(1, "M");
    const alvo = new Vampiro(2, "V"); // não atordoa, então o mago sempre age
    const duelo = new Duelo(mago, alvo);
    // estratégia que sempre tenta a habilidade, com ou sem energia
    duelo.estrategia = { nome: "Teimosa", decidir: (p, _aliados, inimigos) => ({ tipo: "habilidade", alvo: inimigos[0] }) };
    duelo.proximaRodada(); // 30 de energia: a bola de fogo funciona
    const mensagens = duelo.proximaRodada(); // 10 de energia: falha
    esperar(mensagens.some(m => m.includes("sem energia e perdeu a vez")), "deveria avisar que perdeu a vez");
});
teste("Golpe gera um único evento de dano na cena", () => {
    const a = new Guerreiro(1, "A"), b = new Mago(2, "B");
    observar(a);
    observar(b);
    const { eventos } = gravar(() => a.atacar(b));
    esperar(eventos.filter(e => e.tipo === "dano").length === 1, "o dano foi anotado mais de uma vez");
    const veneno = gravar(() => b.perderVida(5)).eventos;
    esperar(veneno.length === 1 && veneno[0].tipo === "dano" && veneno[0].direto, "dano direto deveria ser anotado");
});
teste("Crítico do Arqueiro causa o dobro do ataque em um só golpe", () => {
    const arq = new Arqueiro(1, "A");
    arq.chanceCritico = 1;
    const alvo = new Guerreiro(2, "G"); // defesa 5
    arq.atacar(alvo);
    esperar(alvo.vida === alvo.vidaMaxima - (arq.ataque * 2 - 5), `dano errado: ${alvo.vidaMaxima - alvo.vida}`);
});
teste("Batalha sem dano termina empatada no limite de rodadas", () => {
    const a = new Curandeiro(1, "A"), b = new Curandeiro(2, "B");
    for (const p of [a, b]) {
        p.equipar(equipamentoPorNome("Amuleto de proteção"));
        p.equipar(equipamentoPorNome("Armadura de placas"));
    }
    // defesa 4 não basta contra ataque 8: usa uma IA que só defende para ninguém sofrer dano
    const duelo = new Duelo(a, b);
    duelo.estrategia = { nome: "Passiva", decidir: p => ({ tipo: "defender", alvo: p }) };
    const msgs = duelo.lutarAteOFim();
    esperar(duelo.terminou() && duelo.empatou(), "deveria terminar empatada");
    esperar(duelo.vencedores().length === 0, "empate não tem vencedor");
    esperar(msgs.some(m => m.includes("Empate")), "deveria avisar o empate");
});
teste("ID inválido lança CadastroInvalidoError", () => {
    const jogo = new Jogo();
    for (const id of [0, -1, 1.5, NaN]) {
        let falhou = false;
        try {
            jogo.criar("Mago", id, "X");
        }
        catch (e) {
            falhou = e instanceof CadastroInvalidoError;
        }
        esperar(falhou, `aceitou o ID ${id}`);
    }
});
console.log(falhas === 0 ? "\nTodos os testes passaram!" : `\n${falhas} teste(s) falharam.`);
if (falhas > 0)
    process.exit(1);
