import { Jogo } from "../modelo/Jogo.js";
import { Personagem } from "../modelo/Personagem.js";
import { Batalha } from "../modelo/batalhas/Batalha.js";
import { Duelo } from "../modelo/batalhas/Duelo.js";
import { BatalhaEquipes } from "../modelo/batalhas/BatalhaEquipes.js";
import { Sobrevivencia } from "../modelo/batalhas/Sobrevivencia.js";
import { Campal } from "../modelo/batalhas/Campal.js";
import { Torneio } from "../modelo/batalhas/Torneio.js";
import { ESTRATEGIAS, Decisao, TipoAcao } from "../modelo/Estrategias.js";
import { MAX_EQUIPAMENTOS, equipamentoPorNome } from "../modelo/Equipamento.js";
import {
  JogadorDuplicadoError, JogadorNaoEncontradoError, JogadorDerrotadoError, EnergiaInsuficienteError,
  BatalhaInvalidaError, EquipamentoInvalidoError, CadastroInvalidoError,
  SaldoInsuficienteError, HabilidadeBloqueadaError, UltimateIndisponivelError,
} from "../modelo/Erros.js";
import { ARENAS, arenaPorChave } from "../modelo/Arenas.js";
import { VANTAGENS } from "../modelo/Vantagens.js";
import { sinergiasDe } from "../modelo/Sinergias.js";
import { Carteira, itensDaLoja } from "../modelo/Loja.js";
import { CONQUISTAS, ResumoBatalha, novasConquistas } from "../modelo/Conquistas.js";
import { simularBalanceamento } from "../modelo/Simulador.js";
import { gerarAndares, moedasDoAndar, ANDARES_DA_TORRE } from "../modelo/Torre.js";
import { xpDaBatalha, mvp, MOEDAS_VITORIA, MOEDAS_PARTICIPACAO } from "../modelo/Recompensas.js";
import { OPCOES, CAMPOS, Aparencia, aparencias, aparenciaDe, spriteURL } from "./sprites.js";
import { observar, gravar, Evento } from "./eventos.js";
import { montarCena, tocarCena, pularCena, sincronizarCena, definirVelocidade, prepararReplay, anunciar } from "./cena.js";
import { tocarSom, alternarSom, alternarMusica, somAtivo, musicaAtiva, iniciarAudioNoPrimeiroClique } from "./som.js";
import { salvar, carregar, apagarSave, Progresso } from "./salvamento.js";
import { Retrato, fotografar, animarDiferencas, destacarVencedores, animarEntrada } from "./animacoes.js";

// ---------- Estado ----------

const jogo = new Jogo();
let progresso: Progresso = { carteira: new Carteira(), conquistas: new Set(), melhorAndar: 0 };
let batalha: Batalha | null = null;
let participantes: Personagem[] = [];
let tamanhoLadoA = 0;
let ladoAAtual: Personagem[] = [];
let ladoBAtual: Personagem[] = [];
let modoAtual = "duelo";
let originais = new Map<Personagem, Personagem>(); // cópia que luta -> personagem cadastrado
let gravacoes: Evento[][] = []; // tudo o que aconteceu, para o replay
let vidasIniciais = new Map<number, number>();
let recompensado = false;
let automatico = false;
let velocidade = 1;
let replayAtual = 0; // muda a cada replay: um replay antigo para quando vê que não é mais o atual

function guardar(): void {
  salvar(jogo, progresso);
}

// ---------- Utilidades ----------

function elemento(id: string): HTMLElement {
  return document.getElementById(id) as HTMLElement;
}

// Lê o valor de um input ou select
function valor(id: string): string {
  return (document.getElementById(id) as HTMLInputElement).value;
}

function esc(texto: string): string {
  return texto.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

function movimentoReduzido(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

// ---------- Notificações ----------

// Exibe uma notificação toast temporária no canto da tela
function mostrarToast(titulo: string, detalhe = "", tipo: "erro" | "sucesso" = "erro"): void {
  const toast = document.createElement("div");
  toast.className = `toast toast-${tipo}`;
  toast.setAttribute("role", tipo === "erro" ? "alert" : "status");
  const forte = document.createElement("strong");
  forte.className = "toast-titulo";
  forte.textContent = titulo;
  toast.appendChild(forte);
  if (detalhe) {
    const texto = document.createElement("span");
    texto.className = "toast-detalhe";
    texto.textContent = detalhe;
    toast.appendChild(texto);
  }
  toast.addEventListener("click", () => fecharToast(toast));
  elemento("toasts").appendChild(toast);
  setTimeout(() => fecharToast(toast), detalhe ? 6000 : 4000);
}

function fecharToast(toast: HTMLElement): void {
  if (toast.classList.contains("saindo")) return;
  toast.classList.add("saindo");
  setTimeout(() => toast.remove(), 250);
}

function semPrefixo(mensagem: string, prefixo: RegExp): string {
  const texto = mensagem.replace(prefixo, "");
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

// Converte erros do modelo em mensagens amigáveis: o que houve e como resolver
function traduzirErro(e: unknown): { titulo: string; detalhe: string } {
  if (e instanceof JogadorDuplicadoError) {
    return { titulo: "Esse ID já está em uso", detalhe: "Escolha outro número para o novo personagem." };
  }
  if (e instanceof JogadorNaoEncontradoError) {
    const id = e.message.match(/ID (\S+)/)?.[1];
    return id && id !== "NaN"
      ? { titulo: `Nenhum personagem com ID ${id}`, detalhe: "Confira os IDs na lista de personagens cadastrados." }
      : { titulo: "ID inválido", detalhe: "Use apenas números separados por vírgula, como 1, 2, 3." };
  }
  if (e instanceof BatalhaInvalidaError) {
    return { titulo: "Não dá para iniciar essa batalha", detalhe: semPrefixo(e.message, /^Batalha inválida:\s*/) };
  }
  if (e instanceof JogadorDerrotadoError) {
    return { titulo: "Personagem fora de combate", detalhe: e.message };
  }
  if (e instanceof EnergiaInsuficienteError) {
    return { titulo: "Energia insuficiente", detalhe: `${e.message} Ataque ou defenda para recuperar energia.` };
  }
  if (e instanceof EquipamentoInvalidoError) {
    return { titulo: "Não dá para equipar", detalhe: e.message };
  }
  if (e instanceof CadastroInvalidoError) {
    return { titulo: "Cadastro inválido", detalhe: e.message };
  }
  if (e instanceof SaldoInsuficienteError) {
    return { titulo: "Moedas insuficientes", detalhe: `${e.message} Lute mais para ganhar moedas.` };
  }
  if (e instanceof HabilidadeBloqueadaError) {
    return { titulo: "Silenciado", detalhe: `${e.message} Ataque ou defenda neste turno.` };
  }
  if (e instanceof UltimateIndisponivelError) {
    return { titulo: "Ultimate indisponível", detalhe: e.message };
  }
  console.error(e);
  return { titulo: "Algo deu errado", detalhe: "Tente novamente. Se persistir, recarregue a página." };
}

function mostrarErro(e: unknown): void {
  const { titulo, detalhe } = traduzirErro(e);
  mostrarToast(titulo, detalhe, "erro");
}

function limparErro(): void {
  elemento("toasts").querySelectorAll(".toast-erro").forEach(t => fecharToast(t as HTMLElement));
}

// ---------- Cartões e ficha ----------

function miniBarra(rotulo: string, atual: number, maximo: number, classe: string): string {
  const pct = (atual / maximo) * 100;
  return `<div class="mini" title="${rotulo} ${atual}/${maximo}">
    <span>${rotulo}</span>
    <div class="barra fina ${classe}" role="progressbar" aria-label="${rotulo}" aria-valuemin="0" aria-valuemax="${maximo}" aria-valuenow="${atual}"><div style="width:${pct}%"></div></div>
  </div>`;
}

function ficha(p: Personagem): string {
  const lista = (itens: string[]) => itens.length ? itens.join(", ") : "nenhum";
  const efeitos = p.efeitos.map(e => `${e.icone} ${e.nome}: ${e.descricao}`);
  return `<div class="ficha" role="tooltip">
    <b>${esc(p.nome)}</b> · ${p.classe}
    <dl>
      <dt>Vida</dt><dd>${p.vida}/${p.vidaMaxima}</dd>
      <dt>Ataque</dt><dd>${p.ataque}</dd>
      <dt>Defesa</dt><dd>${p.defesa}</dd>
      <dt>Energia</dt><dd>${p.energia}/100</dd>
      <dt>Velocidade</dt><dd>${p.velocidade}</dd>
      <dt>Nível</dt><dd>${p.nivel} (${p.xp}/${p.xpParaProximoNivel} XP)</dd>
    </dl>
    <p><b>Forte contra:</b> ${lista(VANTAGENS[p.classe] ?? [])}</p>
    <p><b>Fraco contra:</b> ${lista(Object.keys(VANTAGENS).filter(c => VANTAGENS[c].includes(p.classe)))}</p>
    <p><b>Ultimate:</b> ${p.descricaoUltimate}</p>
    <p><b>Equipamentos:</b> ${lista(p.equipamentos.map(e => `${e.nome} (${e.descricao()})`))}</p>
    <p><b>Efeitos:</b> ${lista(efeitos)}</p>
  </div>`;
}

function cartao(p: Personagem, naLista = false): string {
  const porcentagem = (p.vida / p.vidaMaxima) * 100;
  const efeitos = [
    ...(p.defendendo ? [`<span class="chip" title="Recebe metade do dano até o próximo turno">🛡 Defendendo</span>`] : []),
    ...p.efeitos.map(e => `<span class="chip" title="${esc(e.descricao)}">${e.icone} ${e.nome} (${e.turnos})</span>`),
  ];
  const equipamentos = p.equipamentos.map(e => naLista
    ? `<span class="chip equip">${esc(e.nome)}<button type="button" data-desequipar="${esc(e.nome)}" data-id="${p.id}" aria-label="Remover ${esc(e.nome)}">×</button></span>`
    : `<span class="chip equip">${esc(e.nome)}</span>`);
  return `
    <div class="cartao ${p.estaVivo() ? "" : "morto"}" data-id="${p.id}" tabindex="0">
      <img class="sprite" src="${spriteURL(aparenciaDe(p.id), p.classe)}" alt="">
      <div>
      <strong>${p.id > 0 ? `#${p.id} ` : ""}${esc(p.nome)}</strong> <span class="classe">${p.classe}</span> <span class="nivel" title="Nível">Nv ${p.nivel}</span>
      <div class="stats"><span>Vida ${p.vida}/${p.vidaMaxima}</span></div>
      <div class="barra" role="progressbar" aria-label="Vida" aria-valuemin="0" aria-valuemax="${p.vidaMaxima}" aria-valuenow="${p.vida}"><div style="width:${porcentagem}%"></div></div>
      <div class="stats"><span>Ataque ${p.ataque}</span>${p.defesa ? `<span>Defesa ${p.defesa}</span>` : ""}</div>
      ${miniBarra("Energia", p.energia, 100, "energia")}
      ${naLista ? miniBarra("XP", p.xp, p.xpParaProximoNivel, "xp") : miniBarra("Ultimate", p.carga, 100, "carga")}
      ${efeitos.length || equipamentos.length ? `<div class="chips">${[...efeitos, ...equipamentos].join("")}</div>` : ""}
      <small>${p.descricaoHabilidade} (custo ${p.custoHabilidade})</small>
      </div>
      ${ficha(p)}
      ${naLista ? botoesEscolha(p) + gerenciar(p) : ""}
    </div>`;
}

function gerenciar(p: Personagem): string {
  const livres = progresso.carteira.disponiveis().filter(e => !p.equipamentos.some(x => x.nome === e.nome));
  const cheio = p.equipamentos.length >= MAX_EQUIPAMENTOS;
  return `<div class="gerenciar">
    <select class="equipar" data-id="${p.id}" aria-label="Equipar ${esc(p.nome)}" ${cheio ? "disabled" : ""}>
      <option value="">${cheio ? `Máx. ${MAX_EQUIPAMENTOS} equipamentos` : "Equipar…"}</option>
      ${livres.map(e => `<option value="${esc(e.nome)}">${esc(e.nome)}${e.raridade !== "comum" ? ` [${e.raridade}]` : ""} (${e.descricao()})</option>`).join("")}
    </select>
    <button type="button" class="remover" data-remover="${p.id}" title="Remover ${esc(p.nome)} do cadastro">Remover</button>
  </div>`;
}

// Nome curto de cada lado conforme o modo, usado nos botões dos cartões
const papeis: { [modo: string]: [string, string] } = {
  duelo: ["Lutador 1", "Lutador 2"],
  equipes: ["Equipe A", "Equipe B"],
  sobrevivencia: ["Herói", "Inimigo"],
  campal: ["Lutador", ""],
  torneio: ["Na chave", ""],
  torre: ["Herói", ""],
};

// Modos em que só o lado A é escolhido
function umLado(modo: string): boolean {
  return papeis[modo][1] === "";
}

function idsDoLado(lado: "a" | "b"): string[] {
  return valor(`lado-${lado}`).split(",").map(t => t.trim()).filter(Boolean);
}

function botoesEscolha(p: Personagem): string {
  const [papelA, papelB] = papeis[valor("modo")];
  const botao = (lado: "a" | "b", papel: string) => {
    const ativo = idsDoLado(lado).includes(String(p.id));
    return `<button type="button" class="escolha lado-${lado}" data-lado="${lado}" data-id="${p.id}" aria-pressed="${ativo}"
      title="${ativo ? `Tirar ${esc(p.nome)} de ${papel}` : `Colocar ${esc(p.nome)} como ${papel}`}">${ativo ? "✓ " : ""}${papel}</button>`;
  };
  return `<div class="escolher" role="group" aria-label="Escolher lado de ${esc(p.nome)}">
    <span>Lutar como</span>${botao("a", papelA)}${papelB ? botao("b", papelB) : ""}</div>`;
}

function desenharLista(): void {
  elemento("lista").innerHTML = jogo.personagens.map(p => cartao(p, true)).join("");
  const a = idsDoLado("a"), b = idsDoLado("b");
  elemento("lista").querySelectorAll<HTMLElement>(".cartao").forEach(c => {
    c.classList.toggle("em-a", a.includes(c.dataset.id as string));
    c.classList.toggle("em-b", b.includes(c.dataset.id as string));
  });
  desenharEscalacao("a", a);
  desenharEscalacao("b", b);
  desenharSinergias(a, b);
}

// Sinergias que a escalação atual ativaria (só no modo equipes)
function desenharSinergias(a: string[], b: string[]): void {
  const alvo = elemento("sinergias");
  if (valor("modo") !== "equipes") { alvo.innerHTML = ""; return; }
  const classes = (ids: string[]) => ids.map(id => jogo.personagens.find(p => String(p.id) === id)?.classe).filter(Boolean) as string[];
  const linha = (rotulo: string, ids: string[]) => {
    const lista = sinergiasDe(classes(ids));
    return lista.length ? `<p><b>${rotulo}:</b> ${lista.map(s => `<span class="chip sinergia" title="${esc(s.descricao)}">✦ ${esc(s.nome)}: ${esc(s.descricao)}</span>`).join(" ")}</p>` : "";
  };
  const html = linha("Sinergias da equipe A", a) + linha("Sinergias da equipe B", b);
  alvo.innerHTML = html || `<p class="ajuda">Dica: algumas duplas de classes na mesma equipe ativam sinergias (veja a lista em Vantagens entre classes).</p>`;
}

// Mostra no placar os sprites de quem já foi escolhido para cada lado
function desenharEscalacao(lado: "a" | "b", ids: string[]): void {
  const alvo = elemento(`escalacao-${lado}`);
  const escolhidos = ids.map(id => jogo.personagens.find(p => String(p.id) === id));
  alvo.innerHTML = escolhidos.length
    ? escolhidos.map((p, i) => p
        ? `<span class="escalado"><img class="sprite" src="${spriteURL(aparenciaDe(p.id), p.classe)}" alt=""><span>${esc(p.nome)}</span></span>`
        : `<span class="escalado invalido"><span>ID ${esc(ids[i])}?</span></span>`).join("")
    : `<span class="vazio">Ninguém escolhido</span>`;
}

// ---------- Arena ----------

function desenharArena(mensagens: string[]): void {
  if (!batalha) return;
  elemento("participantes").innerHTML = participantes.map(p => cartao(p)).join("");
  desenharHud();
  desenharChave();
  const log = elemento("log");
  for (const msg of mensagens) {
    const item = document.createElement("li");
    item.textContent = msg.startsWith("---") ? msg.replace(/^-+\s*|\s*-+$/g, "") : msg;
    if (msg.startsWith("---")) item.className = "separador";
    if (msg.includes("sem energia") || msg.includes("silenciado e perdeu")) item.className = "erro"; // a IA errou
    log.appendChild(item);
  }
  log.scrollTop = log.scrollHeight;
  if (batalha.terminou()) {
    const nomes = batalha.vencedores().map(p => p.nome).join(", ");
    elemento("resultado").textContent = batalha.empatou() ? "Empate!" : `Vitória de ${nomes}!`;
    destacarVencedores(elemento("participantes"), batalha.vencedores());
  }
}

// Ícones dos efeitos ativos sob a barra de vida, com os turnos restantes
function statusHud(p: Personagem): string {
  const itens = [
    ...(p.defendendo ? [{ icone: "🛡", texto: "Defendendo: recebe metade do dano", turnos: "" }] : []),
    ...p.efeitos.map(e => ({ icone: e.icone, texto: `${e.nome}: ${e.descricao}`, turnos: String(e.turnos) })),
  ];
  if (!itens.length || !p.estaVivo()) return "";
  return `<ul class="hud-status" aria-label="Efeitos de ${esc(p.nome)}">${itens.map(i =>
    `<li title="${esc(i.texto)}"><span aria-hidden="true">${i.icone}</span><span class="visualmente-oculto">${esc(i.texto)}</span>${i.turnos ? `<b>${i.turnos}</b>` : ""}</li>`
  ).join("")}</ul>`;
}

// Barras de vida no topo do palco, no estilo jogo de luta: lado A à esquerda, lado B espelhado
function desenharHud(): void {
  const vez = batalha?.vezDoJogador() ?? null;
  const linha = (p: Personagem) => {
    const pct = Math.max(0, (p.vida / p.vidaMaxima) * 100);
    const critico = p.estaVivo() && pct <= 30 ? " critico" : "";
    const pronta = p.ultimatePronta ? " pronta" : "";
    return `<div class="hud-lutador${p.estaVivo() ? "" : " fora"}${critico}${p === vez ? " da-vez" : ""}">
      <div class="hud-nome"><span>${esc(p.nome)} <small>Nv ${p.nivel}</small></span><span class="hud-numero">${p.vida}/${p.vidaMaxima}</span></div>
      <div class="hud-vida" role="progressbar" aria-label="Vida de ${esc(p.nome)}" aria-valuemin="0" aria-valuemax="${p.vidaMaxima}" aria-valuenow="${p.vida}"><div style="width:${pct}%"></div></div>
      <div class="hud-energia" title="Energia ${p.energia}/100"><div style="width:${p.energia}%"></div></div>
      <div class="hud-carga${pronta}" title="${p.ultimateUsada ? "Ultimate já usada" : `Ultimate ${p.carga}/100`}"><div style="width:${p.ultimateUsada ? 0 : p.carga}%"></div></div>
      ${statusHud(p)}
    </div>`;
  };
  const lado = (lista: Personagem[], classe: string) => `<div class="hud-lado ${classe}">${lista.map(linha).join("")}</div>`;
  elemento("hud").innerHTML =
    lado(participantes.slice(0, tamanhoLadoA), "hud-a") +
    `<div class="hud-centro" aria-hidden="true">VS</div>` +
    lado(participantes.slice(tamanhoLadoA), "hud-b");
}

// Chave do torneio: uma coluna por fase
function desenharChave(): void {
  const alvo = elemento("chave");
  if (!(batalha instanceof Torneio)) { alvo.hidden = true; return; }
  alvo.hidden = false;
  const t = batalha;
  const total = t.chave[0].length;
  const atual = t.partidaAtual();
  const fases: string[] = [];
  const nomesFase = (vagas: number) => vagas === 1 ? "Campeão" : vagas === 2 ? "Final" : vagas === 4 ? "Semifinal" : "Quartas";
  for (let vagas = total, f = 0; vagas >= 1; vagas /= 2, f++) {
    const fase = t.chave[f] ?? [];
    const itens: string[] = [];
    for (let i = 0; i < vagas; i++) {
      const p = fase[i];
      const ativo = p && atual?.includes(p) ? " ativo" : "";
      const caiu = p && !p.estaVivo() ? " eliminado" : "";
      itens.push(`<li class="vaga${ativo}${caiu}">${p ? esc(p.nome) : "?"}</li>`);
    }
    fases.push(`<div class="fase"><h4>${nomesFase(vagas)}</h4><ol>${itens.join("")}</ol></div>`);
  }
  alvo.innerHTML = fases.join("");
}

function atualizarControles(): void {
  const parado = !batalha || batalha.terminou();
  const esperando = !!batalha?.vezDoJogador();
  (elemento("rodada") as HTMLButtonElement).disabled = parado || esperando;
  (elemento("fim") as HTMLButtonElement).disabled = parado || esperando;
  (elemento("auto") as HTMLButtonElement).disabled = parado;
  (elemento("replay") as HTMLButtonElement).disabled = !batalha || gravacoes.length === 0;
  atualizarComando();
}

// ---------- Comando do jogador ----------

function atualizarComando(): void {
  const painel = elemento("comando");
  const p = batalha?.vezDoJogador() ?? null;
  if (!batalha || !p) { painel.hidden = true; return; }
  painel.hidden = false;
  elemento("comando-nome").textContent = `${p.nome} (${p.classe})`;
  const inimigos = batalha.inimigosVivosDe(p);
  const aliados = batalha.aliadosDe(p);
  const select = elemento("comando-alvo") as HTMLSelectElement;
  const anterior = select.value;
  const opcao = (q: Personagem, grupo: string) => `<option value="${grupo}:${q.id}">${esc(q.nome)} (${q.classe}, ${q.vida}/${q.vidaMaxima})</option>`;
  select.innerHTML = `<optgroup label="Inimigos">${inimigos.map(q => opcao(q, "i")).join("")}</optgroup>` +
    (p.habilidadeEmAliado ? `<optgroup label="Aliados (para a habilidade)">${aliados.map(q => opcao(q, "a")).join("")}</optgroup>` : "");
  if ([...select.options].some(o => o.value === anterior)) select.value = anterior;
  const hab = elemento("cmd-habilidade") as HTMLButtonElement;
  hab.disabled = !p.podeUsarHabilidade();
  hab.title = p.silenciado ? "Silenciado" : `Custa ${p.custoHabilidade} de energia (tem ${p.energia}). ${p.descricaoHabilidade}`;
  const ult = elemento("cmd-ultimate") as HTMLButtonElement;
  ult.disabled = !p.ultimatePronta;
  ult.textContent = p.ultimateUsada ? "⚡ Ultimate usada" : p.ultimatePronta ? "⚡ Ultimate!" : `⚡ Ultimate ${p.carga}%`;
  elemento("comando-dica").textContent = p.habilidadeEmAliado
    ? "Atacar e Ultimate miram um inimigo; a habilidade age em um aliado."
    : "Escolha o alvo e a ação.";
}

function decisaoDoJogador(tipo: TipoAcao): Decisao | null {
  const p = batalha?.vezDoJogador();
  if (!batalha || !p) return null;
  const [grupo, id] = (valor("comando-alvo") || "").split(":");
  const escolhido = participantes.find(q => String(q.id) === id);
  const inimigos = batalha.inimigosVivosDe(p);
  if (tipo === "defender") return { tipo, alvo: p };
  if (tipo === "habilidade" && p.habilidadeEmAliado) {
    const alvo = grupo === "a" && escolhido ? escolhido : (p.alvoDeApoio(batalha.aliadosDe(p)) ?? p);
    return { tipo, alvo };
  }
  const alvo = grupo === "i" && escolhido ? escolhido : inimigos[0];
  return alvo ? { tipo, alvo } : null;
}

elemento("comando").addEventListener("click", evento => {
  const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>("button[data-comando]");
  const b = batalha;
  if (!botao || !b) return;
  const decisao = decisaoDoJogador(botao.dataset.comando as TipoAcao);
  if (!decisao) return;
  tocarSom("clique");
  jogarEAnimar(() => b.proximaRodada(decisao), true);
});

// ---------- Fluxo da batalha ----------

function criarBatalha(modo: string, ladoA: Personagem[], ladoB: Personagem[]): Batalha {
  if (modo === "duelo") return new Duelo(ladoA[0], ladoB[0]);
  if (modo === "equipes") return new BatalhaEquipes(ladoA, ladoB);
  if (modo === "campal") return new Campal(ladoA);
  if (modo === "torneio") return new Torneio(ladoA);
  if (modo === "torre") {
    if (ladoA.length !== 1) throw new BatalhaInvalidaError("escolha exatamente um herói para subir a torre.");
    return new Sobrevivencia(ladoA[0], ladoB);
  }
  return new Sobrevivencia(ladoA[0], ladoB);
}

function iniciarBatalha(): void {
  limparErro();
  try {
    // Lutam cópias: o cadastro não é afetado. O mesmo personagem vira a mesma cópia,
    // para as regras de batalha ainda detectarem personagem repetido.
    const modo = valor("modo");
    const copias = new Map<Personagem, Personagem>();
    const copia = (p: Personagem) => copias.get(p) ?? copias.set(p, p.clonar()).get(p)!;
    const ladoA = jogo.buscarVarios(valor("lado-a")).map(copia);
    const ladoB = modo === "torre" ? gerarAndares() : umLado(modo) ? [] : jogo.buscarVarios(valor("lado-b")).map(copia);
    const nova = criarBatalha(modo, ladoA, ladoB);
    nova.estrategia = ESTRATEGIAS[valor("ia")]();
    const arena = arenaPorChave(valor("arena-escolha"));
    nova.arena = arena;

    // Quem o jogador controla: o lado A todo; na campal e no torneio, só o primeiro escolhido
    const controlar = (elemento("controlar") as HTMLInputElement).checked;
    if (controlar) {
      (modo === "campal" || modo === "torneio" ? ladoA.slice(0, 1) : ladoA).forEach(p => nova.controlar(p));
    }

    finalizarCena();
    replayAtual++;
    pararAuto();
    batalha = nova;
    modoAtual = modo;
    originais = new Map([...copias].map(([original, c]) => [c, original]));
    ladoAAtual = ladoA;
    ladoBAtual = ladoB;
    // Na campal e no torneio todos ficam no mesmo "lado A": divide a tela ao meio
    const metade = umLado(modo) && modo !== "torre" ? Math.ceil(ladoA.length / 2) : ladoA.length;
    const cenaA = umLado(modo) && modo !== "torre" ? ladoA.slice(0, metade) : ladoA;
    const cenaB = umLado(modo) && modo !== "torre" ? ladoA.slice(metade) : ladoB;
    participantes = [...cenaA, ...cenaB];
    tamanhoLadoA = cenaA.length;
    participantes.forEach(observar);
    gravacoes = [];
    vidasIniciais = new Map(participantes.map(p => [p.id, p.vida]));
    recompensado = false;
    montarCena(elemento("palco"), cenaA, cenaB, arena.chave);
    elemento("arena").hidden = false;
    elemento("estatisticas").hidden = true;
    elemento("titulo-arena").textContent = `Arena: ${nova.nome} · ${arena.nome} · IA ${nova.estrategia.nome.toLowerCase()}${controlar ? " · você no comando" : ""}`;
    elemento("info-arena").textContent = `${arena.nome}: ${arena.descricao}` +
      (nova instanceof BatalhaEquipes && (nova.sinergias[0].length || nova.sinergias[1].length)
        ? ` Sinergias ativas: ${[...nova.sinergias[0], ...nova.sinergias[1]].map(s => s.nome).join(", ")}.` : "");
    elemento("resultado").textContent = "";
    elemento("log").innerHTML = "";
    desenharArena([]);
    animarEntrada(elemento("participantes"));
    atualizarControles();
    desenharLista();
    elemento("arena").scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
  } catch (e) {
    mostrarErro(e);
  }
}

function mostrarResultado(mensagens: string[], antes: Retrato): void {
  if (!batalha) return;
  desenharArena(mensagens);
  animarDiferencas(elemento("participantes"), antes, participantes);
  sincronizarCena(participantes, batalha.vencedores());
  if (batalha.terminou()) encerrarBatalha();
  atualizarControles();
  continuarAuto();
}

// Resultado que espera a cena terminar; é mostrado na hora se a cena for pulada
let concluirPendente: (() => void) | null = null;

function finalizarCena(): void {
  pularCena();
  const concluir = concluirPendente;
  concluirPendente = null;
  concluir?.();
}

// A lógica termina antes de qualquer animação começar
function jogarEAnimar(acao: () => string[], comCena: boolean): void {
  if (!batalha) return;
  replayAtual++;
  finalizarCena();
  const antes = fotografar(participantes);
  let gravado: { resultado: string[]; eventos: Evento[] };
  try {
    gravado = gravar(acao);
  } catch (e) {
    mostrarErro(e); // a regra recusou a ação; nada mudou
    return;
  }
  const { resultado, eventos } = gravado;
  if (eventos.length) gravacoes.push(eventos);
  const concluir = () => mostrarResultado(resultado, antes);
  if (!comCena || movimentoReduzido() || eventos.length === 0) {
    concluir();
    return;
  }
  concluirPendente = concluir;
  tocarCena(eventos, () => {
    if (concluirPendente !== concluir) return;
    concluirPendente = null;
    concluir();
  });
}

// ---------- Automático, velocidade e replay ----------

let timerAuto: number | null = null;

function pararAuto(): void {
  automatico = false;
  if (timerAuto !== null) { clearTimeout(timerAuto); timerAuto = null; }
  const botao = elemento("auto");
  botao.setAttribute("aria-pressed", "false");
  botao.textContent = "▶ Auto";
}

function continuarAuto(): void {
  if (!automatico) return;
  const b = batalha;
  if (!b || b.terminou()) { pararAuto(); return; }
  if (b.vezDoJogador()) return; // espera o comando; volta a andar depois
  timerAuto = window.setTimeout(() => {
    timerAuto = null;
    if (automatico && batalha === b && !b.terminou() && !b.vezDoJogador()) jogarEAnimar(() => b.proximaRodada(), true);
  }, 350 / velocidade);
}

elemento("auto").addEventListener("click", () => {
  if (automatico) { pararAuto(); return; }
  automatico = true;
  const botao = elemento("auto");
  botao.setAttribute("aria-pressed", "true");
  botao.textContent = "⏸ Pausar";
  continuarAuto();
});

elemento("arena").querySelector(".velocidades")!.addEventListener("click", evento => {
  const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>("button[data-velocidade]");
  if (!botao) return;
  velocidade = Number(botao.dataset.velocidade);
  definirVelocidade(velocidade);
  botao.parentElement!.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === botao)));
});

async function tocarReplay(): Promise<void> {
  if (!batalha || gravacoes.length === 0) return;
  finalizarCena();
  pararAuto();
  const meu = ++replayAtual;
  const b = batalha;
  (elemento("replay") as HTMLButtonElement).disabled = true;
  prepararReplay(vidasIniciais);
  anunciar("Replay");
  for (const eventos of gravacoes) {
    if (replayAtual !== meu) return;
    await new Promise<void>(resolve => tocarCena(eventos, resolve));
  }
  if (replayAtual !== meu || batalha !== b) return;
  sincronizarCena(participantes, b.vencedores());
  atualizarControles();
}

elemento("replay").addEventListener("click", () => { tocarReplay(); });

// ---------- Fim da batalha: recompensas, estatísticas e conquistas ----------

function encerrarBatalha(): void {
  if (!batalha || recompensado) return;
  recompensado = true;
  pararAuto();
  const b = batalha;
  const vencedores = b.vencedores();
  const venceuA = vencedores.length > 0 && vencedores.every(p => ladoAAtual.includes(p));
  const linhas: string[] = [];

  // XP para cada personagem cadastrado que lutou
  for (const p of participantes) {
    const original = originais.get(p);
    if (!original) continue;
    const xp = xpDaBatalha(p, vencedores.includes(p));
    const niveis = original.ganharXp(xp);
    linhas.push(`${esc(original.nome)}: +${xp} XP${niveis ? ` <b class="subiu">subiu para o nível ${original.nivel}!</b>` : ""}`);
    if (niveis) mostrarToast(`${original.nome} subiu de nível!`, `Agora está no nível ${original.nivel}: mais vida e ataque.`, "sucesso");
  }

  // Moedas
  let moedas = venceuA ? MOEDAS_VITORIA : MOEDAS_PARTICIPACAO;
  let andares = 0;
  if (modoAtual === "torre" && b instanceof Sobrevivencia) {
    andares = b.derrotados;
    moedas = 0;
    for (let a = 1; a <= andares; a++) moedas += moedasDoAndar(a);
    progresso.melhorAndar = Math.max(progresso.melhorAndar, andares);
    linhas.unshift(`Torre: venceu ${andares} de ${ANDARES_DA_TORRE} andares (recorde: ${progresso.melhorAndar}).`);
  }
  const campeao = b instanceof Torneio ? b.campeao : null;
  if (campeao) { moedas += 20; linhas.unshift(`🏆 ${esc(campeao.nome)} venceu o torneio!`); }
  progresso.carteira.ganhar(moedas);
  linhas.unshift(`🪙 +${moedas} moedas`);
  elemento("recompensas").innerHTML = `<ul>${linhas.map(l => `<li>${l}</li>`).join("")}</ul>`;

  tocarSom(b.empatou() ? "derrota" : venceuA ? "vitoria" : "derrota");
  desenharEstatisticas();
  checarConquistas({
    modo: modoAtual, ladoA: ladoAAtual, ladoB: ladoBAtual, vencedores,
    controlada: ladoAAtual.some(p => b.controlado(p)), andaresVencidos: andares, campeao,
  });
  guardar();
  desenharLista();
  desenharLoja();
  atualizarMoedas();
}

function checarConquistas(parcial: Partial<ResumoBatalha>): void {
  const resumo: ResumoBatalha = {
    modo: "", ladoA: [], ladoB: [], vencedores: [], controlada: false, andaresVencidos: 0, campeao: null,
    maiorNivel: Math.max(0, ...jogo.personagens.map(p => p.nivel)),
    itensEpicos: progresso.carteira.itens.filter(n => equipamentoPorNome(n)?.raridade === "épico").length,
    ...parcial,
  };
  const novas = novasConquistas(resumo, progresso.conquistas);
  for (const c of novas) {
    progresso.conquistas.add(c.id);
    mostrarToast(`${c.icone} Conquista: ${c.nome}`, c.descricao, "sucesso");
  }
  if (novas.length) {
    guardar();
    desenharConquistas();
  }
}

function desenharEstatisticas(): void {
  if (!batalha) return;
  const b = batalha;
  elemento("estatisticas").hidden = false;
  const melhor = mvp(participantes);
  elemento("mvp").innerHTML = melhor ? `⭐ MVP: <b>${esc(melhor.nome)}</b> (${melhor.classe})` : "";
  const cab = ["Lutador", "Dano causado", "Dano recebido", "Cura feita", "Críticos", "Esquivas", "Maior golpe"];
  const linhas = participantes.map(p => {
    const s = p.estatisticas;
    return `<tr${p === melhor ? ` class="destaque"` : ""}><th scope="row">${esc(p.nome)}</th><td>${s.danoCausado}</td><td>${s.danoRecebido}</td><td>${s.curaFeita}</td><td>${s.criticos}</td><td>${s.esquivas}</td><td>${s.maiorGolpe}</td></tr>`;
  });
  elemento("tabela-estat").innerHTML = `<thead><tr>${cab.map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${linhas.join("")}</tbody>`;
  elemento("grafico-vida").innerHTML = graficoVida(b);
}

// Paleta categórica com bom contraste nos dois temas
const CORES = ["#4f8fe0", "#e0604f", "#4fc069", "#f0b847", "#a05ae0", "#3fc1c9", "#e07ab8", "#9a8f7a"];

function graficoVida(b: Batalha): string {
  // Na torre o gráfico mostra só o herói (os inimigos entram um de cada vez)
  const lista = modoAtual === "torre" ? participantes.slice(0, 1) : participantes.slice(0, CORES.length);
  const series = lista.map(p => ({ p, pontos: b.historicoVida(p).map(v => (v / p.vidaMaxima) * 100) }));
  const n = Math.max(2, ...series.map(s => s.pontos.length));
  const L = 520, A = 200, m = { e: 36, d: 12, t: 10, b: 26 };
  const x = (i: number) => m.e + (i / (n - 1)) * (L - m.e - m.d);
  const y = (v: number) => m.t + (1 - v / 100) * (A - m.t - m.b);
  const grade = [0, 50, 100].map(v => `<line x1="${m.e}" x2="${L - m.d}" y1="${y(v)}" y2="${y(v)}" class="grade"/><text x="${m.e - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("");
  const eixoX = `<text x="${m.e}" y="${A - 6}">início</text><text x="${L - m.d}" y="${A - 6}" text-anchor="end">rodada ${n - 1}</text>`;
  const linhas = series.map((s, i) => `<polyline fill="none" stroke="${CORES[i]}" stroke-width="2" points="${s.pontos.map((v, j) => `${x(j).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}"><title>${esc(s.p.nome)}</title></polyline>`).join("");
  const legenda = series.map((s, i) => `<li><span style="background:${CORES[i]}"></span>${esc(s.p.nome)}</li>`).join("");
  return `<svg viewBox="0 0 ${L} ${A}" role="img" aria-label="Gráfico da vida de cada lutador por rodada">${grade}${eixoX}${linhas}</svg><ul class="legenda">${legenda}</ul>`;
}

// ---------- Loja, conquistas, simulador e vantagens ----------

function atualizarMoedas(): void {
  elemento("moedas").textContent = `🪙 ${progresso.carteira.moedas}`;
}

function desenharLoja(): void {
  elemento("loja").innerHTML = itensDaLoja().map(item => {
    const tem = progresso.carteira.possui(item);
    return `<div class="item raridade-${item.raridade === "épico" ? "epico" : item.raridade}">
      <div><strong>${esc(item.nome)}</strong> <span class="chip">${item.raridade}</span></div>
      <small>${item.descricao()}</small>
      <button type="button" data-comprar="${esc(item.nome)}" ${tem ? "disabled" : ""} class="${tem ? "secundario" : "primario"}">${tem ? "Comprado" : `Comprar · 🪙 ${item.preco}`}</button>
    </div>`;
  }).join("");
}

elemento("loja").addEventListener("click", evento => {
  const botao = (evento.target as HTMLElement).closest<HTMLButtonElement>("button[data-comprar]");
  if (!botao) return;
  const item = equipamentoPorNome(botao.dataset.comprar as string);
  if (!item) return;
  try {
    progresso.carteira.comprar(item);
    tocarSom("cura");
    mostrarToast(`Você comprou ${item.nome}`, "Equipe pelo cartão de um personagem.", "sucesso");
    guardar();
    checarConquistas({});
  } catch (e) {
    mostrarErro(e);
  }
  desenharLoja();
  desenharLista();
  atualizarMoedas();
});

function desenharConquistas(): void {
  elemento("contagem-conquistas").textContent = `(${progresso.conquistas.size}/${CONQUISTAS.length})`;
  elemento("conquistas").innerHTML = CONQUISTAS.map(c => {
    const obtida = progresso.conquistas.has(c.id);
    return `<li class="${obtida ? "obtida" : "bloqueada"}"><span class="icone" aria-hidden="true">${obtida ? c.icone : "🔒"}</span>
      <div><b>${esc(c.nome)}</b><small>${esc(c.descricao)}</small></div><span class="visualmente-oculto">${obtida ? "obtida" : "bloqueada"}</span></li>`;
  }).join("");
}

elemento("simular").addEventListener("click", () => {
  const botao = elemento("simular") as HTMLButtonElement;
  botao.disabled = true;
  botao.textContent = "Simulando…";
  // deixa o navegador desenhar o "Simulando…" antes de travar com as contas
  setTimeout(() => {
    const inicio = performance.now();
    const { ranking } = simularBalanceamento(100);
    const ms = Math.round(performance.now() - inicio);
    const total = ranking.reduce((s, r) => s + r.lutas, 0) / 2;
    elemento("simulacao").innerHTML = `<p class="ajuda">${total} duelos em ${ms} ms. 50% é o equilíbrio.</p>
      <ol class="ranking">${ranking.map(r => {
        const pct = Math.round(r.taxa * 100);
        const aviso = pct >= 62 ? " forte" : pct <= 38 ? " fraca" : "";
        return `<li class="${aviso.trim()}"><span class="nome">${r.classe}</span>
          <span class="barra-sim" role="img" aria-label="${pct}% de vitórias"><span style="width:${pct}%"></span><i></i></span>
          <b>${pct}%</b>${aviso ? `<small>${aviso === " forte" ? "forte demais?" : "fraca demais?"}</small>` : ""}</li>`;
      }).join("")}</ol>`;
    botao.disabled = false;
    botao.textContent = "Simular de novo";
  }, 30);
});

function desenharVantagens(): void {
  elemento("vantagens").innerHTML = Object.entries(VANTAGENS)
    .map(([classe, alvos]) => `<li><b>${classe}</b> é forte contra ${alvos.join(" e ")}</li>`).join("") +
    `<li class="separador-lista">Sinergias (modo equipes):</li>` +
    sinergiasDe(Jogo.TIPOS).map(s => `<li>✦ <b>${s.nome}</b> (${s.classes.join(" + ")}): ${s.descricao}</li>`).join("");
}

// ---------- Eventos da interface ----------

const ajudas: { [modo: string]: string[] } = {
  duelo: ["Dois personagens lutam entre si.", "ID do lutador 1", "ID do lutador 2"],
  equipes: ["Duas equipes se enfrentam.", "IDs da equipe A (ex.: 1,2)", "IDs da equipe B (ex.: 3,4)"],
  sobrevivencia: ["Um herói enfrenta inimigos, um de cada vez, e recupera 20 de vida a cada vitória.", "ID do herói", "IDs dos inimigos (ex.: 2,3,4)"],
  campal: ["Todos contra todos: o último de pé vence. Escolha 3 ou mais lutadores.", "IDs dos lutadores (ex.: 1,2,3,4)", ""],
  torneio: ["Chave eliminatória: duelos um a um; quem vence volta com a vida cheia. Escolha 4 ou 8 lutadores.", "IDs da chave (ex.: 1,2,3,4)", ""],
  torre: [`Um herói sobe ${ANDARES_DA_TORRE} andares; a cada 5 há um chefe. Cada andar vencido rende moedas.`, "ID do herói", ""],
};

function atualizarAjuda(): void {
  const modo = valor("modo");
  const [texto, a, b] = ajudas[modo];
  elemento("ajuda-modo").textContent = texto;
  (elemento("lado-a") as HTMLInputElement).placeholder = a;
  (elemento("lado-b") as HTMLInputElement).placeholder = b;
  elemento("rotulo-a").textContent = a.replace(/ \(ex\.:.*\)/, "");
  elemento("rotulo-b").textContent = b.replace(/ \(ex\.:.*\)/, "");
  elemento("campo-b").hidden = umLado(modo);
  elemento("placar-versus").hidden = umLado(modo);
  if (umLado(modo)) (elemento("lado-b") as HTMLInputElement).value = "";
}

// Botões dos cartões: lado, equipamentos e remoção
elemento("lista").addEventListener("click", evento => {
  const alvo = evento.target as HTMLElement;
  const desequipar = alvo.closest<HTMLButtonElement>("button[data-desequipar]");
  if (desequipar) {
    jogo.buscar(Number(desequipar.dataset.id)).desequipar(desequipar.dataset.desequipar as string);
    guardar();
    desenharLista();
    return;
  }
  const remover = alvo.closest<HTMLButtonElement>("button[data-remover]");
  if (remover) {
    const id = Number(remover.dataset.remover);
    if (remover.dataset.confirmar !== "1") {
      remover.dataset.confirmar = "1";
      remover.textContent = "Confirmar?";
      setTimeout(() => { remover.dataset.confirmar = ""; remover.textContent = "Remover"; }, 3000);
      return;
    }
    const nome = jogo.buscar(id).nome;
    jogo.remover(id);
    aparencias.delete(id);
    guardar();
    for (const lado of ["a", "b"] as const) {
      (elemento(`lado-${lado}`) as HTMLInputElement).value = idsDoLado(lado).filter(i => i !== String(id)).join(",");
    }
    desenharLista();
    mostrarToast(`${nome} foi removido`, "", "sucesso");
    return;
  }
  // Duelo e herói aceitam um só ID; um personagem não fica nos dois lados
  const botao = alvo.closest<HTMLButtonElement>("button[data-lado]");
  if (!botao) return;
  const lado = botao.dataset.lado as "a" | "b";
  const outro = lado === "a" ? "b" : "a";
  const id = botao.dataset.id as string;
  const campo = elemento(`lado-${lado}`) as HTMLInputElement;
  const modo = valor("modo");
  const unico = modo === "duelo" || ((modo === "sobrevivencia" || modo === "torre") && lado === "a");
  const ids = idsDoLado(lado);
  if (ids.includes(id)) {
    campo.value = ids.filter(i => i !== id).join(",");
  } else {
    campo.value = unico ? id : [...ids, id].join(",");
    (elemento(`lado-${outro}`) as HTMLInputElement).value = idsDoLado(outro).filter(i => i !== id).join(",");
  }
  desenharLista();
});

elemento("lista").addEventListener("change", evento => {
  const select = (evento.target as HTMLElement).closest<HTMLSelectElement>("select.equipar");
  if (!select || !select.value) return;
  try {
    jogo.buscar(Number(select.dataset.id)).equipar(equipamentoPorNome(select.value)!);
    guardar();
  } catch (e) {
    mostrarErro(e);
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

elemento("form-cadastro").addEventListener("submit", evento => {
  evento.preventDefault();
  limparErro();
  try {
    jogo.criar(valor("tipo"), Number(valor("id")), valor("nome"));
    aparencias.set(Number(valor("id")), aparenciaEscolhida());
    guardar();
    desenharLista();
    (elemento("form-cadastro") as HTMLFormElement).querySelectorAll<HTMLInputElement>("#id, #nome").forEach(i => i.value = "");
  } catch (e) {
    mostrarErro(e);
  }
});

elemento("iniciar").addEventListener("click", iniciarBatalha);

elemento("rodada").addEventListener("click", () => {
  pararAuto();
  const b = batalha;
  if (b) jogarEAnimar(() => b.proximaRodada(), true);
});

elemento("fim").addEventListener("click", () => {
  pararAuto();
  const b = batalha;
  if (b) jogarEAnimar(() => b.lutarAteOFim(), false);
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

// ---------- Som e progresso ----------

function atualizarBotoesSom(): void {
  const som = elemento("alternar-som"), musica = elemento("alternar-musica");
  som.textContent = somAtivo() ? "🔊" : "🔇";
  som.setAttribute("aria-pressed", String(somAtivo()));
  musica.setAttribute("aria-pressed", String(musicaAtiva()));
  musica.classList.toggle("desligado", !musicaAtiva());
}
elemento("alternar-som").addEventListener("click", () => { alternarSom(); atualizarBotoesSom(); });
elemento("alternar-musica").addEventListener("click", () => { alternarMusica(); atualizarBotoesSom(); });

elemento("apagar-save").addEventListener("click", () => {
  const botao = elemento("apagar-save");
  if (botao.dataset.confirmar !== "1") {
    botao.dataset.confirmar = "1";
    botao.textContent = "Clique de novo para apagar tudo";
    setTimeout(() => { botao.dataset.confirmar = ""; botao.textContent = "Apagar progresso"; }, 3000);
    return;
  }
  apagarSave();
  location.reload();
});

elemento("arena-escolha").innerHTML = ARENAS.map(a => `<option value="${a.chave}">${a.nome}</option>`).join("");
function atualizarAjudaArena(): void {
  elemento("ajuda-arena").textContent = `Arena: ${arenaPorChave(valor("arena-escolha")).descricao}`;
}
elemento("arena-escolha").addEventListener("change", atualizarAjudaArena);

elemento("tipo").innerHTML = Jogo.TIPOS.map(t => `<option>${t}</option>`).join("");
const salvo = carregar(jogo);
if (salvo && jogo.personagens.length) {
  progresso = salvo;
} else {
  if (salvo) progresso = salvo;
  // Personagens de exemplo
  jogo.criar("Guerreiro", 1, "Thorin");
  jogo.criar("Mago", 2, "Merlin");
  jogo.criar("Arqueiro", 3, "Legolas");
  jogo.criar("Vampiro", 4, "Drácula");
  jogo.criar("Ninja", 5, "Hanzo");
  jogo.criar("Curandeiro", 6, "Aurora");
  jogo.criar("Paladino", 7, "Artur");
  jogo.criar("Necromante", 8, "Morgana");
}
iniciarAudioNoPrimeiroClique();
atualizarBotoesSom();
atualizarMoedas();
desenharLoja();
desenharConquistas();
desenharVantagens();
atualizarAjudaArena();
atualizarAjuda();
atualizarPrevia();
desenharLista();
