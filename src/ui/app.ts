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

function cartao(p: Personagem, escolher = false): string {
  const porcentagem = (p.vida / p.vidaMaxima) * 100;
  return `
    <div class="cartao ${p.estaVivo() ? "" : "morto"}" data-id="${p.id}">
      <img class="sprite" src="${spriteURL(aparenciaDe(p.id), p.classe)}" alt="">
      <div>
      <strong>#${p.id} ${p.nome}</strong> <span class="classe">${p.classe}</span>
      <div class="stats"><span>Vida ${p.vida}/${p.vidaMaxima}</span></div>
      <div class="barra" role="progressbar" aria-label="Vida" aria-valuemin="0" aria-valuemax="${p.vidaMaxima}" aria-valuenow="${p.vida}"><div style="width:${porcentagem}%"></div></div>
      <div class="stats"><span>Ataque ${p.ataque}</span><span>Energia ${p.energia}</span></div>
      <small>${p.descricaoHabilidade} (custo ${p.custoHabilidade})</small>
      </div>
      ${escolher ? botoesEscolha(p) : ""}
    </div>`;
}

// Nome curto de cada lado conforme o modo, usado nos botões dos cartões
const papeis: { [modo: string]: [string, string] } = {
  duelo: ["Lutador 1", "Lutador 2"],
  equipes: ["Equipe A", "Equipe B"],
  sobrevivencia: ["Herói", "Inimigo"],
};

function idsDoLado(lado: "a" | "b"): string[] {
  return valor(`lado-${lado}`).split(",").map(t => t.trim()).filter(Boolean);
}

function botoesEscolha(p: Personagem): string {
  const [papelA, papelB] = papeis[valor("modo")];
  const botao = (lado: "a" | "b", papel: string) => {
    const marcado = idsDoLado(lado).includes(String(p.id));
    return `<button type="button" class="escolha lado-${lado}" data-lado="${lado}" data-id="${p.id}" aria-pressed="${marcado}"
      title="${marcado ? `Tirar ${p.nome} de ${papel}` : `Colocar ${p.nome} como ${papel}`}">${marcado ? "✓ " : ""}${papel}</button>`;
  };
  return `<div class="escolher" role="group" aria-label="Escolher lado de ${p.nome}">
    <span>Lutar como</span>${botao("a", papelA)}${botao("b", papelB)}</div>`;
}

function desenharLista(): void {
  elemento("lista").innerHTML = jogo.personagens.map(p => cartao(p, true)).join("");
  const a = idsDoLado("a"), b = idsDoLado("b");
  elemento("lista").querySelectorAll<HTMLElement>(".cartao").forEach(c => {
    c.classList.toggle("em-a", a.includes(c.dataset.id as string));
    c.classList.toggle("em-b", b.includes(c.dataset.id as string));
  });
}

function desenharArena(mensagens: string[]): void {
  if (!batalha) return;
  elemento("participantes").innerHTML = participantes.map(p => cartao(p)).join("");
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
  elemento("rotulo-a").textContent = a.replace(/ \(ex\.:.*\)/, "");
  elemento("rotulo-b").textContent = b.replace(/ \(ex\.:.*\)/, "");
}

// Botões de papel dos cartões: alternam o personagem no lado; duelo e herói aceitam um só ID.
// Um personagem não fica nos dois lados ao mesmo tempo.
elemento("lista").addEventListener("click", evento => {
  const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>("button[data-lado]");
  if (!botao) return;
  const lado = botao.dataset.lado as "a" | "b";
  const outro = lado === "a" ? "b" : "a";
  const id = botao.dataset.id as string;
  const campo = elemento(`lado-${lado}`) as HTMLInputElement;
  const unico = valor("modo") === "duelo" || (valor("modo") === "sobrevivencia" && lado === "a");
  const ids = idsDoLado(lado);
  if (ids.includes(id)) {
    campo.value = ids.filter(i => i !== id).join(",");
  } else {
    campo.value = unico ? id : [...ids, id].join(",");
    (elemento(`lado-${outro}`) as HTMLInputElement).value = idsDoLado(outro).filter(i => i !== id).join(",");
  }
  desenharLista();
});
["lado-a", "lado-b"].forEach(id => elemento(id).addEventListener("input", desenharLista));

function aplicarTema(tema: string): void {
  document.documentElement.dataset.tema = tema;
  localStorage.setItem("tema", tema);
}
elemento("alternar-tema").addEventListener("click", () => {
  const atual = document.documentElement.dataset.tema
    ?? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "escuro" : "claro");
  aplicarTema(atual === "escuro" ? "claro" : "escuro");
});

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
    (elemento("form-cadastro") as HTMLFormElement).querySelectorAll<HTMLInputElement>("#id, #nome").forEach(i => i.value = "");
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
    elemento("arena").scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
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

elemento("modo").addEventListener("change", () => { atualizarAjuda(); desenharLista(); });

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
