import { Jogo } from "../modelo/Jogo.js";
import { Personagem } from "../modelo/Personagem.js";
import { Batalha } from "../modelo/batalhas/Batalha.js";
import { Duelo } from "../modelo/batalhas/Duelo.js";
import { BatalhaEquipes } from "../modelo/batalhas/BatalhaEquipes.js";
import { Sobrevivencia } from "../modelo/batalhas/Sobrevivencia.js";
import { OPCOES, CAMPOS, Aparencia, aparencias, aparenciaDe, spriteURL } from "./sprites.js";
import { observar, gravar } from "./eventos.js";
import { montarCena, tocarCena, pularCena, sincronizarCena } from "./cena.js";
import { Retrato, fotografar, animarDiferencas, destacarVencedores, animarEntrada } from "./animacoes.js";

const jogo = new Jogo();
let batalha: Batalha | null = null;
let participantes: Personagem[] = [];

function elemento(id: string): HTMLElement {
  return document.getElementById(id) as HTMLElement;
}

// Lê o valor de um input ou select
function valor(id: string): string {
  return (document.getElementById(id) as HTMLInputElement).value;
}

function mostrarErro(e: unknown): void {
  elemento("erro").textContent = e instanceof Error ? e.message : String(e);
}

function limparErro(): void {
  elemento("erro").textContent = "";
}

function cartao(p: Personagem): string {
  const porcentagem = (p.vida / p.vidaMaxima) * 100;
  return `
    <div class="cartao ${p.estaVivo() ? "" : "morto"}" data-id="${p.id}">
      <img class="sprite" src="${spriteURL(aparenciaDe(p.id), p.classe)}" alt="">
      <div>
      <strong>#${p.id} ${p.nome}</strong> (${p.classe})<br>
      Vida: ${p.vida}/${p.vidaMaxima}
      <div class="barra"><div style="width:${porcentagem}%"></div></div>
      Ataque: ${p.ataque} | Energia: ${p.energia}<br>
      <small>${p.descricaoHabilidade} (custo ${p.custoHabilidade})</small>
      </div>
    </div>`;
}

function desenharLista(): void {
  elemento("lista").innerHTML = jogo.personagens.map(cartao).join("");
}

function desenharArena(mensagens: string[]): void {
  if (!batalha) return;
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
    destacarVencedores(elemento("participantes"), batalha.vencedores());
  }
}

const ajudas: { [modo: string]: string[] } = {
  duelo: ["Dois personagens lutam entre si.", "ID do lutador 1", "ID do lutador 2"],
  equipes: ["Duas equipes se enfrentam.", "IDs da equipe A (ex.: 1,2)", "IDs da equipe B (ex.: 3,4)"],
  sobrevivencia: ["Um herói enfrenta inimigos, um de cada vez, e recupera 20 de vida a cada vitória.", "ID do herói", "IDs dos inimigos (ex.: 2,3,4)"],
};

function atualizarAjuda(): void {
  const [texto, a, b] = ajudas[valor("modo")];
  elemento("ajuda-modo").textContent = texto;
  (elemento("lado-a") as HTMLInputElement).placeholder = a;
  (elemento("lado-b") as HTMLInputElement).placeholder = b;
}

function criarBatalha(modo: string, ladoA: Personagem[], ladoB: Personagem[]): Batalha {
  if (modo === "duelo") return new Duelo(ladoA[0], ladoB[0]);
  if (modo === "equipes") return new BatalhaEquipes(ladoA, ladoB);
  return new Sobrevivencia(ladoA[0], ladoB);
}

elemento("form-cadastro").addEventListener("submit", evento => {
  evento.preventDefault();
  limparErro();
  try {
    jogo.criar(
      valor("tipo"),
      Number(valor("id")),
      valor("nome")
    );
    aparencias.set(Number(valor("id")), aparenciaEscolhida());
    desenharLista();
  } catch (e) {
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
    participantes.forEach(observar);
    concluirPendente = null;
    montarCena(elemento("palco"), ladoA, ladoB);
    elemento("arena").hidden = false;
    elemento("titulo-arena").textContent = `Arena: ${batalha.nome}`;
    elemento("resultado").textContent = "";
    elemento("log").innerHTML = "";
    desenharArena([]);
    animarEntrada(elemento("participantes"));
    desenharLista();
  } catch (e) {
    mostrarErro(e);
  }
});

function mostrarResultado(mensagens: string[], antes: Retrato): void {
  if (!batalha) return;
  desenharArena(mensagens);
  animarDiferencas(elemento("participantes"), antes, participantes);
  desenharLista();
  sincronizarCena(participantes, batalha.vencedores());
}

// Resultado que espera a cena terminar; é mostrado na hora se a cena for pulada
let concluirPendente: (() => void) | null = null;

function finalizarCena(): void {
  pularCena();
  const concluir = concluirPendente;
  concluirPendente = null;
  concluir?.();
}

function movimentoReduzido(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// A lógica termina antes de qualquer animação começar
function jogarEAnimar(acao: () => string[], comCena: boolean): void {
  if (!batalha) return;
  finalizarCena();
  const antes = fotografar(participantes);
  const { resultado, eventos } = gravar(acao);
  if (!comCena || movimentoReduzido() || eventos.length === 0) {
    mostrarResultado(resultado, antes);
    return;
  }
  const concluir = () => mostrarResultado(resultado, antes);
  concluirPendente = concluir;
  tocarCena(eventos, () => {
    if (concluirPendente !== concluir) return;
    concluirPendente = null;
    concluir();
  });
}

elemento("rodada").addEventListener("click", () => {
  jogarEAnimar(() => batalha ? batalha.proximaRodada() : [], true);
});

elemento("fim").addEventListener("click", () => {
  jogarEAnimar(() => batalha ? batalha.lutarAteOFim() : [], false);
});

elemento("modo").addEventListener("change", atualizarAjuda);

function aparenciaEscolhida(): Aparencia {
  const a = {} as { [campo: string]: string };
  for (const campo of CAMPOS) a[campo] = valor(`ap-${campo}`);
  return a as Aparencia;
}

function atualizarPrevia(): void {
  (elemento("previa-sprite") as HTMLImageElement).src = spriteURL(aparenciaEscolhida(), valor("tipo"));
}

for (const campo of CAMPOS) {
  const select = elemento(`ap-${campo}`);
  select.innerHTML = Object.keys(OPCOES[campo]).map(o => `<option>${o}</option>`).join("");
  select.addEventListener("change", atualizarPrevia);
}
elemento("tipo").addEventListener("change", atualizarPrevia);
elemento("ap-sortear").addEventListener("click", () => {
  for (const campo of CAMPOS) {
    const select = elemento(`ap-${campo}`) as HTMLSelectElement;
    select.selectedIndex = Math.floor(Math.random() * select.options.length);
  }
  atualizarPrevia();
});

// Preenche o tipo e cadastra alguns personagens de exemplo
elemento("tipo").innerHTML = Jogo.TIPOS.map(t => `<option>${t}</option>`).join("");
jogo.criar("Guerreiro", 1, "Thorin");
jogo.criar("Mago", 2, "Merlin");
jogo.criar("Arqueiro", 3, "Legolas");
jogo.criar("Vampiro", 4, "Drácula");
jogo.criar("Ninja", 5, "Hanzo");
jogo.criar("Curandeiro", 6, "Aurora");
atualizarAjuda();
atualizarPrevia();
desenharLista();
