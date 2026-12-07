import { Jogo } from "../modelo/Jogo.js";
import { Duelo } from "../modelo/batalhas/Duelo.js";
import { BatalhaEquipes } from "../modelo/batalhas/BatalhaEquipes.js";
import { Sobrevivencia } from "../modelo/batalhas/Sobrevivencia.js";
const jogo = new Jogo();
let batalha = null;
let participantes = [];
function elemento(id) {
    return document.getElementById(id);
}
// Lê o valor de um input ou select
function valor(id) {
    return document.getElementById(id).value;
}
function mostrarErro(e) {
    elemento("erro").textContent = e instanceof Error ? e.message : String(e);
}
function limparErro() {
    elemento("erro").textContent = "";
}
function cartao(p) {
    const porcentagem = (p.vida / p.vidaMaxima) * 100;
    return `
    <div class="cartao ${p.estaVivo() ? "" : "morto"}">
      <strong>#${p.id} ${p.nome}</strong> (${p.classe})<br>
      Vida: ${p.vida}/${p.vidaMaxima}
      <div class="barra"><div style="width:${porcentagem}%"></div></div>
      Ataque: ${p.ataque} | Energia: ${p.energia}<br>
      <small>${p.descricaoHabilidade} (custo ${p.custoHabilidade})</small>
    </div>`;
}
function desenharLista() {
    elemento("lista").innerHTML = jogo.personagens.map(cartao).join("");
}
function desenharArena(mensagens) {
    if (!batalha)
        return;
    elemento("participantes").innerHTML = participantes.map(cartao).join("");
    const log = elemento("log");
    for (const msg of mensagens) {
        const item = document.createElement("li");
        item.textContent = msg;
        log.appendChild(item);
    }
    log.scrollTop = log.scrollHeight;
    if (batalha.terminou()) {
        const nomes = batalha.vencedores().map(p => p.nome).join(", ");
        elemento("resultado").textContent = `🏆 Vitória de ${nomes}!`;
    }
}
const ajudas = {
    duelo: ["Dois personagens lutam entre si.", "ID do lutador 1", "ID do lutador 2"],
    equipes: ["Duas equipes se enfrentam.", "IDs da equipe A (ex.: 1,2)", "IDs da equipe B (ex.: 3,4)"],
    sobrevivencia: ["Um herói enfrenta inimigos, um de cada vez, e recupera 20 de vida a cada vitória.", "ID do herói", "IDs dos inimigos (ex.: 2,3,4)"],
};
function atualizarAjuda() {
    const [texto, a, b] = ajudas[valor("modo")];
    elemento("ajuda-modo").textContent = texto;
    elemento("lado-a").placeholder = a;
    elemento("lado-b").placeholder = b;
}
function criarBatalha(modo, ladoA, ladoB) {
    if (modo === "duelo")
        return new Duelo(ladoA[0], ladoB[0]);
    if (modo === "equipes")
        return new BatalhaEquipes(ladoA, ladoB);
    return new Sobrevivencia(ladoA[0], ladoB);
}
elemento("form-cadastro").addEventListener("submit", evento => {
    evento.preventDefault();
    limparErro();
    try {
        jogo.criar(valor("tipo"), Number(valor("id")), valor("nome"));
        desenharLista();
    }
    catch (e) {
        mostrarErro(e);
    }
});
elemento("iniciar").addEventListener("click", () => {
    limparErro();
    try {
        const modo = valor("modo");
        const ladoA = jogo.buscarVarios(valor("lado-a"));
        const ladoB = jogo.buscarVarios(valor("lado-b"));
        batalha = criarBatalha(modo, ladoA, ladoB);
        participantes = [...ladoA, ...ladoB];
        elemento("arena").hidden = false;
        elemento("titulo-arena").textContent = `Arena: ${batalha.nome}`;
        elemento("resultado").textContent = "";
        elemento("log").innerHTML = "";
        desenharArena([]);
        desenharLista();
    }
    catch (e) {
        mostrarErro(e);
    }
});
elemento("rodada").addEventListener("click", () => {
    if (batalha)
        desenharArena(batalha.proximaRodada());
    desenharLista();
});
elemento("fim").addEventListener("click", () => {
    if (batalha)
        desenharArena(batalha.lutarAteOFim());
    desenharLista();
});
elemento("modo").addEventListener("change", atualizarAjuda);
// Preenche o tipo e cadastra alguns personagens de exemplo
elemento("tipo").innerHTML = Jogo.TIPOS.map(t => `<option>${t}</option>`).join("");
jogo.criar("Guerreiro", 1, "Thorin");
jogo.criar("Mago", 2, "Merlin");
jogo.criar("Arqueiro", 3, "Legolas");
jogo.criar("Vampiro", 4, "Drácula");
jogo.criar("Ninja", 5, "Hanzo");
jogo.criar("Curandeiro", 6, "Aurora");
atualizarAjuda();
desenharLista();
