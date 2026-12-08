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
import { Campal } from "../src/modelo/batalhas/Campal.js";
import { Torneio } from "../src/modelo/batalhas/Torneio.js";
import { Sangramento, Lentidao, Furia, Silencio, Reflexo } from "../src/modelo/Efeitos.js";
import { multiplicadorVantagem } from "../src/modelo/Vantagens.js";
import { sinergiasDe } from "../src/modelo/Sinergias.js";
import { Carteira } from "../src/modelo/Loja.js";
import { SaldoInsuficienteError, HabilidadeBloqueadaError, UltimateIndisponivelError } from "../src/modelo/Erros.js";
import { arenaPorChave } from "../src/modelo/Arenas.js";
import { gerarAndares } from "../src/modelo/Torre.js";
import { Chefe } from "../src/modelo/Chefe.js";
import { simularBalanceamento } from "../src/modelo/Simulador.js";
import { CONQUISTAS, novasConquistas } from "../src/modelo/Conquistas.js";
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
    guerreiro.receberDano(20); // defesa 4
    esperar(guerreiro.vida === 110 - 16, `vida esperada 94, veio ${guerreiro.vida}`);
});
teste("A defesa bloqueia no máximo metade do golpe", () => {
    const guerreiro = new Guerreiro(1, "G");
    guerreiro.receberDano(6); // 6 - 4 = 2, mas metade de 6 é 3
    esperar(guerreiro.vida === 110 - 3, `vida esperada 107, veio ${guerreiro.vida}`);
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
    const alvo = new Vampiro(2, "V"); // sem vantagem de classe entre os dois
    arqueiro.atacar(alvo);
    esperar(alvo.vida === 100 - 28, `vida esperada 72, veio ${alvo.vida}`);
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
    aliado.receberDano(64); // perde 60 por causa da defesa
    curandeiro.usarHabilidade(aliado);
    esperar(aliado.vida === 110 - 60 + 35, `vida esperada 85, veio ${aliado.vida}`);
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
    esperar(mago.vida === 85 - 10, `vida esperada 75, veio ${mago.vida}`);
    mago.iniciarTurno(); // a defesa acaba no turno seguinte
    esperar(!mago.defendendo, "ainda está defendendo");
});
teste("Veneno tira vida no início do turno e acaba", () => {
    const g = new Guerreiro(1, "G");
    g.adicionarEfeito(new Veneno(2, 5));
    g.iniciarTurno();
    g.iniciarTurno();
    esperar(g.vida === 100, `vida esperada 100 (veneno ignora defesa), veio ${g.vida}`);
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
    esperar(m.vida === 85, "o escudo deveria absorver os 20");
    m.receberDano(20); // sobram 5 no escudo
    esperar(m.vida === 70, `vida esperada 70, veio ${m.vida}`);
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
    esperar(m.ataque === 14 && m.vidaMaxima === 100 && m.vida === 100, `ataque ${m.ataque}, vida ${m.vida}/${m.vidaMaxima}`);
    esperarErro(() => m.equipar(EQUIPAMENTOS[2]), EquipamentoInvalidoError);
    m.desequipar("Elmo de ferro");
    esperar(m.vidaMaxima === 85 && m.vida === 85, "vida deveria voltar ao normal");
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
    const alvo = new Guerreiro(2, "G"); // defesa 4
    arq.atacar(alvo);
    esperar(alvo.vida === alvo.vidaMaxima - (arq.ataque * 2 - 4), `dano errado: ${alvo.vidaMaxima - alvo.vida}`);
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
// ---------- Novidades da versão 4 ----------
teste("Vantagem de classe aumenta o dano em 25%", () => {
    esperar(multiplicadorVantagem("Guerreiro", "Arqueiro") === 1.25, "Guerreiro deveria ter vantagem");
    esperar(multiplicadorVantagem("Arqueiro", "Guerreiro") === 1, "Arqueiro não tem vantagem sobre Guerreiro");
    const g = new Guerreiro(1, "G"), a = new Arqueiro(2, "A");
    g.atacar(a);
    esperar(a.vida === 85 - Math.round(14 * 1.25), `dano errado: ${85 - a.vida}`);
});
teste("Mais rápido age primeiro na rodada", () => {
    const g = new Guerreiro(1, "G"), n = new Ninja(2, "N"); // Ninja velocidade 9, Guerreiro 3
    n.chanceEsquiva = 0;
    const duelo = new Duelo(g, n);
    const msgs = duelo.proximaRodada();
    const iNinja = msgs.findIndex(m => m.startsWith("N ")), iGuerreiro = msgs.findIndex(m => m.startsWith("G "));
    esperar(iNinja >= 0 && iGuerreiro >= 0 && iNinja < iGuerreiro, "o Ninja deveria agir antes");
});
teste("Lentidão reduz a velocidade", () => {
    const n = new Ninja(1, "N");
    const antes = n.velocidade;
    n.adicionarEfeito(new Lentidao());
    esperar(n.velocidade === antes - 4, "deveria ficar 4 mais lento");
});
teste("Sangramento piora a cada turno", () => {
    const m = new Mago(1, "M");
    m.adicionarEfeito(new Sangramento(3, 3));
    m.iniciarTurno();
    m.iniciarTurno();
    esperar(m.vida === 85 - 3 - 5, `vida errada: ${m.vida}`);
});
teste("Silêncio impede a habilidade com HabilidadeBloqueadaError", () => {
    const m = new Mago(1, "M"), g = new Guerreiro(2, "G");
    m.adicionarEfeito(new Silencio());
    esperar(!m.podeUsarHabilidade(), "não deveria poder usar");
    esperarErro(() => m.usarHabilidade(g), HabilidadeBloqueadaError);
});
teste("Fúria aumenta o dano causado", () => {
    const v = new Vampiro(1, "V"), alvo = new Vampiro(2, "W");
    v.adicionarEfeito(new Furia());
    v.atacar(alvo);
    esperar(alvo.vida === 100 - Math.round(12 * 1.3), `dano errado: ${100 - alvo.vida}`);
});
teste("Reflexo devolve 30% do dano a quem atacou", () => {
    const a = new Vampiro(1, "A"), alvo = new Vampiro(2, "B");
    alvo.adicionarEfeito(new Reflexo());
    const golpe = a.atacar(alvo); // Vampiro recupera metade do dano: compara com a cura
    esperar(a.estatisticas.danoRecebido === Math.floor(12 * 0.3), `refletiu ${a.estatisticas.danoRecebido} (${golpe})`);
});
teste("Ultimate só funciona com a carga cheia e uma vez por luta", () => {
    const g = new Guerreiro(1, "G"), alvo = new Paladino(2, "P");
    esperarErro(() => g.usarUltimate(alvo), UltimateIndisponivelError);
    g.perderVida(105); // apanhar carrega a ultimate (metade do dano recebido)
    g.curar(100);
    esperar(!g.ultimatePronta, "52 de carga ainda não basta");
    g.perderVida(100);
    esperar(g.ultimatePronta, "deveria estar pronta");
    g.usarUltimate(alvo);
    esperar(!g.ultimatePronta && g.ultimateUsada, "só uma vez por luta");
    esperarErro(() => g.usarUltimate(alvo), UltimateIndisponivelError);
});
teste("Sinergia Guerreiro + Mago dá +3 de ataque na batalha de equipes", () => {
    const g = new Guerreiro(1, "G"), m = new Mago(2, "M"), a = new Arqueiro(3, "A"), n = new Ninja(4, "N");
    esperar(sinergiasDe(["Guerreiro", "Mago"]).length === 1, "deveria achar a sinergia");
    const b = new BatalhaEquipes([g, m], [a, n]);
    esperar(g.ataque === 17 && m.ataque === 13, `ataque errado: ${g.ataque}, ${m.ataque}`);
    esperar(b.sinergias[0].length === 1 && b.sinergias[1].length === 1, "Arqueiro + Ninja também combinam");
});
teste("XP sobe de nível e aumenta vida e ataque", () => {
    const g = new Guerreiro(1, "G");
    const niveis = g.ganharXp(100);
    esperar(niveis === 1 && g.nivel === 2, "deveria subir para o nível 2");
    esperar(g.vidaMaxima === 118 && g.ataque === 16, `atributos: ${g.vidaMaxima}, ${g.ataque}`);
    const clone = g.clonar();
    esperar(clone.nivel === 2 && clone.ataque === 16, "o clone mantém o nível");
});
teste("Loja: comprar gasta moedas e falta de saldo lança SaldoInsuficienteError", () => {
    const c = new Carteira(100);
    const botas = equipamentoPorNome("Botas aladas");
    const lamina = equipamentoPorNome("Lâmina vampírica");
    esperar(!c.possui(botas) && c.possui(equipamentoPorNome("Espada longa")), "comuns são grátis; raros não");
    c.comprar(botas);
    esperar(c.moedas === 40 && c.possui(botas), "deveria ter comprado");
    esperarErro(() => c.comprar(lamina), SaldoInsuficienteError);
    esperarErro(() => c.comprar(botas), EquipamentoInvalidoError);
});
teste("Batalha campal termina com um só de pé", () => {
    const lutadores = [new Guerreiro(1, "G"), new Mago(2, "M"), new Arqueiro(3, "A"), new Vampiro(4, "V")];
    const b = new Campal(lutadores);
    b.lutarAteOFim();
    esperar(b.terminou(), "deveria terminar");
    esperar(b.empatou() || b.vencedores().length === 1, "só um vencedor");
    esperarErro(() => new Campal(lutadores.slice(0, 2)), BatalhaInvalidaError);
});
teste("Torneio de 4 coroa um campeão depois de 3 partidas", () => {
    const lutadores = [new Guerreiro(1, "G"), new Mago(2, "M"), new Arqueiro(3, "A"), new Vampiro(4, "V")];
    const t = new Torneio(lutadores);
    t.lutarAteOFim();
    esperar(t.terminou() && t.campeao !== null, "deveria ter campeão");
    esperar(t.chave.length === 3 && t.chave[1].length === 2, `chave errada: ${t.chave.map(f => f.length)}`);
    esperarErro(() => new Torneio(lutadores.slice(0, 3)), BatalhaInvalidaError);
});
teste("Torre gera 10 andares com chefes no 5 e no 10", () => {
    const andares = gerarAndares();
    esperar(andares.length === 10, "10 andares");
    esperar(andares[4] instanceof Chefe && andares[9] instanceof Chefe, "chefes nos andares 5 e 10");
    esperar(andares[8].nivel > andares[0].nivel, "andares mais altos são mais fortes");
});
teste("Chefe entra na fase dois na metade da vida", () => {
    const c = new Chefe(-5, "Golias", "o Guardião", 5);
    c.receberDano(Math.ceil(c.vidaMaxima / 2) + c.defesa);
    esperar(c.faseDois && c.temEfeito("Fúria"), "deveria enfurecer");
});
teste("Arena do pântano faz o veneno durar mais; templo aumenta a cura", () => {
    const m = new Mago(1, "M"), c = new Curandeiro(2, "C");
    const b = new Duelo(m, c);
    b.arena = arenaPorChave("pantano");
    m.adicionarEfeito(new Veneno(3, 5));
    esperar(m.efeitos[0].turnos === 5, `turnos: ${m.efeitos[0].turnos}`);
    b.arena = arenaPorChave("templo");
    m.perderVida(50);
    esperar(m.curar(10) === 15, "cura 50% maior");
});
teste("Jogador controla o lado A: a batalha espera a decisão", () => {
    const g = new Guerreiro(1, "G"), m = new Mago(2, "M");
    const b = new Duelo(g, m);
    b.controlar(g);
    b.proximaRodada(); // Mago é mais rápido: age e depois espera o Guerreiro
    esperar(b.vezDoJogador() === g, "deveria ser a vez do jogador");
    const antes = m.vida;
    b.proximaRodada({ tipo: "atacar", alvo: m });
    esperar(m.vida < antes, "o ataque do jogador deveria acontecer");
    esperar(b.vezDoJogador() === null, "a rodada acabou");
});
teste("Erro do jogador não gasta o turno", () => {
    const g = new Guerreiro(1, "G"), m = new Mago(2, "M");
    const b = new Duelo(g, m);
    b.controlar(m);
    b.proximaRodada();
    m.recarregarEnergia(-100);
    esperarErro(() => b.proximaRodada({ tipo: "habilidade", alvo: g }), EnergiaInsuficienteError);
    esperar(b.vezDoJogador() === m, "ainda é a vez do jogador");
});
teste("Histórico de vida e estatísticas da luta", () => {
    const g = new Guerreiro(1, "G"), m = new Mago(2, "M");
    const b = new Duelo(g, m);
    b.lutarAteOFim();
    esperar(b.historicoVida(g).length === b.rodada + 1, `histórico: ${b.historicoVida(g).length} x ${b.rodada}`);
    esperar(g.estatisticas.danoCausado + m.estatisticas.danoCausado > 0, "deveria anotar dano");
});
teste("Simulador devolve taxa de vitória para todas as classes", () => {
    const { ranking } = simularBalanceamento(4);
    esperar(ranking.length === Jogo.TIPOS.length, "uma linha por classe");
    esperar(ranking.every(r => r.taxa >= 0 && r.taxa <= 1), "taxa entre 0 e 1");
});
teste("Conquistas: só devolve as novas", () => {
    const g = new Guerreiro(1, "G");
    const resumo = { modo: "duelo", ladoA: [g], ladoB: [], vencedores: [g], controlada: true, andaresVencidos: 0, campeao: null, maiorNivel: 1, itensEpicos: 0 };
    const novas = novasConquistas(resumo, new Set(["primeira"]));
    esperar(novas.some(c => c.id === "comandante") && !novas.some(c => c.id === "primeira"), "deveria ignorar as já obtidas");
    esperar(CONQUISTAS.length >= 10, "pelo menos 10 conquistas");
});
console.log(falhas === 0 ? "\nTodos os testes passaram!" : `\n${falhas} teste(s) falharam.`);
if (falhas > 0)
    process.exit(1);
