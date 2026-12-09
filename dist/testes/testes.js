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
import { semear, aleatorio, novaSemente } from "../src/modelo/Aleatorio.js";
import { TalentoInvalidoError, DraftInvalidoError, CampanhaInvalidaError, FusaoInvalidaError } from "../src/modelo/Erros.js";
import { Bardo } from "../src/modelo/Bardo.js";
import { Berserker } from "../src/modelo/Berserker.js";
import { Ilusionista } from "../src/modelo/Ilusionista.js";
import { IAFacil, IADificil, IAOportunista, ESTRATEGIAS } from "../src/modelo/Estrategias.js";
import { Draft, ORDEM_DRAFT } from "../src/modelo/Draft.js";
import { gerarDesafio, REGRAS } from "../src/modelo/Desafio.js";
import { Campanha, CAMADAS } from "../src/modelo/Campanha.js";
import { registrarNoBestiario } from "../src/modelo/Bestiario.js";
import { TIPOS, criarPersonagem } from "../src/modelo/Fabrica.js";
import { PROTECAO_RETAGUARDA } from "../src/modelo/batalhas/Batalha.js";
import { Jornada, ATOS, ETAPAS, contratar } from "../src/modelo/Jornada.js";
import { HEROIS, heroiPronto } from "../src/modelo/Herois.js";
import { GolemDeBasalto, CondeSangrento, Devorador } from "../src/modelo/Chefes.js";
import { GrupoInvalidoError, RecrutamentoInvalidoError, JornadaInvalidaError } from "../src/modelo/Erros.js";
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
    duelo.estrategia = { nome: "Teimosa", decidir: (_p, _aliados, inimigos) => ({ tipo: "habilidade", alvo: inimigos[0] }) };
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
// ---------- Versão 5 ----------
teste("RNG com semente repete a mesma luta", () => {
    const lutar = () => {
        semear(42);
        const d = new Duelo(new Ninja(1, "A"), new Arqueiro(2, "B"));
        d.lutarAteOFim();
        semear(null);
        return d.log.join("|");
    };
    esperar(lutar() === lutar(), "a mesma semente deveria dar o mesmo registro");
});
teste("Talentos: exige nível, um por nível, e somam aos atributos", () => {
    const g = new Guerreiro(1, "G");
    esperarErro(() => g.escolherTalento("forca"), TalentoInvalidoError);
    g.definirProgresso(3, 0);
    esperar(g.talentosPendentes().join() === "3", "nível 3 libera um talento");
    const antes = g.ataque;
    g.escolherTalento("forca");
    esperar(g.ataque === antes + 3, "Força bruta dá +3 de ataque");
    esperarErro(() => g.escolherTalento("vigor"), TalentoInvalidoError);
    esperarErro(() => g.escolherTalento("nada"), TalentoInvalidoError);
    esperar(g.clonar().talentos.includes("forca"), "o clone mantém os talentos");
});
teste("Talento de regeneração cura no início do turno", () => {
    const m = new Mago(1, "M");
    m.definirProgresso(6, 0, ["vigor", "regeneracao"]);
    m.perderVida(30);
    const antes = m.vida;
    m.iniciarTurno();
    esperar(m.vida === antes + 3, `esperava +3, foi ${m.vida - antes}`);
});
teste("Combo: Bola de fogo em alvo envenenado causa dano extra", () => {
    const mago = new Mago(1, "M");
    mago.chanceSilenciar = 0;
    const alvo = new Paladino(2, "P");
    const d = new Duelo(mago, alvo);
    d.estrategia = { nome: "teste", decidir: (_p, _a, inimigos) => ({ tipo: "habilidade", alvo: inimigos[0] }) };
    alvo.adicionarEfeito(new Veneno(3, 5));
    const vidaAntes = alvo.vida;
    d.controlar(alvo);
    const msgs = d.proximaRodada();
    esperar(msgs.some(m => m.includes("Explosão tóxica")), "deveria disparar o combo");
    esperar(mago.estatisticas.combos === 1, "o combo conta nas estatísticas");
    esperar(vidaAntes - alvo.vida > 30, "o combo soma dano");
});
teste("Posicionamento: retaguarda protegida de golpe corpo a corpo", () => {
    const g = new Guerreiro(1, "G");
    const frente = new Paladino(2, "P"), tras = new Mago(3, "M");
    const b = new BatalhaEquipes([g], [frente, tras]);
    esperar(tras.linha === "tras" && frente.linha === "frente", "linhas padrão pela classe");
    esperar(b.protegidoNaRetaguarda(g, tras), "o mago atrás do paladino está protegido");
    esperar(!b.protegidoNaRetaguarda(new Arqueiro(4, "A"), tras), "ataque à distância ignora a proteção");
    frente.perderVida(9999);
    esperar(!b.protegidoNaRetaguarda(g, tras), "sem ninguém na frente, não há proteção");
    esperar(PROTECAO_RETAGUARDA < 1, "a proteção reduz o dano");
});
teste("Intenção da IA é prevista no início da rodada e cumprida", () => {
    const a = new Guerreiro(1, "A"), b = new Mago(2, "B");
    const d = new Duelo(a, b);
    d.controlar(a);
    d.proximaRodada(); // B é mais rápido e age; depois espera A
    d.proximaRodada({ tipo: "defender", alvo: a });
    d.proximaRodada(); // começa a rodada 2 e para na vez de A ou depois de B
    esperar(d.vezDoJogador() === a, "deveria esperar o jogador");
    esperar(d.rodada === 2, "rodada 2");
});
teste("IA difícil finaliza quem pode cair neste turno", () => {
    const p = new Guerreiro(1, "G");
    const quase = new Mago(2, "Quase"), cheio = new Paladino(3, "Cheio");
    quase.perderVida(quase.vida - 5);
    const d = new IADificil().decidir(p, [p], [cheio, quase]);
    esperar(d.alvo === quase && d.tipo === "atacar", `esperava atacar Quase, veio ${d.tipo} em ${d.alvo.nome}`);
});
teste("IA difícil foca o suporte inimigo", () => {
    const p = new Guerreiro(1, "G");
    const cura = new Curandeiro(2, "C"), m = new Mago(3, "M");
    esperar(new IADificil().decidir(p, [p], [m, cura]).alvo === cura, "deveria mirar o Curandeiro");
});
teste("IA fácil e oportunista só devolvem ações válidas", () => {
    for (const ia of [new IAFacil(), new IAOportunista()]) {
        for (let i = 0; i < 50; i++) {
            const p = new Necromante(1, "N"), inim = [new Ninja(2, "X"), new Vampiro(3, "Y")];
            const d = ia.decidir(p, [p], inim);
            esperar(d.tipo === "defender" || inim.includes(d.alvo) || d.alvo === p, `${ia.nome} escolheu alvo inválido`);
            esperar(d.tipo !== "ultimate", `${ia.nome} não tem ultimate pronta`);
        }
    }
    esperar(Object.keys(ESTRATEGIAS).length === 6, "seis IAs disponíveis");
});
teste("Personalidade por personagem sobrepõe a IA da batalha", () => {
    const a = new Guerreiro(1, "A"), b = new Mago(2, "B");
    const d = new Duelo(a, b);
    const f = new IAFacil();
    d.definirEstrategia(b, f);
    esperar(d.estrategiaDe(b) === f && d.estrategiaDe(a) === d.estrategia, "estratégia própria só para B");
});
teste("Novas classes: Bardo inspira, Berserker escala, Ilusionista anula golpes", () => {
    const bardo = new Bardo(1, "B"), g = new Guerreiro(2, "G");
    bardo.usarHabilidade(g);
    esperar(g.temEfeito("Inspirado"), "o aliado fica inspirado");
    const bers = new Berserker(3, "Z");
    const base = bers.ataque;
    bers.perderVida(Math.floor(bers.vidaMaxima / 2));
    esperar(bers.ataque > base, "o Berserker ferido bate mais forte");
    const ilu = new Ilusionista(4, "I");
    ilu.usarHabilidade(g);
    const vida = ilu.vida;
    ilu.receberDano(50);
    ilu.receberDano(50);
    esperar(ilu.vida === vida, "duas imagens anulam dois golpes");
    ilu.receberDano(50);
    esperar(ilu.vida < vida, "o terceiro golpe acerta");
});
teste("Poder da arena: só na vez do jogador, com recarga", () => {
    const a = new Guerreiro(1, "A"), b = new Mago(2, "B");
    const d = new Duelo(a, b);
    d.arena = arenaPorChave("tempestade");
    d.controlar(a);
    esperarErro(() => d.usarPoderArena(b), BatalhaInvalidaError);
    d.proximaRodada();
    esperar(d.vezDoJogador() === a, "vez do jogador");
    const vida = b.vida;
    d.usarPoderArena(b);
    esperar(b.vida === vida - 15, "o raio causa 15");
    esperar(d.vezDoJogador() === a, "o poder não gasta o turno");
    esperarErro(() => d.usarPoderArena(b), BatalhaInvalidaError);
    esperar(d.decisoesGravadas.length === 1, "o uso fica gravado");
});
teste("Fusão: 3 raros viram um épico; itens consumidos", () => {
    const c = new Carteira(1000);
    esperarErro(() => c.fundir(["Botas aladas"]), FusaoInvalidaError);
    for (const n of ["Botas aladas", "Manto arcano", "Machado rúnico"])
        c.comprar(equipamentoPorNome(n));
    const novo = c.fundir(["Botas aladas", "Manto arcano", "Machado rúnico"]);
    esperar(novo.raridade === "épico", "vira épico");
    esperar(!c.itens.includes("Botas aladas"), "os raros são consumidos");
    const outro = ["Lâmina vampírica", "Coroa do rei antigo"].find(n => n !== novo.nome);
    c.comprar(equipamentoPorNome(outro));
    const lendario = c.fundir([novo.nome, outro]);
    esperar(lendario.raridade === "lendário" && !!lendario.passiva, "dois épicos viram um lendário com passiva");
});
teste("Draft: ordem em cobra, sem repetir classe", () => {
    const d = new Draft();
    esperar(d.etapa?.tipo === "ban", "começa banindo");
    d.escolher("Mago");
    esperarErro(() => d.escolher("Mago"), DraftInvalidoError);
    while (!d.terminou)
        d.escolher(d.sugestao());
    const [a, b] = d.picks;
    esperar(a.length === 3 && b.length === 3, "três para cada lado");
    esperar(new Set([...a, ...b, ...d.bans[0], ...d.bans[1]]).size === ORDEM_DRAFT.length, "nenhuma classe repetida");
    esperarErro(() => d.escolher("Ninja"), DraftInvalidoError);
});
teste("Desafio diário: mesma data, mesmo desafio", () => {
    const x = gerarDesafio("2026-12-07"), y = gerarDesafio("2026-12-07"), z = gerarDesafio("2026-12-08");
    esperar(JSON.stringify({ ...x, regra: x.regra.id }) === JSON.stringify({ ...y, regra: y.regra.id }), "determinístico");
    esperar(x.semente !== z.semente, "outro dia, outra semente");
    esperar(x.ladoA.length === 3 && REGRAS.includes(x.regra), "três lutadores e uma regra válida");
});
teste("Campanha: mapa conectado, vida persistente e relíquias", () => {
    semear(7);
    const c = new Campanha(new Guerreiro(1, "G"));
    esperar(c.mapa.filter(n => n.camada === CAMADAS - 1).length === 1, "um chefe no fim");
    for (const n of c.mapa)
        if (n.camada < CAMADAS - 1)
            esperar(n.ligacoes.length > 0, "todo nó leva adiante");
    esperarErro(() => c.inimigos(), CampanhaInvalidaError);
    const primeiro = c.opcoes()[0];
    c.entrar(primeiro.id);
    esperarErro(() => c.entrar(c.mapa[5].id), CampanhaInvalidaError);
    const heroi = c.heroi.clonar();
    const d = new Duelo(heroi, c.inimigos()[0]);
    c.prepararLuta(heroi);
    heroi.perderVida(40);
    c.concluirCombate(heroi, true);
    esperar(c.vida === heroi.vida && c.vida < c.vidaMaxima, "a vida que sobrou continua na jornada");
    esperar(c.ouro > 0, "ganhou ouro");
    const r = c.ganharReliquiaAleatoria();
    const h2 = c.heroi.clonar();
    new Duelo(h2, new Mago(2, "M"));
    c.prepararLuta(h2);
    esperar(h2.vida === c.vida, "a luta começa com a vida da jornada");
    esperar(!!r, "relíquia");
    semear(null);
    void d;
});
teste("Bestiário registra quem foi enfrentado", () => {
    const b = {};
    registrarNoBestiario(b, [new Mago(1, "M")], true);
    registrarNoBestiario(b, [new Mago(2, "M2")], false);
    esperar(b.Mago.enfrentados === 2 && b.Mago.vitorias === 1 && b.Mago.derrotas === 1, "contagens");
});
// ---------- Testes de propriedade: invariantes em milhares de lutas aleatórias ----------
teste("Propriedade: vida, energia e carga ficam sempre dentro dos limites", () => {
    for (let n = 0; n < 300; n++) {
        const semente = novaSemente();
        semear(semente);
        const tam = 1 + Math.floor(aleatorio() * 3);
        const time = (base) => Array.from({ length: tam }, (_, i) => {
            const p = criarPersonagem(TIPOS[Math.floor(aleatorio() * TIPOS.length)], base + i, `P${base + i}`);
            p.definirProgresso(1 + Math.floor(aleatorio() * 9), 0);
            return p;
        });
        const a = time(1), b = time(100);
        const batalha = new BatalhaEquipes(a, b);
        batalha.estrategia = ESTRATEGIAS[Object.keys(ESTRATEGIAS)[n % 6]]();
        let guarda = 0;
        while (!batalha.terminou() && guarda++ < 500) {
            batalha.proximaRodada();
            for (const p of [...a, ...b]) {
                if (p.vida < 0 || p.vida > p.vidaMaxima)
                    throw new Error(`semente ${semente}: vida ${p.vida}/${p.vidaMaxima} de ${p.classe}`);
                if (p.energia < 0 || p.energia > 100)
                    throw new Error(`semente ${semente}: energia ${p.energia}`);
                if (p.carga < 0 || p.carga > 100)
                    throw new Error(`semente ${semente}: carga ${p.carga}`);
            }
        }
        esperar(batalha.terminou(), `semente ${semente}: a batalha deveria terminar`);
    }
    semear(null);
});
teste("Propriedade: a defesa nunca bloqueia mais que metade do golpe", () => {
    for (let n = 0; n < 2000; n++) {
        const p = new Guerreiro(1, "G");
        p.receberBonus({ defesa: Math.floor(Math.random() * 40), vida: 1000 });
        const golpe = 1 + Math.floor(Math.random() * 80);
        const antes = p.vida;
        p.receberDano(golpe);
        esperar(antes - p.vida >= Math.ceil(golpe / 2), `golpe ${golpe} com defesa ${p.defesa} tirou só ${antes - p.vida}`);
    }
});
teste("Propriedade: o mesmo replay (semente + decisões) dá o mesmo resultado", () => {
    for (let n = 0; n < 30; n++) {
        const semente = novaSemente();
        const rodar = () => {
            semear(semente);
            const d = new Duelo(criarPersonagem(TIPOS[n % TIPOS.length], 1, "A"), criarPersonagem(TIPOS[(n * 3 + 1) % TIPOS.length], 2, "B"));
            d.lutarAteOFim();
            semear(null);
            return d.log.join("|");
        };
        esperar(rodar() === rodar(), `semente ${semente} não repetiu`);
    }
});
// ---------- Jornada ----------
teste("Jornada: o grupo exige o protagonista, sem repetidos e com no máximo 3", () => {
    const roster = [new Guerreiro(1, "Eu"), new Mago(2, "M"), new Arqueiro(3, "A"), new Ninja(4, "N")];
    const j = new Jornada(1);
    j.definirGrupo([1, 2, 3], roster);
    esperar(j.grupo.length === 3, "grupo de 3 deveria valer");
    esperarErro(() => j.definirGrupo([2, 3], roster), GrupoInvalidoError);
    esperarErro(() => j.definirGrupo([1, 2, 3, 4], roster), GrupoInvalidoError);
    esperarErro(() => j.definirGrupo([1, 1], roster), GrupoInvalidoError);
    esperarErro(() => j.definirGrupo([1, 99], roster), GrupoInvalidoError);
});
teste("Jornada: vitória avança etapa, derrota repete, chefe abre o próximo ato e recruta", () => {
    const j = new Jornada(1);
    j.concluirEtapa(false);
    esperar(j.etapa === 0, "derrota não deveria avançar");
    for (let i = 0; i < ETAPAS.length - 1; i++)
        j.concluirEtapa(true);
    esperar(j.noChefe, "depois de 3 vitórias vem o chefe");
    esperar(j.inimigos()[0] instanceof GolemDeBasalto, "o chefe do ato 1 é o golem");
    const r = j.concluirEtapa(true);
    esperar(r.atoVencido === 1 && j.numeroDoAto === 2 && j.etapa === 0, "chefe vencido abre o ato 2");
    esperar(r.recrutado?.id === HEROIS.find(h => h.origem.tipo === "jornada" && h.origem.ato === 1).id, "o chefe liberta o herói do ato");
});
teste("Jornada: vencer o chefe final conclui e não aceita mais lutas", () => {
    const j = Jornada.carregar({ protagonista: 1, ato: ATOS.length, etapa: ETAPAS.length - 1, grupo: [1], concluida: false });
    esperar(j.inimigos()[0] instanceof Devorador, "o último chefe é o Devorador");
    esperar(j.concluirEtapa(true).jornadaCompleta && j.concluida && j.atosVencidos === ATOS.length, "jornada deveria terminar");
    esperarErro(() => j.inimigos(), JornadaInvalidaError);
});
teste("Chefes: a couraça do golem segura metade do dano acima de 60% da vida", () => {
    const g = new GolemDeBasalto(-1);
    const antes = g.vida;
    g.receberDano(40);
    esperar(antes - g.vida < 40 && antes - g.vida >= 15, `couraça deveria reduzir o golpe (tirou ${antes - g.vida})`);
});
teste("Chefes: o conde recupera vida ao atacar", () => {
    const c = new CondeSangrento(-1);
    c.receberDano(60);
    const ferido = c.vida;
    c.atacar(new Guerreiro(1, "G"));
    esperar(c.vida > ferido, "o conde deveria se curar com o golpe");
});
teste("Taverna: contrata com moedas e recusa repetido, bloqueado ou herói da jornada", () => {
    const thorin = heroiPronto(111), merlin = heroiPronto(113), brienne = heroiPronto(101);
    const carteira = new Carteira(500);
    const roster = [];
    const p = contratar(thorin, carteira, roster, 1);
    esperar(carteira.moedas === 500 - 60 && p.nivel === thorin.nivel, "deveria cobrar e chegar no nível do herói");
    roster.push(p);
    esperarErro(() => contratar(thorin, carteira, roster, 1), RecrutamentoInvalidoError);
    esperarErro(() => contratar(merlin, carteira, roster, 1), RecrutamentoInvalidoError);
    esperarErro(() => contratar(brienne, carteira, roster, 5), RecrutamentoInvalidoError);
    esperarErro(() => contratar(merlin, new Carteira(10), roster, 2), SaldoInsuficienteError);
});
teste("Jornada: carregar save corrige grupo sem protagonista, repetido ou grande demais", () => {
    const j = Jornada.carregar({ protagonista: 1, ato: 1, etapa: 0, grupo: [2, 2, 3, 4], concluida: false });
    esperar(j.grupo[0] === 1 && j.grupo.length === 3 && new Set(j.grupo).size === 3, `grupo errado: ${j.grupo}`);
});
console.log(falhas === 0 ? "\nTodos os testes passaram!" : `\n${falhas} teste(s) falharam.`);
if (falhas > 0)
    process.exit(1);
