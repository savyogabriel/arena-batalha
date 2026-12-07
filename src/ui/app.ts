import { Jogo } from "../modelo/Jogo.js";
import { Personagem } from "../modelo/Personagem.js";
import { Batalha } from "../modelo/batalhas/Batalha.js";
import { Duelo } from "../modelo/batalhas/Duelo.js";
import { BatalhaEquipes } from "../modelo/batalhas/BatalhaEquipes.js";
import { Sobrevivencia } from "../modelo/batalhas/Sobrevivencia.js";

const jogo = new Jogo();
let batalha: Batalha | null = null;
let participantes: Personagem[] = [];

function elemento<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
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
    <div class="cartao ${p.estaVivo() ? "" : "morto"}">
      <strong>#${p.id} ${p.nome}</strong> (${p.classe})<br>
      Vida: ${p.vida}/${p.vidaMaxima}
      <div class="barra"><div style="width:${porcentagem}%"></div></div>
      Ataque: ${p.ataque} | Energia: ${p.energia}<br>
      <small>${p.descricaoHabilidade} (custo ${p.custoHabilidade})</small>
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
  }
}

const ajudas: Record<string, string[]> = {
  duelo: ["Dois personagens lutam entre si.", "ID do lutador 1", "ID do lutador 2"],
  equipes: ["Duas equipes se enfrentam.", "IDs da equipe A (ex.: 1,2)", "IDs da equipe B (ex.: 3,4)"],
  sobrevivencia: ["Um herói enfrenta inimigos, um de cada vez, e recupera 20 de vida a cada vitória.", "ID do herói", "IDs dos inimigos (ex.: 2,3,4)"],
};

function atualizarAjuda(): void {
  const [texto, a, b] = ajudas[elemento<HTMLSelectElement>("modo").value];
  elemento("ajuda-modo").textContent = texto;
  elemento<HTMLInputElement>("lado-a").placeholder = a;
  elemento<HTMLInputElement>("lado-b").placeholder = b;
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
      elemento<HTMLSelectElement>("tipo").value,
      Number(elemento<HTMLInputElement>("id").value),
      elemento<HTMLInputElement>("nome").value
    );
    desenharLista();
  } catch (e) {
    mostrarErro(e);
  }
});

elemento("iniciar").addEventListener("click", () => {
  limparErro();
  try {
    const modo = elemento<HTMLSelectElement>("modo").value;
    const ladoA = jogo.buscarVarios(elemento<HTMLInputElement>("lado-a").value);
    const ladoB = jogo.buscarVarios(elemento<HTMLInputElement>("lado-b").value);
    batalha = criarBatalha(modo, ladoA, ladoB);
    participantes = [...ladoA, ...ladoB];
    elemento("arena").hidden = false;
    elemento("titulo-arena").textContent = `Arena: ${batalha.nome}`;
    elemento("resultado").textContent = "";
    elemento("log").innerHTML = "";
    desenharArena([]);
    desenharLista();
  } catch (e) {
    mostrarErro(e);
  }
});

elemento("rodada").addEventListener("click", () => {
  if (batalha) desenharArena(batalha.proximaRodada());
  desenharLista();
});

elemento("fim").addEventListener("click", () => {
  if (batalha) desenharArena(batalha.lutarAteOFim());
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
