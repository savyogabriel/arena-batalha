import { Jogo } from "../modelo/Jogo.js";
import { NIVEL_MAXIMO } from "../modelo/Personagem.js";
import { Duelo } from "../modelo/batalhas/Duelo.js";
import { BatalhaEquipes } from "../modelo/batalhas/BatalhaEquipes.js";
import { Sobrevivencia } from "../modelo/batalhas/Sobrevivencia.js";
import { Campal } from "../modelo/batalhas/Campal.js";
import { Torneio } from "../modelo/batalhas/Torneio.js";
import { ESTRATEGIAS, PERSONALIDADES } from "../modelo/Estrategias.js";
import { MAX_EQUIPAMENTOS, equipamentoPorNome } from "../modelo/Equipamento.js";
import { JogadorDuplicadoError, JogadorNaoEncontradoError, JogadorDerrotadoError, EnergiaInsuficienteError, BatalhaInvalidaError, EquipamentoInvalidoError, CadastroInvalidoError, SaldoInsuficienteError, HabilidadeBloqueadaError, UltimateIndisponivelError, TalentoInvalidoError, DraftInvalidoError, CampanhaInvalidaError, FusaoInvalidaError, SaveInvalidoError, GrupoInvalidoError, RecrutamentoInvalidoError, JornadaInvalidaError, } from "../modelo/Erros.js";
import { semear, novaSemente, sortear } from "../modelo/Aleatorio.js";
import { opcoesDoNivel, talentoPorId } from "../modelo/Talentos.js";
import { COMBOS } from "../modelo/Combos.js";
import { Campanha, ICONES_NO, CAMADAS } from "../modelo/Campanha.js";
import { Draft } from "../modelo/Draft.js";
import { Jornada, ATOS, ETAPAS, TAMANHO_DO_GRUPO, contratar } from "../modelo/Jornada.js";
import { HEROIS, heroiPronto, criarHeroiPronto } from "../modelo/Herois.js";
import { TIPOS } from "../modelo/Fabrica.js";
import { gerarDesafio, hoje, pontuarDesafio, REGRAS } from "../modelo/Desafio.js";
import { registrarNoBestiario } from "../modelo/Bestiario.js";
import { criarPersonagem } from "../modelo/Fabrica.js";
import { fichaDe, lutadorDe, codificar, decodificar } from "./compartilhar.js";
import { ARENAS, arenaPorChave } from "../modelo/Arenas.js";
import { VANTAGENS } from "../modelo/Vantagens.js";
import { sinergiasDe } from "../modelo/Sinergias.js";
import { itensDaLoja } from "../modelo/Loja.js";
import { CONQUISTAS, novasConquistas } from "../modelo/Conquistas.js";
import { simularBalanceamento } from "../modelo/Simulador.js";
import { gerarAndares, moedasDoAndar, ANDARES_DA_TORRE } from "../modelo/Torre.js";
import { xpDaBatalha, mvp, MOEDAS_VITORIA, MOEDAS_PARTICIPACAO } from "../modelo/Recompensas.js";
import { OPCOES, CAMPOS, aparencias, aparenciaDe, spriteURL } from "./sprites.js";
import { observar, gravar } from "./eventos.js";
import { montarCena, tocarCena, pularCena, sincronizarCena, definirVelocidade, prepararReplay, anunciar, atualizarFundoCena } from "./cena.js";
import { tocarSom, alternarSom, alternarMusica, somAtivo, musicaAtiva, iniciarAudioNoPrimeiroClique, definirAmbiente } from "./som.js";
import { salvar, carregar, apagarSave, progressoVazio, exportarSave, importarSave } from "./salvamento.js";
import { icone, divisor } from "./vila.js";
import "./sons-interface.js";
import { fotografar, animarDiferencas, destacarVencedores, animarEntrada } from "./animacoes.js";
// ---------- Estado ----------
const jogo = new Jogo();
let progresso = progressoVazio();
let batalha = null;
let participantes = [];
let tamanhoLadoA = 0;
let ladoAAtual = [];
let ladoBAtual = [];
let modoAtual = "duelo";
let originais = new Map(); // cópia que luta -> personagem cadastrado
let gravacoes = []; // tudo o que aconteceu, para o replay
let vidasIniciais = new Map();
let recompensado = false;
let automatico = false;
let velocidade = 1;
let replayAtual = 0; // muda a cada replay: um replay antigo para quando vê que não é mais o atual
let contexto = "normal";
let iaAtual = "agressiva";
let lutaAtual = null; // ficha da luta, para o link de replay
let filaDoLink = []; // decisões a refazer numa luta aberta por link
let campanha = null;
let jornada = null; // o modo principal
let draft = null;
let desafioAtual = null;
let diarioCampanha = [];
function guardar() {
    progresso.jornada = jornada?.dados() ?? null;
    salvar(jogo, progresso);
}
// ---------- Utilidades ----------
function elemento(id) {
    return document.getElementById(id);
}
// Lê o valor de um input ou select
function valor(id) {
    return document.getElementById(id).value;
}
function esc(texto) {
    return texto.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function movimentoReduzido() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
// ---------- Notificações ----------
// Exibe uma notificação toast temporária no canto da tela
function mostrarToast(titulo, detalhe = "", tipo = "erro") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${tipo}`;
    if (tipo === "erro")
        tocarSom("erro");
    else if (titulo.includes("Conquista:"))
        tocarSom("conquista");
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
function fecharToast(toast) {
    if (toast.classList.contains("saindo"))
        return;
    toast.classList.add("saindo");
    setTimeout(() => toast.remove(), 250);
}
function semPrefixo(mensagem, prefixo) {
    const texto = mensagem.replace(prefixo, "");
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}
// Converte erros do modelo em mensagens amigáveis: o que houve e como resolver
function traduzirErro(e) {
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
    if (e instanceof TalentoInvalidoError)
        return { titulo: "Talento indisponível", detalhe: semPrefixo(e.message, /^Talento inválido:\s*/) };
    if (e instanceof DraftInvalidoError)
        return { titulo: "Escolha inválida no draft", detalhe: semPrefixo(e.message, /^Draft inválido:\s*/) };
    if (e instanceof CampanhaInvalidaError)
        return { titulo: "Campanha", detalhe: semPrefixo(e.message, /^Campanha:\s*/) };
    if (e instanceof FusaoInvalidaError)
        return { titulo: "Não dá para fundir", detalhe: semPrefixo(e.message, /^Fusão inválida:\s*/) };
    if (e instanceof SaveInvalidoError)
        return { titulo: "Não deu para importar", detalhe: e.message };
    if (e instanceof GrupoInvalidoError) {
        const detalhe = semPrefixo(e.message, /^Grupo inválido:\s*/);
        return detalhe.includes("no máximo")
            ? { titulo: "Grupo cheio", detalhe: `O grupo da jornada leva até ${TAMANHO_DO_GRUPO} heróis. Tire alguém do grupo para levar outro.` }
            : { titulo: "Grupo inválido", detalhe };
    }
    if (e instanceof RecrutamentoInvalidoError)
        return { titulo: "Não dá para recrutar", detalhe: semPrefixo(e.message, /^Recrutamento:\s*/) };
    if (e instanceof JornadaInvalidaError)
        return { titulo: "Jornada", detalhe: semPrefixo(e.message, /^Jornada:\s*/) };
    console.error(e);
    return { titulo: "Algo deu errado", detalhe: "Tente novamente. Se persistir, recarregue a página." };
}
function mostrarErro(e) {
    const { titulo, detalhe } = traduzirErro(e);
    mostrarToast(titulo, detalhe, "erro");
}
function limparErro() {
    elemento("toasts").querySelectorAll(".toast-erro").forEach(t => fecharToast(t));
}
// ---------- Cartões e ficha ----------
function miniBarra(rotulo, atual, maximo, classe) {
    const pct = (atual / maximo) * 100;
    return `<div class="mini" title="${rotulo} ${atual}/${maximo}">
    <span>${rotulo}</span>
    <div class="barra fina ${classe}" role="progressbar" aria-label="${rotulo}" aria-valuemin="0" aria-valuemax="${maximo}" aria-valuenow="${atual}"><div style="width:${pct}%"></div></div>
  </div>`;
}
function ficha(p, naLista = false) {
    const lista = (itens) => itens.length ? itens.join(", ") : "nenhum";
    const efeitos = p.efeitos.map(e => `${e.icone} ${e.nome}: ${e.descricao}`);
    return `<div class="ficha${naLista ? " ficha-lista" : ""}" ${naLista ? `id="ficha-${p.id}" hidden` : `role="tooltip"`}>
    ${naLista ? "" : `<b>${esc(p.nome)}</b> · ${p.classe}`}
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
    <p><b>Linha:</b> ${p.linha === "tras" ? "retaguarda" : "frente"} · <b>Talentos:</b> ${lista(p.talentos.map(id => talentoPorId(id)?.nome ?? id))}</p>
    <p><b>Equipamentos:</b> ${lista(p.equipamentos.map(e => `${e.nome} (${e.descricao()})`))}</p>
    <p><b>Efeitos:</b> ${lista(efeitos)}</p>
  </div>`;
}
function cartao(p, naLista = false, naJornada = false) {
    const porcentagem = (p.vida / p.vidaMaxima) * 100;
    const efeitos = [
        ...(p.defendendo ? [`<span class="chip" title="Recebe metade do dano até o próximo turno">🛡 Defendendo</span>`] : []),
        ...p.efeitos.map(e => `<span class="chip" title="${esc(e.descricao)}">${e.icone} ${e.nome} (${e.turnos})</span>`),
    ];
    const equipamentos = p.equipamentos.map(e => naLista
        ? `<span class="chip equip">${esc(e.nome)}<button type="button" data-desequipar="${esc(e.nome)}" data-id="${p.id}" aria-label="Remover ${esc(e.nome)}">×</button></span>`
        : `<span class="chip equip">${esc(e.nome)}</span>`);
    return `
    <div class="cartao ${p.estaVivo() ? "" : "morto"}${naLista ? " na-lista" : ""}" data-id="${p.id}" ${naLista ? "" : `tabindex="0"`}>
      <img class="sprite" src="${spriteURL(aparenciaDe(p.id), p.classe)}" alt="">
      <div>
      <strong>${p.id > 0 ? `#${p.id} ` : ""}${esc(p.nome)}</strong> <span class="classe">${p.classe}</span> <span class="nivel" title="Nível">Nv&nbsp;${p.nivel}</span>
      <div class="stats"><span>Vida ${p.vida}/${p.vidaMaxima}</span></div>
      <div class="barra" role="progressbar" aria-label="Vida" aria-valuemin="0" aria-valuemax="${p.vidaMaxima}" aria-valuenow="${p.vida}"><div style="width:${porcentagem}%"></div></div>
      <div class="stats"><span>Ataque ${p.ataque}</span>${p.defesa ? `<span>Defesa ${p.defesa}</span>` : ""}</div>
      ${miniBarra("Energia", p.energia, 100, "energia")}
      ${naLista ? miniBarra("XP", p.xp, p.xpParaProximoNivel, "xp") : miniBarra("Ultimate", p.carga, 100, "carga")}
      ${efeitos.length || equipamentos.length ? `<div class="chips">${[...efeitos, ...equipamentos].join("")}</div>` : ""}
      <small>${p.descricaoHabilidade} (custo ${p.custoHabilidade})</small>
      </div>
      ${naLista ? `<button type="button" class="ver-ficha" data-ficha="${p.id}" aria-expanded="false" aria-controls="ficha-${p.id}">Ver ficha completa</button>` : ""}
      ${ficha(p, naLista)}
      ${naLista && ehConvidado(p) ? `<p class="selo-convidado">Convidado: ainda não recrutado na jornada. Luta no nível ${p.nivel}, sem ganhar XP.</p>` + botoesEscolha(p) : ""}
      ${naLista && !ehConvidado(p) ? talentos(p) + (naJornada ? botaoDoGrupo(p) : botoesEscolha(p)) + gerenciar(p, naJornada) : ""}
    </div>`;
}
// Escolha de talento nos níveis 3, 6 e 9
function talentos(p) {
    const pendentes = p.talentosPendentes();
    if (!pendentes.length)
        return "";
    return pendentes.map(n => `<div class="talento-escolha" role="group" aria-label="Talento do nível ${n} de ${esc(p.nome)}">
    <span>🌟 Talento do nível ${n}:</span>
    ${opcoesDoNivel(n).map(t => `<button type="button" class="secundario" data-talento="${t.id}" data-id="${p.id}" title="${esc(t.descricao)}">${t.icone} ${esc(t.nome)}<small>${esc(t.descricao)}</small></button>`).join("")}
  </div>`).join("");
}
function gerenciar(p, naJornada = false) {
    const livres = progresso.carteira.disponiveis().filter(e => !p.equipamentos.some(x => x.nome === e.nome));
    const cheio = p.equipamentos.length >= MAX_EQUIPAMENTOS;
    return `<div class="gerenciar">
    <select class="equipar" data-id="${p.id}" aria-label="Equipar ${esc(p.nome)}" ${cheio ? "disabled" : ""}>
      <option value="">${cheio ? `Máx. ${MAX_EQUIPAMENTOS} equipamentos` : livres.length ? "Equipar item…" : "Sem itens livres"}</option>
      ${livres.map(e => `<option value="${esc(e.nome)}">${esc(e.nome)}${e.raridade !== "comum" ? ` [${e.raridade}]` : ""} (${e.descricao()})</option>`).join("")}
    </select>
    <button type="button" class="secundario" data-linha="${p.id}" title="Linha no modo equipes: clique para trocar">${p.linha === "tras" ? "🏹 Na retaguarda" : "🛡 Na frente"}</button>
    ${naJornada || p.id === jornada?.protagonista ? "" : `<button type="button" class="remover" data-remover="${p.id}" title="Remover ${esc(p.nome)} do cadastro">Remover</button>`}
  </div>`;
}
// Nome curto de cada lado conforme o modo, usado nos botões dos cartões
const papeis = {
    duelo: ["Lutador 1", "Lutador 2"],
    equipes: ["Equipe A", "Equipe B"],
    sobrevivencia: ["Herói", "Inimigo"],
    campal: ["Lutador", ""],
    torneio: ["Na chave", ""],
    torre: ["Herói", ""],
    campanha: ["Herói", ""],
    draft: ["", ""],
    desafio: ["", ""],
};
// Modos em que só o lado A é escolhido
function umLado(modo) {
    return papeis[modo][1] === "";
}
function idsDoLado(lado) {
    return valor(`lado-${lado}`).split(",").map(t => t.trim()).filter(Boolean);
}
function botoesEscolha(p) {
    const [papelA, papelB] = papeis[valor("modo")];
    if (!papelA || valor("modo") === "duelo")
        return "";
    const botao = (lado, papel) => {
        const ativo = idsDoLado(lado).includes(String(p.id));
        return `<button type="button" class="escolha lado-${lado}" data-lado="${lado}" data-id="${p.id}" aria-pressed="${ativo}"
      title="${ativo ? `Tirar ${esc(p.nome)} de ${papel}` : `Colocar ${esc(p.nome)} como ${papel}`}">${ativo ? "✓ " : ""}${papel}</button>`;
    };
    return `<div class="escolher" role="group" aria-label="Escolher lado de ${esc(p.nome)}">
    <span>Lutar como</span>${botao("a", papelA)}${papelB ? botao("b", papelB) : ""}</div>`;
}
// Modos livres: todos os heróis aparecem. Os ainda não recrutados lutam como convidados,
// no nível em que chegam, sem ganhar XP nem itens (o elenco da jornada não muda).
const convidados = new Map();
function elencoLivre() {
    const fora = HEROIS.filter(h => !jogo.personagens.some(p => p.id === h.id)).map(h => {
        if (!convidados.has(h.id)) {
            convidados.set(h.id, criarHeroiPronto(h));
            aparencias.set(h.id, h.visual);
        }
        return convidados.get(h.id);
    });
    return [...jogo.personagens, ...fora];
}
function ehConvidado(p) {
    return !jogo.personagens.includes(p);
}
function buscarLivres(texto) {
    const elenco = elencoLivre();
    return texto.split(",").filter(t => t.trim() !== "").map(t => elenco.find(p => p.id === Number(t)) ?? jogo.buscar(Number(t)));
}
function desenharLista() {
    elemento("lista").innerHTML = elencoLivre().map(p => cartao(p, true)).join("");
    const a = idsDoLado("a"), b = idsDoLado("b");
    elemento("lista").querySelectorAll(".cartao").forEach(c => {
        c.classList.toggle("em-a", a.includes(c.dataset.id));
        c.classList.toggle("em-b", b.includes(c.dataset.id));
    });
    desenharEscalacao("a", a);
    desenharEscalacao("b", b);
    desenharSinergias(a, b);
    if (valor("modo") === "campanha" && !campanha)
        desenharCampanha();
    desenharJornada();
}
// Sinergias que a escalação atual ativaria (só no modo equipes)
function desenharSinergias(a, b) {
    const alvo = elemento("sinergias");
    if (valor("modo") !== "equipes") {
        alvo.innerHTML = "";
        return;
    }
    const classes = (ids) => ids.map(id => elencoLivre().find(p => String(p.id) === id)?.classe).filter(Boolean);
    const linha = (rotulo, ids) => {
        const lista = sinergiasDe(classes(ids));
        return lista.length ? `<p><b>${rotulo}:</b> ${lista.map(s => `<span class="chip sinergia" title="${esc(s.descricao)}">✦ ${esc(s.nome)}: ${esc(s.descricao)}</span>`).join(" ")}</p>` : "";
    };
    const html = linha("Sinergias da equipe A", a) + linha("Sinergias da equipe B", b);
    alvo.innerHTML = html || `<p class="ajuda">Dica: algumas duplas de classes na mesma equipe ativam sinergias (veja a lista em Vantagens entre classes).</p>`;
}
// Mostra no placar os sprites de quem já foi escolhido para cada lado
function desenharEscalacao(lado, ids) {
    const alvo = elemento(`escalacao-${lado}`);
    const escolhidos = ids.map(id => elencoLivre().find(p => String(p.id) === id));
    alvo.innerHTML = escolhidos.length
        ? escolhidos.map((p, i) => p
            ? `<span class="escalado"><img class="sprite" src="${spriteURL(aparenciaDe(p.id), p.classe)}" alt=""><span>${esc(p.nome)}</span></span>`
            : `<span class="escalado invalido"><span>ID ${esc(ids[i])}?</span></span>`).join("")
        : `<span class="vazio">Ninguém escolhido</span>`;
}
// ---------- Arena ----------
function desenharArena(mensagens) {
    if (!batalha)
        return;
    elemento("participantes").innerHTML = participantes.map(p => cartao(p)).join("");
    desenharHud();
    desenharChave();
    const log = elemento("log");
    for (const msg of mensagens) {
        const item = document.createElement("li");
        item.textContent = msg.startsWith("---") ? msg.replace(/^-+\s*|\s*-+$/g, "") : msg;
        if (msg.startsWith("---"))
            item.className = "separador";
        if (msg.includes("sem energia") || msg.includes("silenciado e perdeu"))
            item.className = "erro"; // a IA errou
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
function statusHud(p) {
    const itens = [
        ...(p.defendendo ? [{ icone: "🛡", texto: "Defendendo: recebe metade do dano", turnos: "" }] : []),
        ...p.efeitos.map(e => ({ icone: e.icone, texto: `${e.nome}: ${e.descricao}`, turnos: String(e.turnos) })),
    ];
    if (!itens.length || !p.estaVivo())
        return "";
    return `<ul class="hud-status" aria-label="Efeitos de ${esc(p.nome)}">${itens.map(i => `<li title="${esc(i.texto)}"><span aria-hidden="true">${i.icone}</span><span class="visualmente-oculto">${esc(i.texto)}</span>${i.turnos ? `<b>${i.turnos}</b>` : ""}</li>`).join("")}</ul>`;
}
const ICONES_ACAO = { atacar: "⚔", habilidade: "✦", defender: "🛡", ultimate: "⚡" };
const NOMES_ACAO = { atacar: "atacar", habilidade: "usar a habilidade", defender: "defender", ultimate: "soltar a ultimate" };
// Linha (equipes), personalidade da IA e intenção desta rodada
function marcadores(p) {
    const b = batalha;
    if (!b || !p.estaVivo())
        return "";
    const partes = [];
    if (b.usaFormacao)
        partes.push(`<span class="marca" title="${p.linha === "tras" ? "Retaguarda" : "Linha de frente"}">${p.linha === "tras" ? "🏹" : "🛡"}</span>`);
    if (!b.controlado(p)) {
        const ia = b.estrategiaDe(p);
        if (ia.icone)
            partes.push(`<span class="marca" title="IA ${esc(ia.nome)}">${ia.icone}</span>`);
        const i = b.intencao(p);
        if (i) {
            const alvo = i.tipo === "defender" ? "" : ` em ${i.alvo.nome}`;
            partes.push(`<span class="intencao" title="Vai ${NOMES_ACAO[i.tipo]}${esc(alvo)}">${ICONES_ACAO[i.tipo]}${i.tipo === "defender" ? "" : ` → ${esc(i.alvo.nome)}`}<span class="visualmente-oculto">: vai ${NOMES_ACAO[i.tipo]}${esc(alvo)}</span></span>`);
        }
    }
    return partes.length ? ` <span class="marcadores">${partes.join("")}</span>` : "";
}
// Barras de vida no topo do palco, no estilo jogo de luta: lado A à esquerda, lado B espelhado
function desenharHud() {
    const vez = batalha?.vezDoJogador() ?? null;
    const linha = (p) => {
        const pct = Math.max(0, (p.vida / p.vidaMaxima) * 100);
        const critico = p.estaVivo() && pct <= 30 ? " critico" : "";
        const pronta = p.ultimatePronta ? " pronta" : "";
        return `<div class="hud-lutador${p.estaVivo() ? "" : " fora"}${critico}${p === vez ? " da-vez" : ""}">
      <div class="hud-nome"><span>${esc(p.nome)} <small>Nv ${p.nivel}</small>${marcadores(p)}</span><span class="hud-numero">${p.vida}/${p.vidaMaxima}</span></div>
      <div class="hud-vida" role="progressbar" aria-label="Vida de ${esc(p.nome)}" aria-valuemin="0" aria-valuemax="${p.vidaMaxima}" aria-valuenow="${p.vida}"><div style="width:${pct}%"></div></div>
      <div class="hud-energia" title="Energia ${p.energia}/100"><div style="width:${p.energia}%"></div></div>
      <div class="hud-carga${pronta}" title="${p.ultimateUsada ? "Ultimate já usada" : `Ultimate ${p.carga}/100`}"><div style="width:${p.ultimateUsada ? 0 : p.carga}%"></div></div>
      ${statusHud(p)}
    </div>`;
    };
    const lado = (lista, classe) => `<div class="hud-lado ${classe}">${lista.map(linha).join("")}</div>`;
    elemento("hud").innerHTML =
        lado(participantes.slice(0, tamanhoLadoA), "hud-a") +
            `<div class="hud-centro" aria-hidden="true">VS</div>` +
            lado(participantes.slice(tamanhoLadoA), "hud-b");
}
// Chave do torneio: uma coluna por fase
function desenharChave() {
    const alvo = elemento("chave");
    if (!(batalha instanceof Torneio)) {
        alvo.hidden = true;
        return;
    }
    alvo.hidden = false;
    const t = batalha;
    const total = t.chave[0].length;
    const atual = t.partidaAtual();
    const fases = [];
    const nomesFase = (vagas) => vagas === 1 ? "Campeão" : vagas === 2 ? "Final" : vagas === 4 ? "Semifinal" : "Quartas";
    for (let vagas = total, f = 0; vagas >= 1; vagas /= 2, f++) {
        const fase = t.chave[f] ?? [];
        const itens = [];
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
function atualizarControles() {
    const parado = !batalha || batalha.terminou();
    const esperando = !!batalha?.vezDoJogador();
    elemento("rodada").disabled = parado || esperando;
    elemento("fim").disabled = parado || esperando;
    elemento("auto").disabled = parado;
    elemento("replay").disabled = !batalha || gravacoes.length === 0;
    elemento("compartilhar").disabled = !batalha || !lutaAtual;
    const acabou = !!batalha?.terminou();
    for (const id of ["rodada", "auto", "fim"])
        elemento(id).hidden = acabou;
    document.querySelector(".velocidades").hidden = acabou;
    elemento("replay").hidden = elemento("compartilhar").hidden = !acabou;
    elemento("nova-batalha").hidden = !acabou;
    atualizarComando();
}
// ---------- Comando do jogador ----------
function atualizarComando() {
    const painel = elemento("comando");
    const p = batalha?.vezDoJogador() ?? null;
    if (!batalha || !p) {
        painel.hidden = true;
        return;
    }
    painel.hidden = false;
    const doisJogadores = ladoBAtual.some(q => batalha.controlado(q));
    const jogador = doisJogadores ? (batalha.indiceLado(p) === 0 ? "Jogador 1 · " : "Jogador 2 · ") : "";
    elemento("comando-nome").textContent = `${jogador}${p.nome} (${p.classe})`;
    painel.dataset.jogador = doisJogadores ? String(batalha.indiceLado(p) + 1) : "";
    const inimigos = batalha.inimigosVivosDe(p);
    const aliados = batalha.aliadosDe(p);
    const poder = batalha.arena.poder;
    const select = elemento("comando-alvo");
    const anterior = select.value;
    const opcao = (q, grupo) => `<option value="${grupo}:${q.id}">${esc(q.nome)} (${q.classe}, ${q.vida}/${q.vidaMaxima})</option>`;
    select.innerHTML = `<optgroup label="Inimigos">${inimigos.map(q => opcao(q, "i")).join("")}</optgroup>` +
        (p.habilidadeEmAliado || poder?.alvo === "aliado" ? `<optgroup label="Aliados (${p.habilidadeEmAliado ? "para a habilidade" : "para o poder da arena"})">${aliados.map(q => opcao(q, "a")).join("")}</optgroup>` : "");
    if ([...select.options].some(o => o.value === anterior))
        select.value = anterior;
    const hab = elemento("cmd-habilidade");
    hab.disabled = !p.podeUsarHabilidade();
    hab.title = p.silenciado ? "Silenciado" : `Custa ${p.custoHabilidade} de energia (tem ${p.energia}). ${p.descricaoHabilidade}`;
    const ult = elemento("cmd-ultimate");
    ult.disabled = !p.ultimatePronta;
    ult.textContent = p.ultimateUsada ? "⚡ Ultimate usada" : p.ultimatePronta ? "⚡ Ultimate!" : `⚡ Ultimate ${p.carga}%`;
    const btPoder = elemento("cmd-arena");
    btPoder.hidden = !poder;
    if (poder) {
        const falta = batalha.rodadasParaPoderArena();
        btPoder.disabled = !batalha.poderArenaPronto();
        btPoder.textContent = `${poder.icone} ${poder.nome}${falta > 0 ? ` (${falta})` : ""}`;
        btPoder.title = `${poder.descricao} Não gasta o turno. Alvo: um ${poder.alvo}. Recarga: ${poder.recarga} rodadas.`;
    }
    elemento("comando-dica").textContent = p.habilidadeEmAliado
        ? "Atacar e Ultimate miram um inimigo; a habilidade age em um aliado."
        : "Escolha o alvo e a ação.";
}
function decisaoDoJogador(tipo) {
    const p = batalha?.vezDoJogador();
    if (!batalha || !p)
        return null;
    const [grupo, id] = (valor("comando-alvo") || "").split(":");
    const escolhido = participantes.find(q => String(q.id) === id);
    const inimigos = batalha.inimigosVivosDe(p);
    if (tipo === "defender")
        return { tipo, alvo: p };
    if (tipo === "habilidade" && p.habilidadeEmAliado) {
        const alvo = grupo === "a" && escolhido ? escolhido : (p.alvoDeApoio(batalha.aliadosDe(p)) ?? p);
        return { tipo, alvo };
    }
    const alvo = grupo === "i" && escolhido ? escolhido : inimigos[0];
    return alvo ? { tipo, alvo } : null;
}
function comandar(tipo) {
    const b = batalha;
    if (!b || !b.vezDoJogador())
        return;
    const decisao = decisaoDoJogador(tipo);
    if (!decisao)
        return;
    tocarSom("clique");
    jogarEAnimar(() => b.proximaRodada(decisao), true);
}
// Poder da arena: o alvo vem do seletor (inimigo ou aliado, conforme o poder)
function usarPoderDaArena() {
    const b = batalha;
    const p = b?.vezDoJogador();
    const poder = b?.arena.poder;
    if (!b || !p || !poder)
        return;
    const [grupo, id] = (valor("comando-alvo") || "").split(":");
    const validos = poder.alvo === "aliado" ? b.aliadosDe(p) : b.inimigosVivosDe(p);
    const escolhido = validos.find(q => String(q.id) === id && grupo === (poder.alvo === "aliado" ? "a" : "i")) ?? validos[0];
    if (!escolhido)
        return;
    tocarSom("clique");
    jogarEAnimar(() => b.usarPoderArena(escolhido), false);
}
elemento("comando").addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-comando]");
    if (botao) {
        comandar(botao.dataset.comando);
        return;
    }
    if (evento.target.closest("#cmd-arena"))
        usarPoderDaArena();
});
// Atalhos de teclado para o modo controlado
document.addEventListener("keydown", evento => {
    if (elemento("comando").hidden || evento.ctrlKey || evento.metaKey || evento.altKey)
        return;
    const alvo = evento.target;
    if (alvo instanceof HTMLElement && alvo.matches("input, textarea, select") && alvo.id !== "comando-alvo")
        return;
    const tecla = evento.key.toLowerCase();
    const acoes = { a: "atacar", h: "habilidade", d: "defender", u: "ultimate" };
    if (acoes[tecla]) {
        evento.preventDefault();
        const botao = elemento("comando").querySelector(`button[data-comando="${acoes[tecla]}"]`);
        if (botao && !botao.disabled)
            comandar(acoes[tecla]);
    }
    else if (tecla === "p") {
        evento.preventDefault();
        if (!elemento("cmd-arena").disabled)
            usarPoderDaArena();
    }
    else if (/^[1-9]$/.test(tecla)) {
        const select = elemento("comando-alvo");
        const i = Number(tecla) - 1;
        if (i < select.options.length) {
            evento.preventDefault();
            select.selectedIndex = i;
            anunciarAoLeitor(`Alvo: ${select.options[i].text}`);
        }
    }
});
function anunciarAoLeitor(texto) {
    elemento("resultado").textContent = texto;
}
// ---------- Fluxo da batalha ----------
function criarBatalha(modo, ladoA, ladoB) {
    if (modo === "duelo")
        return new Duelo(ladoA[0], ladoB[0]);
    if (modo === "equipes")
        return new BatalhaEquipes(ladoA, ladoB);
    if (modo === "campal")
        return new Campal(ladoA);
    if (modo === "torneio")
        return new Torneio(ladoA);
    if (modo === "torre") {
        if (ladoA.length !== 1)
            throw new BatalhaInvalidaError("escolha exatamente um herói para subir a torre.");
        return new Sobrevivencia(ladoA[0], ladoB);
    }
    return new Sobrevivencia(ladoA[0], ladoB);
}
function iniciarBatalha() {
    limparErro();
    try {
        // Lutam cópias: o cadastro não é afetado. O mesmo personagem vira a mesma cópia,
        // para as regras de batalha ainda detectarem personagem repetido.
        const modo = valor("modo");
        const copias = new Map();
        const copia = (p) => copias.get(p) ?? copias.set(p, p.clonar()).get(p);
        const ladoA = buscarLivres(valor("lado-a")).map(copia);
        const ladoB = umLado(modo) ? [] : buscarLivres(valor("lado-b")).map(copia);
        comecarLuta({
            modo, ladoA, ladoB, originais: new Map([...copias].filter(([original]) => !ehConvidado(original)).map(([original, c]) => [c, original])),
            ia: valor("ia"), arena: valor("arena-escolha"),
            controlarA: elemento("controlar").checked,
            controlarB: elemento("dois-jogadores").checked && !umLado(modo),
            personalidades: elemento("personalidades").checked,
            semente: novaSemente(), contexto: "normal",
        });
    }
    catch (e) {
        mostrarErro(e);
    }
}
// Monta e mostra a luta. Lança erro (sem mudar nada) se a batalha for inválida.
function comecarLuta(cfg) {
    const { modo, ladoA } = cfg;
    const fichaA = ladoA.map(fichaDe), fichaB = cfg.ladoB.map(fichaDe);
    semear(cfg.semente);
    let ladoB;
    let nova;
    try {
        ladoB = modo === "torre" ? gerarAndares() : cfg.ladoB;
        nova = criarBatalha(modo, ladoA, ladoB);
    }
    catch (e) {
        semear(null);
        throw e;
    }
    {
        nova.estrategia = ESTRATEGIAS[cfg.ia]();
        const arena = arenaPorChave(cfg.arena);
        nova.arena = arena;
        // Personalidades: cada lutador da IA ganha uma estratégia sorteada
        if (cfg.personalidades) {
            const daIA = modo === "campal" || modo === "torneio" ? ladoA.slice(cfg.controlarA ? 1 : 0) : ladoB;
            daIA.forEach(p => nova.definirEstrategia(p, ESTRATEGIAS[sortear(PERSONALIDADES)]()));
        }
        cfg.regra?.aplicar([...ladoA, ...ladoB]);
        if (cfg.contexto === "campanha" && campanha)
            campanha.prepararLuta(ladoA[0]);
        // Quem o jogador controla: o lado A todo; na campal e no torneio, só o primeiro escolhido
        const controlar = cfg.controlarA;
        if (controlar) {
            (modo === "campal" || modo === "torneio" ? ladoA.slice(0, 1) : ladoA).forEach(p => nova.controlar(p));
        }
        if (cfg.controlarB)
            ladoB.forEach(p => nova.controlar(p));
        contexto = cfg.contexto;
        iaAtual = cfg.ia;
        filaDoLink = [...(cfg.decisoes ?? [])];
        lutaAtual = cfg.contexto === "campanha" || cfg.contexto === "jornada" ? null : {
            v: 1, modo, semente: cfg.semente, ia: cfg.ia, arena: cfg.arena, pers: cfg.personalidades, regra: cfg.regra?.id,
            ctrlA: cfg.controlarA, ctrlB: cfg.controlarB, a: fichaA, b: modo === "torre" ? [] : fichaB, dec: [],
        };
        finalizarCena();
        replayAtual++;
        pararAuto();
        batalha = nova;
        modoAtual = modo;
        originais = cfg.originais;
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
        const contraChefe = (cfg.contexto === "jornada" && !!jornada?.noChefe) || (cfg.contexto === "campanha" && campanha?.atual?.tipo === "chefe");
        definirAmbiente(contraChefe ? "chefe" : "batalha");
        const rotulo = { normal: "", jornada: " · Jornada", duelo: " · Duelo de lendas", campanha: " · Expedição", draft: " · Draft", desafio: " · Desafio diário", link: " · Replay de link" }[cfg.contexto];
        elemento("titulo-arena").textContent = `Arena: ${nova.nome}${rotulo} · ${arena.nome} · IA ${cfg.personalidades ? "com personalidades" : nova.estrategia.nome.toLowerCase()}${cfg.controlarB ? " · 2 jogadores" : controlar ? " · você no comando" : ""}`;
        elemento("info-arena").textContent = (cfg.regra ? `${cfg.regra.icone} Regra do dia: ${cfg.regra.descricao} ` : "") + `${arena.nome}: ${arena.descricao}` +
            (arena.poder ? ` Poder (${arena.poder.icone} ${arena.poder.nome}): ${arena.poder.descricao}` : "") +
            (nova instanceof BatalhaEquipes && (nova.sinergias[0].length || nova.sinergias[1].length)
                ? ` Sinergias ativas: ${[...nova.sinergias[0], ...nova.sinergias[1]].map(s => s.nome).join(", ")}.` : "");
        elemento("resultado").textContent = "";
        elemento("nova-batalha").textContent = cfg.contexto === "jornada" ? "Voltar à jornada" : "Montar nova batalha";
        elemento("log").innerHTML = "";
        desenharArena([]);
        animarEntrada(elemento("participantes"));
        atualizarControles();
        desenharLista();
        elemento("arena").scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
        if (cfg.contexto === "link") {
            // A luta do link anda sozinha, refazendo as decisões gravadas
            automatico = true;
            elemento("auto").setAttribute("aria-pressed", "true");
            elemento("auto").textContent = "⏸ Pausar";
            continuarAuto();
        }
    }
}
function mostrarResultado(mensagens, antes) {
    if (!batalha)
        return;
    desenharArena(mensagens);
    animarDiferencas(elemento("participantes"), antes, participantes);
    sincronizarCena(participantes, batalha.vencedores());
    if (batalha.terminou())
        encerrarBatalha();
    atualizarControles();
    continuarAuto();
}
// Resultado que espera a cena terminar; é mostrado na hora se a cena for pulada
let concluirPendente = null;
function finalizarCena() {
    pularCena();
    const concluir = concluirPendente;
    concluirPendente = null;
    concluir?.();
}
// A lógica termina antes de qualquer animação começar
function jogarEAnimar(acao, comCena) {
    if (!batalha)
        return;
    replayAtual++;
    finalizarCena();
    const antes = fotografar(participantes);
    let gravado;
    try {
        gravado = gravar(acao);
    }
    catch (e) {
        mostrarErro(e); // a regra recusou a ação; nada mudou
        return;
    }
    const { resultado, eventos } = gravado;
    if (eventos.length)
        gravacoes.push(eventos);
    const concluir = () => mostrarResultado(resultado, antes);
    if (!comCena || movimentoReduzido() || eventos.length === 0) {
        concluir();
        return;
    }
    concluirPendente = concluir;
    tocarCena(eventos, () => {
        if (concluirPendente !== concluir)
            return;
        concluirPendente = null;
        concluir();
    });
}
// ---------- Automático, velocidade e replay ----------
let timerAuto = null;
function pararAuto() {
    automatico = false;
    if (timerAuto !== null) {
        clearTimeout(timerAuto);
        timerAuto = null;
    }
    const botao = elemento("auto");
    botao.setAttribute("aria-pressed", "false");
    botao.textContent = "▶ Auto";
}
function continuarAuto() {
    if (!automatico)
        return;
    const b = batalha;
    if (!b || b.terminou()) {
        pararAuto();
        return;
    }
    if (b.vezDoJogador()) {
        // Luta aberta por link: refaz a próxima decisão gravada do jogador
        const proxima = contexto === "link" ? filaDoLink.shift() : undefined;
        if (!proxima) {
            if (contexto === "link")
                pararAuto();
            return;
        } // espera o comando; volta a andar depois
        const alvo = participantes.find(q => q.id === proxima.alvo) ?? b.vezDoJogador();
        timerAuto = window.setTimeout(() => {
            timerAuto = null;
            if (!automatico || batalha !== b)
                return;
            if (proxima.tipo === "arena")
                jogarEAnimar(() => b.usarPoderArena(alvo), false);
            else
                jogarEAnimar(() => b.proximaRodada({ tipo: proxima.tipo, alvo }), true);
        }, 350 / velocidade);
        return;
    }
    timerAuto = window.setTimeout(() => {
        timerAuto = null;
        if (automatico && batalha === b && !b.terminou() && !b.vezDoJogador())
            jogarEAnimar(() => b.proximaRodada(), true);
    }, 350 / velocidade);
}
elemento("auto").addEventListener("click", () => {
    if (automatico) {
        pararAuto();
        return;
    }
    automatico = true;
    const botao = elemento("auto");
    botao.setAttribute("aria-pressed", "true");
    botao.textContent = "⏸ Pausar";
    continuarAuto();
});
elemento("arena").querySelector(".velocidades").addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-velocidade]");
    if (!botao)
        return;
    velocidade = Number(botao.dataset.velocidade);
    definirVelocidade(velocidade);
    botao.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === botao)));
});
async function tocarReplay() {
    if (!batalha || gravacoes.length === 0)
        return;
    finalizarCena();
    pararAuto();
    const meu = ++replayAtual;
    const b = batalha;
    elemento("replay").disabled = true;
    prepararReplay(vidasIniciais);
    anunciar("Replay");
    for (const eventos of gravacoes) {
        if (replayAtual !== meu)
            return;
        await new Promise(resolve => tocarCena(eventos, resolve));
    }
    if (replayAtual !== meu || batalha !== b)
        return;
    sincronizarCena(participantes, b.vencedores());
    atualizarControles();
}
elemento("replay").addEventListener("click", () => { tocarReplay(); });
// ---------- Fim da batalha: recompensas, estatísticas e conquistas ----------
function encerrarBatalha() {
    if (!batalha || recompensado)
        return;
    recompensado = true;
    pararAuto();
    const b = batalha;
    const vencedores = b.vencedores();
    const venceuA = vencedores.length > 0 && vencedores.every(p => ladoAAtual.includes(p));
    const linhas = [];
    if (lutaAtual)
        lutaAtual.dec = b.decisoesGravadas;
    // Luta aberta por link: só assiste, sem recompensas
    if (contexto === "link") {
        elemento("recompensas").innerHTML = `<p>Replay de um link: sem recompensas.</p>`;
        tocarSom(venceuA ? "vitoria" : "derrota");
        desenharEstatisticas();
        definirAmbiente("menu", 3);
        return;
    }
    // XP para cada personagem cadastrado que lutou
    for (const p of participantes) {
        const original = originais.get(p);
        if (!original)
            continue;
        const xp = xpDaBatalha(p, vencedores.includes(p));
        const niveis = original.ganharXp(xp);
        linhas.push(`${esc(original.nome)}: +${xp} XP${niveis ? ` <b class="subiu">subiu para o nível ${original.nivel}!</b>` : ""}`);
        if (niveis)
            mostrarToast(`${original.nome} subiu de nível!`, `Agora está no nível ${original.nivel}: mais vida e ataque.`, "sucesso");
    }
    // Moedas
    let moedas = venceuA ? MOEDAS_VITORIA : MOEDAS_PARTICIPACAO;
    let andares = 0;
    if (modoAtual === "torre" && b instanceof Sobrevivencia) {
        andares = b.derrotados;
        moedas = 0;
        for (let a = 1; a <= andares; a++)
            moedas += moedasDoAndar(a);
        progresso.melhorAndar = Math.max(progresso.melhorAndar, andares);
        linhas.unshift(`Torre: venceu ${andares} de ${ANDARES_DA_TORRE} andares (recorde: ${progresso.melhorAndar}).`);
    }
    // Bestiário: quem o lado A enfrentou (na campal e no torneio, todos os outros)
    const oponentes = umLado(modoAtual) && modoAtual !== "torre" && modoAtual !== "campanha"
        ? ladoAAtual.slice(1)
        : (modoAtual === "torre" && b instanceof Sobrevivencia ? ladoBAtual.slice(0, b.derrotados + 1) : ladoBAtual);
    registrarNoBestiario(progresso.bestiario, oponentes, venceuA, b.empatou());
    // Campanha: a vida que sobrou segue para o próximo nó
    let campanhaVencida = false;
    if (contexto === "campanha" && campanha) {
        const msgs = campanha.concluirCombate(ladoAAtual[0], venceuA);
        diarioCampanha.push(...msgs);
        linhas.unshift(...msgs.map(esc));
        if (campanha.venceu) {
            campanhaVencida = true;
            progresso.campanhasVencidas++;
            moedas += 80;
            linhas.unshift("🗺 Jornada completa! +80 moedas de bônus.");
        }
        desenharCampanha();
    }
    // Jornada: avança a etapa (ou fica para tentar de novo), recruta e dá o saque do chefe
    let atoVencido = null;
    if (contexto === "jornada" && jornada) {
        const r = jornada.concluirEtapa(venceuA);
        moedas += r.moedas;
        linhas.unshift(...r.mensagens.map(esc));
        if (r.atoVencido) {
            atoVencido = r.atoVencido;
            const livres = itensDaLoja().filter(i => !progresso.carteira.possui(i));
            const saque = livres.length ? sortear(livres) : null;
            if (saque && progresso.carteira.receber(saque))
                linhas.unshift(`🎁 Saque do chefe: ${esc(saque.nome)} (${saque.raridade}).`);
            if (r.recrutado)
                recrutar(r.recrutado, "jornada");
        }
        if (r.jornadaCompleta)
            progresso.campanhasVencidas++;
    }
    const dueloLendario = contexto === "duelo" && venceuA;
    // Desafio diário: guarda a melhor pontuação do dia
    let desafioVencido = false;
    if (contexto === "desafio" && desafioAtual) {
        const dano = ladoAAtual.reduce((s, p) => s + p.estatisticas.danoCausado, 0);
        const pontos = pontuarDesafio(venceuA, b.rodada, dano);
        const recorde = progresso.desafios[desafioAtual.data] ?? 0;
        progresso.desafios[desafioAtual.data] = Math.max(recorde, pontos);
        desafioVencido = venceuA;
        linhas.unshift(`📅 Desafio de ${desafioAtual.data}: ${pontos} pontos${pontos > recorde ? " (novo recorde do dia!)" : ` (recorde: ${recorde})`}.`);
        desenharDesafio();
    }
    const campeao = b instanceof Torneio ? b.campeao : null;
    if (campeao) {
        moedas += 20;
        linhas.unshift(`🏆 ${esc(campeao.nome)} venceu o torneio!`);
    }
    progresso.carteira.ganhar(moedas);
    linhas.unshift(`🪙 +${moedas} moedas`);
    elemento("recompensas").innerHTML = `<ul>${linhas.map(l => `<li>${l}</li>`).join("")}</ul>` +
        (contexto === "campanha" ? `<p><a href="#painel-campanha" class="botao-link">🗺 Voltar ao mapa da expedição</a></p>` : "") +
        (contexto === "jornada" ? `<p><a href="#jornada-ato" class="botao-link" data-voltar-jornada>🗺 Voltar à jornada</a></p>` : "");
    tocarSom(b.empatou() ? "derrota" : venceuA ? "vitoria" : "derrota");
    definirAmbiente("menu", 3);
    desenharEstatisticas();
    checarConquistas({
        modo: modoAtual, ladoA: ladoAAtual, ladoB: ladoBAtual, vencedores,
        controlada: ladoAAtual.some(p => b.controlado(p)), andaresVencidos: andares, campeao,
        ia: iaAtual, campanhaVencida, desafioVencido, hotseat: ladoBAtual.some(p => b.controlado(p)),
        dueloLendario, ...(contexto === "jornada" ? { modo: "jornada" } : {}),
    });
    if (atoVencido || contexto === "jornada")
        desenharJornada();
    desenharBestiario();
    guardar();
    desenharLista();
    desenharLoja();
    atualizarMoedas();
}
function checarConquistas(parcial) {
    const resumo = {
        modo: "", ladoA: [], ladoB: [], vencedores: [], controlada: false, andaresVencidos: 0, campeao: null,
        maiorNivel: Math.max(0, ...jogo.personagens.map(p => p.nivel)),
        itensEpicos: progresso.carteira.itens.filter(n => equipamentoPorNome(n)?.raridade === "épico").length,
        itensLendarios: progresso.carteira.itens.filter(n => equipamentoPorNome(n)?.raridade === "lendário").length,
        talentos: Math.max(0, ...jogo.personagens.map(p => p.talentos.length)),
        atosVencidos: jornada?.atosVencidos ?? 0,
        herois: jogo.personagens.length,
        contratou: progresso.contratou,
        itensComprados: progresso.carteira.itens.length,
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
function desenharEstatisticas() {
    if (!batalha)
        return;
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
function graficoVida(b) {
    // Na torre o gráfico mostra só o herói (os inimigos entram um de cada vez)
    const lista = modoAtual === "torre" ? participantes.slice(0, 1) : participantes.slice(0, CORES.length);
    const series = lista.map(p => ({ p, pontos: b.historicoVida(p).map(v => (v / p.vidaMaxima) * 100) }));
    const n = Math.max(2, ...series.map(s => s.pontos.length));
    const L = 520, A = 200, m = { e: 36, d: 12, t: 10, b: 26 };
    const x = (i) => m.e + (i / (n - 1)) * (L - m.e - m.d);
    const y = (v) => m.t + (1 - v / 100) * (A - m.t - m.b);
    const grade = [0, 50, 100].map(v => `<line x1="${m.e}" x2="${L - m.d}" y1="${y(v)}" y2="${y(v)}" class="grade"/><text x="${m.e - 6}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join("");
    const eixoX = `<text x="${m.e}" y="${A - 6}">início</text><text x="${L - m.d}" y="${A - 6}" text-anchor="end">rodada ${n - 1}</text>`;
    const linhas = series.map((s, i) => `<polyline fill="none" stroke="${CORES[i]}" stroke-width="2" points="${s.pontos.map((v, j) => `${x(j).toFixed(1)},${y(v).toFixed(1)}`).join(" ")}"><title>${esc(s.p.nome)}</title></polyline>`).join("");
    const legenda = series.map((s, i) => `<li><span style="background:${CORES[i]}"></span>${esc(s.p.nome)}</li>`).join("");
    return `<svg viewBox="0 0 ${L} ${A}" role="img" aria-label="Gráfico da vida de cada lutador por rodada">${grade}${eixoX}${linhas}</svg><ul class="legenda">${legenda}</ul>`;
}
// ---------- Loja, conquistas, simulador e vantagens ----------
function atualizarMoedas() {
    elemento("moedas").textContent = `🪙 ${progresso.carteira.moedas}`;
    desenharTaverna();
}
function desenharLoja() {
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
    const botao = evento.target.closest("button[data-comprar]");
    if (!botao)
        return;
    const item = equipamentoPorNome(botao.dataset.comprar);
    if (!item)
        return;
    try {
        progresso.carteira.comprar(item);
        tocarSom("moeda");
        mostrarToast(`Você comprou ${item.nome}`, "Equipe pelo cartão de um personagem.", "sucesso");
        guardar();
        checarConquistas({});
    }
    catch (e) {
        mostrarErro(e);
    }
    desenharLoja();
    desenharFusao();
    desenharLista();
    atualizarMoedas();
});
function desenharConquistas() {
    elemento("contagem-conquistas").textContent = `(${progresso.conquistas.size}/${CONQUISTAS.length})`;
    elemento("conquistas").innerHTML = CONQUISTAS.map(c => {
        const obtida = progresso.conquistas.has(c.id);
        return `<li class="${obtida ? "obtida" : "bloqueada"}"><span class="icone" aria-hidden="true">${obtida ? c.icone : icone("cadeado")}</span>
      <div><b>${esc(c.nome)}</b><small>${esc(c.descricao)}</small></div><span class="visualmente-oculto">${obtida ? "obtida" : "bloqueada"}</span></li>`;
    }).join("");
}
elemento("simular").addEventListener("click", () => {
    const botao = elemento("simular");
    botao.disabled = true;
    botao.textContent = "Simulando…";
    // deixa o navegador desenhar o "Simulando…" antes de travar com as contas
    setTimeout(() => {
        const inicio = performance.now();
        const { ranking, matriz } = simularBalanceamento(100);
        desenharMatriz(matriz);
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
function desenharVantagens() {
    elemento("vantagens").innerHTML = Object.entries(VANTAGENS)
        .map(([classe, alvos]) => `<li><b>${classe}</b> é forte contra ${alvos.join(" e ")}</li>`).join("") +
        `<li class="separador-lista">Sinergias (modo equipes):</li>` +
        sinergiasDe(Jogo.TIPOS).map(s => `<li>✦ <b>${s.nome}</b> (${s.classes.join(" + ")}): ${s.descricao}</li>`).join("");
}
// ---------- Campanha (roguelite) ----------
let visitados = new Set();
let descansou = false;
function heroiEscolhido() {
    const id = idsDoLado("a")[0];
    return elencoLivre().find(p => String(p.id) === id) ?? null;
}
function desenharCampanha() {
    const alvo = elemento("painel-campanha");
    const c = campanha;
    if (!c) {
        const h = heroiEscolhido();
        alvo.innerHTML = `<h3 class="subtitulo">Campanha</h3>
      <p class="ajuda">Escolha um herói (botão <b>Herói</b> no cartão) e atravesse ${CAMADAS} regiões até o chefe. A vida não volta entre as lutas; relíquias e ouro valem só nesta jornada. Se o herói cair, a jornada acaba (o herói cadastrado não é perdido). Jornadas completas: ${progresso.campanhasVencidas}.</p>
      <button type="button" class="primario largo" data-camp="comecar" ${h ? "" : "disabled"}>${h ? `Começar a jornada com ${esc(h.nome)}` : "Escolha um herói primeiro"}</button>`;
        return;
    }
    const opcoes = c.opcoes();
    const pct = Math.round((c.vida / c.vidaMaxima) * 100);
    const camadas = [];
    for (let k = 0; k < CAMADAS; k++) {
        const nos = c.mapa.filter(n => n.camada === k).map(n => {
            const pode = opcoes.includes(n);
            const estado = c.atual === n ? " atual" : visitados.has(n.id) ? " visitado" : "";
            return `<button type="button" class="no-mapa${estado}" data-no="${n.id}" ${pode ? "" : "disabled"} title="${n.tipo}${pode ? " (clique para ir)" : ""}" aria-label="${n.tipo}, região ${k + 1}${estado ? `, ${estado.trim()}` : ""}">${ICONES_NO[n.tipo]}</button>`;
        }).join("");
        camadas.push(`<li class="camada"><span class="visualmente-oculto">Região ${k + 1}</span>${nos}</li>`);
    }
    let acao = "";
    if (c.terminou) {
        acao = `<p class="resultado-campanha ${c.venceu ? "vitoria" : "derrota"}">${c.venceu ? "🏆 Jornada completa!" : "💀 A jornada terminou."} ${c.lutasVencidas} luta(s) vencida(s).</p>
      <button type="button" class="primario" data-camp="nova">Nova jornada</button>`;
    }
    else if (c.emCombate) {
        const inimigo = c.atual.tipo === "chefe" ? "o chefe" : c.atual.tipo === "elite" ? "uma elite" : "um inimigo";
        acao = `<p>Você encontrou ${inimigo}!</p><button type="button" class="primario" data-camp="lutar">⚔ Lutar</button>`;
    }
    else if (c.eventoAtual) {
        const ev = c.eventoAtual;
        acao = `<p><b>${esc(ev.titulo)}</b>: ${esc(ev.texto)}</p>` + ev.opcoes.map((o, i) => `<button type="button" class="secundario" data-evento="${i}">${esc(o.rotulo)}</button>`).join(" ");
    }
    else if (c.lojaAtual) {
        acao = `<p><b>Mercador de relíquias</b> (ouro: ${c.ouro})</p><div class="loja">` + c.lojaAtual.map(r => `<div class="item"><div><strong>${r.icone} ${esc(r.nome)}</strong></div><small>${esc(r.descricao)}</small>
        <button type="button" class="primario" data-reliquia="${r.id}" ${c.ouro < r.preco ? "disabled" : ""}>Comprar · ${r.preco} de ouro</button></div>`).join("") +
            `</div><button type="button" class="secundario" data-camp="sair-loja">Seguir viagem</button>`;
    }
    else if (c.atual?.tipo === "descanso" && !descansou) {
        acao = `<p>Uma fogueira acolhedora.</p><button type="button" class="primario" data-camp="descansar">🔥 Descansar (+40% de vida)</button>`;
    }
    else {
        acao = `<p class="ajuda">Escolha o próximo destino no mapa (os ícones claros).</p>`;
    }
    alvo.innerHTML = `<h3 class="subtitulo">Campanha de ${esc(c.heroi.nome)}</h3>
    <div class="status-campanha">
      <div class="barra" role="progressbar" aria-label="Vida na jornada" aria-valuemin="0" aria-valuemax="${c.vidaMaxima}" aria-valuenow="${c.vida}"><div style="width:${pct}%"></div></div>
      <span>❤ ${c.vida}/${c.vidaMaxima}</span><span>🪙 ${c.ouro} de ouro</span>
      <span>${c.reliquias.length ? c.reliquias.map(r => `<span class="chip" title="${esc(r.descricao)}">${r.icone} ${esc(r.nome)}</span>`).join(" ") : "Sem relíquias"}</span>
    </div>
    <ol class="mapa-campanha" aria-label="Mapa da jornada">${camadas.join("")}</ol>
    <p class="ajuda legenda-mapa">⚔ combate · 💀 elite (relíquia) · ❓ evento · 🛒 loja · 🔥 descanso · 👑 chefe</p>
    <div class="acao-campanha" aria-live="polite">${acao}</div>
    ${diarioCampanha.length ? `<ul class="diario">${diarioCampanha.slice(-4).map(m => `<li>${esc(m)}</li>`).join("")}</ul>` : ""}
    ${c.terminou ? "" : `<button type="button" class="link-perigo" data-camp="desistir">Desistir da jornada</button>`}`;
}
function lutarNaCampanha() {
    const c = campanha;
    if (!c)
        return;
    const heroi = c.heroi.clonar();
    const original = jogo.personagens.find(p => p.id === c.heroi.id);
    comecarLuta({
        modo: "duelo", ladoA: [heroi], ladoB: c.inimigos(), originais: new Map(original ? [[heroi, original]] : []),
        ia: valor("ia"), arena: valor("arena-escolha"), controlarA: elemento("controlar").checked,
        controlarB: false, personalidades: elemento("personalidades").checked,
        semente: novaSemente(), contexto: "campanha",
    });
}
elemento("painel-campanha").addEventListener("click", evento => {
    const alvo = evento.target;
    const botao = alvo.closest("button");
    if (!botao || botao.disabled)
        return;
    try {
        const acao = botao.dataset.camp;
        if (acao === "comecar" || acao === "nova") {
            const h = heroiEscolhido();
            if (!h) {
                mostrarToast("Escolha um herói", "Use o botão Herói no cartão de um personagem.");
                return;
            }
            campanha = new Campanha(h.clonar());
            visitados = new Set();
            diarioCampanha = [`${h.nome} parte em jornada.`];
        }
        else if (acao === "lutar") {
            lutarNaCampanha();
        }
        else if (acao === "descansar" && campanha) {
            diarioCampanha.push(campanha.descansar());
            descansou = true;
        }
        else if (acao === "sair-loja") {
            campanha?.sairDaLoja();
        }
        else if (acao === "desistir") {
            if (botao.dataset.confirmar !== "1") {
                botao.dataset.confirmar = "1";
                botao.textContent = "Clique de novo para desistir";
                return;
            }
            campanha = null;
        }
        else if (botao.dataset.no && campanha) {
            const no = campanha.entrar(Number(botao.dataset.no));
            visitados.add(no.id);
            descansou = false;
            tocarSom("clique");
        }
        else if (botao.dataset.evento && campanha) {
            diarioCampanha.push(campanha.resolverEvento(Number(botao.dataset.evento)));
        }
        else if (botao.dataset.reliquia && campanha) {
            const r = campanha.comprarReliquia(botao.dataset.reliquia);
            diarioCampanha.push(`Você comprou ${r.icone} ${r.nome}.`);
            tocarSom("cura");
        }
    }
    catch (e) {
        mostrarErro(e);
    }
    desenharCampanha();
});
// ---------- Jornada (modo principal) ----------
const COMANDAR_JORNADA = "cronicas-de-ferro:comandar-jornada";
function proximoId() {
    return Math.max(0, ...jogo.personagens.filter(p => p.id < 100).map(p => p.id)) + 1;
}
function atoAlcancado() {
    return jornada ? (jornada.concluida ? ATOS.length : jornada.numeroDoAto) : 1;
}
function botaoDoGrupo(p) {
    if (!jornada)
        return "";
    if (p.id === jornada.protagonista)
        return `<div class="escolher"><span class="selo-protagonista">★ Seu herói: sempre vai junto</span></div>`;
    const no = jornada.grupo.includes(p.id);
    return `<div class="escolher"><button type="button" class="escolha lado-a" data-grupo="${p.id}" aria-pressed="${no}">${no ? "✓ No grupo" : "Levar no grupo"}</button></div>`;
}
// Herói pronto entra no elenco (vindo da jornada ou da taverna)
function recrutar(h, origem) {
    if (jogo.personagens.some(p => p.id === h.id))
        return;
    convidados.delete(h.id);
    jogo.cadastrar(criarHeroiPronto(h));
    aparencias.set(h.id, h.visual);
    if (origem === "jornada") {
        tocarSom("talento");
        mostrarToast(`${h.nome} se junta a vocês!`, `${h.classe}, ${h.titulo}. Já pode ir no grupo.`, "sucesso");
    }
}
function formularioDeHeroi() {
    const opcoes = (campo) => Object.keys(OPCOES[campo]).map(o => `<option>${o}</option>`).join("");
    return `<section class="nova-jornada painel">
    <h3 class="lugar">Crie o seu herói</h3>
    <p class="ajuda">Ele abre a jornada e vai em toda luta. No caminho até o Devorador, outros heróis se juntam ao grupo.</p>
    <form id="nj-form" class="nj-form">
      <div class="editor-sprite">
        <img id="nj-previa" class="sprite grande" alt="Prévia do seu herói" src="">
        <button type="button" id="nj-sortear" class="secundario">Sortear visual</button>
      </div>
      <div class="grade-campos">
        <div class="campo"><label for="nj-nome">Nome</label><input id="nj-nome" type="text" required maxlength="18" pattern=".*\\S.*" placeholder="Ex.: Aelin"></div>
        <div class="campo"><label for="nj-classe">Classe</label><select id="nj-classe">${TIPOS.map(t => `<option>${t}</option>`).join("")}</select></div>
        ${CAMPOS.map(c => `<div class="campo"><label for="nj-${c}">${{ pele: "Pele", cabelo: "Cabelo", corCabelo: "Cor do cabelo", roupa: "Roupa", corRoupa: "Cor da roupa" }[c]}</label><select id="nj-${c}" data-aparencia="${c}">${opcoes(c)}</select></div>`).join("")}
      </div>
      <p id="nj-classe-info" class="ajuda"></p>
      <button type="submit" class="primario largo">Começar a jornada</button>
    </form>
  </section>`;
}
function aparenciaDaJornada() {
    const a = {};
    for (const c of CAMPOS)
        a[c] = valor(`nj-${c}`);
    return a;
}
function atualizarPreviaJornada() {
    const img = document.getElementById("nj-previa");
    if (!img)
        return;
    img.src = spriteURL(aparenciaDaJornada(), valor("nj-classe"));
    const amostra = criarPersonagem(valor("nj-classe"), 0, "x");
    elemento("nj-classe-info").textContent = `${amostra.classe}: vida ${amostra.vidaMaxima}, ataque ${amostra.ataque}. ${amostra.descricaoHabilidade}`;
}
function mapaDosAtos(j) {
    return `<ol class="mapa-atos" aria-label="Atos da jornada">${ATOS.map(a => {
        const estado = a.numero < j.numeroDoAto || j.concluida ? "vencido" : a.numero === j.numeroDoAto ? "atual" : "bloqueado";
        const chefe = a.chefe(-1);
        return `<li class="ato ${estado}" ${estado === "atual" ? `aria-current="step"` : ""}>
      <span class="ato-numero">Ato ${a.numero}</span>
      <img class="sprite" src="${spriteURL(aparenciaDe(-900 - a.numero), "Chefe")}" alt="">
      <b>${estado === "bloqueado" ? "???" : esc(a.nome)}</b>
      <small>${estado === "bloqueado" ? "Ainda não descoberto" : `${esc(a.regiao)} · ${esc(chefe.nome)}`}</small>
      <span class="visualmente-oculto">${{ vencido: "vencido", atual: "atual", bloqueado: "bloqueado" }[estado]}</span>
    </li>`;
    }).join("")}</ol>`;
}
function desenharJornada() {
    const alvo = document.getElementById("jornada-conteudo");
    if (!alvo)
        return;
    const j = jornada;
    if (!j) {
        alvo.innerHTML = formularioDeHeroi();
        atualizarPreviaJornada();
        return;
    }
    const ato = j.ato;
    const grupo = j.grupo.map(id => jogo.personagens.find(p => p.id === id)).filter((p) => !!p);
    const elenco = [...jogo.personagens].sort((a, b) => (a.id === j.protagonista ? -1 : b.id === j.protagonista ? 1 : 0));
    const comandar = localStorage.getItem(COMANDAR_JORNADA) !== "0";
    let painelAto;
    if (j.concluida) {
        painelAto = `<section id="jornada-ato" class="ato-atual concluida painel" tabindex="-1">
      <h3 class="lugar">A jornada está completa</h3>
      <p>O Devorador caiu e o mundo respira de novo. Seus heróis guardam cada nível que ganharam.</p>
      <p class="ajuda">Jornadas completas: ${progresso.campanhasVencidas}. Comece outra com o mesmo herói (os inimigos continuam do tamanho de antes; o seu grupo, não).</p>
      <button type="button" class="primario" data-jornada="recomecar">Nova jornada com o mesmo grupo</button>
    </section>`;
    }
    else {
        const inimigos = j.inimigos();
        const chefe = j.noChefe ? inimigos[0] : null;
        const recruta = HEROIS.find(h => h.origem.tipo === "jornada" && h.origem.ato === ato.numero);
        const etapas = ETAPAS.map((nome, i) => `<li class="${i < j.etapa ? "feita" : i === j.etapa ? "atual" : ""}">${i === ETAPAS.length - 1 ? "👑 " : ""}${nome}</li>`).join("");
        painelAto = `<section id="jornada-ato" class="ato-atual painel" tabindex="-1">
      <p class="ato-regiao">Ato ${ato.numero} · ${esc(ato.regiao)} · arena ${esc(arenaPorChave(ato.arena).nome)}</p>
      <h3 class="lugar">${esc(ato.nome)}</h3>
      <p>${esc(ato.descricao)}</p>
      <ol class="etapas" aria-label="Etapas do ato">${etapas}</ol>
      <div class="proxima-luta">
        <h4 class="subtitulo">${chefe ? `Chefe: ${esc(chefe.nome)}, ${esc(chefe.titulo)}` : `Próxima luta: ${j.nomeDaEtapa}`}</h4>
        <ul class="inimigos">${inimigos.map(p => `<li${p === chefe ? ` class="chefe"` : ""}><img class="sprite" src="${spriteURL(aparenciaDe(p.id), p.classe)}" alt=""><span><b>${esc(p.nome)}</b> ${p.classe} · Nv ${p.nivel}<small>Vida ${p.vidaMaxima} · Ataque ${p.ataque}</small></span></li>`).join("")}</ul>
        ${chefe ? `<p class="mecanica"><b>Como ele luta:</b> ${esc(chefe.descricaoHabilidade)} Na metade da vida, entra em fúria.</p>` : ""}
        ${recruta && chefe ? `<p class="ajuda">Ao vencer, <b>${esc(recruta.nome)}</b> (${recruta.classe}) se junta a vocês.</p>` : ""}
      </div>
      <label class="checar"><input type="checkbox" id="jornada-comandar" ${comandar ? "checked" : ""}> Eu comando o grupo (escolho as ações de cada turno)</label>
      <button type="button" class="primario largo" data-jornada="lutar">⚔ Enfrentar: ${chefe ? esc(chefe.nome) : j.nomeDaEtapa}</button>
    </section>`;
    }
    alvo.innerHTML = `${mapaDosAtos(j)}
    <div class="jornada-corpo">
      ${painelAto}
      <section class="grupo-jornada painel" aria-labelledby="t-grupo">
        <div class="cabecalho-lista">
          <h3 id="t-grupo" class="lugar">Seu grupo <span class="contagem">${grupo.length}/${TAMANHO_DO_GRUPO}</span></h3>
          <p class="ajuda">Escolha quem luta. Novos heróis chegam vencendo chefes ou na <a href="#vila/taverna">taverna da Vila</a>.</p>
        </div>
        <div id="jornada-grupo" class="cartoes">${elenco.map(p => cartao(p, true, true)).join("")}</div>
      </section>
    </div>`;
    alvo.querySelectorAll("#jornada-grupo .cartao").forEach(c => c.classList.toggle("em-a", j.grupo.includes(Number(c.dataset.id))));
}
function lutarNaJornada() {
    const j = jornada;
    if (!j)
        return;
    const ids = j.grupo.filter(id => jogo.personagens.some(p => p.id === id));
    j.definirGrupo(ids, jogo.personagens);
    const originaisDaLuta = new Map();
    const ladoA = ids.map(id => {
        const original = jogo.buscar(id);
        const copia = original.clonar();
        originaisDaLuta.set(copia, original);
        return copia;
    });
    const ato = j.ato;
    comecarLuta({
        modo: "equipes", ladoA, ladoB: j.inimigos(), originais: originaisDaLuta,
        ia: j.noChefe ? "dificil" : ato.numero >= 3 ? "oportunista" : "agressiva", arena: ato.arena,
        controlarA: localStorage.getItem(COMANDAR_JORNADA) !== "0", controlarB: false, personalidades: !j.noChefe && ato.numero >= 2,
        semente: novaSemente(), contexto: "jornada",
    });
}
const conteudoJornada = elemento("jornada-conteudo");
conteudoJornada.addEventListener("click", evento => {
    const alvo = evento.target;
    if (alvo.closest(".cartao") && !alvo.closest("[data-grupo]")) {
        cliqueNoCartao(evento);
        return;
    }
    const botao = alvo.closest("button");
    if (!botao || !jornada) {
        if (botao?.id === "nj-sortear") {
            for (const c of CAMPOS) {
                const s = elemento(`nj-${c}`);
                s.selectedIndex = Math.floor(Math.random() * s.options.length);
            }
            atualizarPreviaJornada();
        }
        return;
    }
    try {
        if (botao.dataset.grupo) {
            const id = Number(botao.dataset.grupo);
            const atual = jornada.grupo;
            jornada.definirGrupo(atual.includes(id) ? atual.filter(x => x !== id) : [...atual, id], jogo.personagens);
            guardar();
        }
        else if (botao.dataset.jornada === "lutar") {
            lutarNaJornada();
            return;
        }
        else if (botao.dataset.jornada === "recomecar") {
            const anterior = jornada;
            jornada = new Jornada(anterior.protagonista);
            jornada.definirGrupo(anterior.grupo.filter(id => jogo.personagens.some(p => p.id === id)), jogo.personagens);
            guardar();
        }
    }
    catch (e) {
        mostrarErro(e);
    }
    desenharJornada();
});
conteudoJornada.addEventListener("change", evento => {
    const alvo = evento.target;
    if (alvo.id === "jornada-comandar") {
        localStorage.setItem(COMANDAR_JORNADA, alvo.checked ? "1" : "0");
        return;
    }
    if (alvo.closest(".cartao")) {
        trocaNoCartao(evento);
        return;
    }
    if (alvo.id === "nj-classe" || alvo.dataset.aparencia)
        atualizarPreviaJornada();
});
conteudoJornada.addEventListener("submit", evento => {
    evento.preventDefault();
    try {
        const id = proximoId();
        const heroi = jogo.criar(valor("nj-classe"), id, valor("nj-nome").trim());
        aparencias.set(id, aparenciaDaJornada());
        jornada = new Jornada(heroi.id);
        guardar();
        tocarSom("iniciar");
        mostrarToast(`${heroi.nome} parte em jornada!`, "Ato 1: as Minas de Ferrobruto.", "sucesso");
        desenharJornada();
        desenharLista();
        desenharTaverna();
        document.getElementById("jornada-ato")?.focus();
    }
    catch (e) {
        mostrarErro(e);
    }
});
// ---------- Taverna (Vila) ----------
function desenharTaverna() {
    const ato = atoAlcancado();
    const cartaoHeroi = (h) => {
        const tem = jogo.personagens.some(p => p.id === h.id);
        const o = h.origem;
        let acao;
        if (tem)
            acao = `<span class="selo-protagonista">✓ No seu elenco</span>`;
        else if (o.tipo === "jornada")
            acao = `<span class="ajuda">Liberte no ato ${o.ato} da jornada</span>`;
        else if (o.aPartirDoAto > ato)
            acao = `<button type="button" class="secundario" disabled>Chega no ato ${o.aPartirDoAto}</button>`;
        else if (progresso.carteira.moedas < o.preco)
            acao = `<button type="button" class="secundario" disabled>Contratar · 🪙 ${o.preco}</button> <small class="falta-moeda">Faltam ${o.preco - progresso.carteira.moedas} moedas</small>`;
        else
            acao = `<button type="button" class="primario" data-contratar="${h.id}">Contratar · 🪙 ${o.preco}</button>`;
        const oculto = !tem && o.tipo === "jornada";
        return `<li class="recruta${tem ? " obtido" : ""}${oculto ? " oculto" : ""}">
      <img class="sprite" src="${spriteURL(h.visual, h.classe)}" alt="">
      <div><b>${oculto ? "???" : esc(h.nome)}</b> <span class="classe">${h.classe}</span> <span class="nivel">Nv&nbsp;${h.nivel}</span>
        <small class="titulo-heroi">${oculto ? "Alguém espera ser libertado." : esc(h.titulo)}</small>
        ${oculto ? "" : `<p>${esc(h.historia)}</p>`}
        ${acao}</div></li>`;
    };
    elemento("taverna").innerHTML = `<h3 class="subtitulo">Mercenários</h3><ul class="recrutas">${HEROIS.filter(h => h.origem.tipo === "taverna").map(cartaoHeroi).join("")}</ul>
    ${divisor()}
    <h3 class="subtitulo">Heróis da jornada</h3><ul class="recrutas">${HEROIS.filter(h => h.origem.tipo === "jornada").map(cartaoHeroi).join("")}</ul>`;
}
elemento("taverna").addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-contratar]");
    if (!botao)
        return;
    try {
        const h = heroiPronto(Number(botao.dataset.contratar));
        const p = contratar(h, progresso.carteira, jogo.personagens, atoAlcancado());
        convidados.delete(h.id);
        jogo.cadastrar(p);
        aparencias.set(h.id, h.visual);
        progresso.contratou = true;
        tocarSom("moeda");
        mostrarToast(`${h.nome} foi contratado!`, "Leve no grupo da jornada ou use nos modos livres.", "sucesso");
        guardar();
        checarConquistas({});
        atualizarMoedas();
        desenharTaverna();
        desenharLista();
    }
    catch (e) {
        mostrarErro(e);
    }
});
// ---------- Duelo de lendas ----------
const escolhasDuelo = { a: "classe:Guerreiro", b: "classe:Mago" };
function lutadorLendario(escolha, id) {
    const [tipo, valorEscolha] = escolha.split(":");
    const h = tipo === "heroi" ? heroiPronto(Number(valorEscolha)) : undefined;
    const p = criarPersonagem(h ? h.classe : valorEscolha, id, h ? h.nome : `${valorEscolha} lendário`);
    // No auge: nível máximo e o primeiro talento de cada nível
    p.definirProgresso(NIVEL_MAXIMO, 0, [3, 6, 9].map(n => opcoesDoNivel(n)[0].id));
    if (h)
        aparencias.set(id, h.visual);
    else
        aparencias.delete(id);
    return p;
}
function desenharDuelo() {
    const opcoes = (atual) => `<optgroup label="Classes">${TIPOS.map(t => `<option value="classe:${t}" ${atual === `classe:${t}` ? "selected" : ""}>${t}</option>`).join("")}</optgroup>
    <optgroup label="Heróis">${HEROIS.map(h => `<option value="heroi:${h.id}" ${atual === `heroi:${h.id}` ? "selected" : ""}>${esc(h.nome)} (${h.classe})</option>`).join("")}</optgroup>`;
    const lado = (l, id, rotulo) => {
        const p = lutadorLendario(escolhasDuelo[l], id);
        return `<div class="canto canto-${l}">
      <label for="duelo-${l}">${rotulo}</label>
      <img class="sprite grande" src="${spriteURL(aparenciaDe(id), p.classe)}" alt="">
      <select id="duelo-${l}" data-duelo="${l}">${opcoes(escolhasDuelo[l])}</select>
      <small>Nv ${p.nivel} · Vida ${p.vidaMaxima} · Ataque ${p.ataque}</small>
    </div>`;
    };
    elemento("painel-duelo").innerHTML = `<h3 class="subtitulo">Duelo de lendas</h3>
    <div class="placar duelo-lendas">${lado("a", -201, "Lutador 1")}<span class="versus" aria-hidden="true">VS</span>${lado("b", -202, "Lutador 2")}</div>
    <p class="ajuda">Todos no nível ${NIVEL_MAXIMO}, com os talentos de força, vampirismo e pele de ferro. Não muda o seu elenco nem a jornada.</p>
    <button type="button" class="primario largo" data-duelo="lutar">⚔ Duelar</button>`;
}
elemento("painel-duelo").addEventListener("change", evento => {
    const s = evento.target;
    if (s.dataset.duelo === "a" || s.dataset.duelo === "b") {
        escolhasDuelo[s.dataset.duelo] = s.value;
        desenharDuelo();
    }
});
elemento("painel-duelo").addEventListener("click", evento => {
    if (!evento.target.closest("[data-duelo=lutar]"))
        return;
    try {
        comecarLuta({
            modo: "duelo", ladoA: [lutadorLendario(escolhasDuelo.a, -201)], ladoB: [lutadorLendario(escolhasDuelo.b, -202)], originais: new Map(),
            ia: valor("ia"), arena: valor("arena-escolha"), controlarA: elemento("controlar").checked,
            controlarB: elemento("dois-jogadores").checked,
            personalidades: false, semente: novaSemente(), contexto: "duelo",
        });
    }
    catch (e) {
        mostrarErro(e);
    }
});
// ---------- Draft ----------
const NIVEL_GERADO = 3;
// Lutadores criados na hora (draft e desafio): IDs negativos não colidem com o cadastro
function gerarLutadores(tipos, base, sufixo) {
    return tipos.map((t, i) => {
        const p = criarPersonagem(t, base - i, `${t} ${sufixo}`);
        p.definirProgresso(NIVEL_GERADO, 0);
        return p;
    });
}
function draftHumano(lado) {
    return lado === 0 || elemento("dois-jogadores").checked;
}
// A IA escolhe sozinha enquanto for a vez dela
function avancarDraft() {
    while (draft && !draft.terminou && !draftHumano(draft.etapa.lado))
        draft.escolher(draft.sugestao());
}
function desenharDraft() {
    const alvo = elemento("painel-draft");
    const d = draft;
    if (!d) {
        alvo.innerHTML = `<h3 class="subtitulo">Draft</h3>
      <p class="ajuda">Cada lado bane uma classe e depois escolhe três, alternando (A, B, B, A, A, B). Uma classe banida ou escolhida não volta. Todos lutam no nível ${NIVEL_GERADO}, no modo equipes. Marque "2 jogadores" para o lado B também escolher.</p>
      <button type="button" class="primario largo" data-draft="comecar">Começar draft</button>`;
        return;
    }
    const lista = (rotulo, itens) => `<p><b>${rotulo}:</b> ${itens.length ? itens.map(c => `<span class="chip">${c}</span>`).join(" ") : "—"}</p>`;
    const etapa = d.etapa;
    const vez = etapa ? `${etapa.lado === 0 ? "Lado A" : "Lado B"} ${etapa.tipo === "ban" ? "bane" : "escolhe"}` : "Draft completo!";
    const botoes = etapa ? d.disponiveis().map(c => `<button type="button" class="${etapa.tipo === "ban" ? "secundario" : "primario"}" data-classe="${c}" title="Forte contra ${(VANTAGENS[c] ?? []).join(", ")}">${etapa.tipo === "ban" ? "🚫 " : ""}${c}</button>`).join("") : "";
    alvo.innerHTML = `<h3 class="subtitulo">Draft</h3>
    <div class="draft-lados">
      <div class="canto-a">${lista("Equipe A", d.picks[0])}${lista("Banidas por A", d.bans[0])}</div>
      <div class="canto-b">${lista("Equipe B", d.picks[1])}${lista("Banidas por B", d.bans[1])}</div>
    </div>
    <p class="vez-draft" aria-live="polite"><b>${vez}</b></p>
    <div class="classes-draft">${botoes}</div>
    ${d.terminou ? `<button type="button" class="primario largo" data-draft="lutar">⚔ Lutar!</button>` : ""}
    <button type="button" class="link-perigo" data-draft="cancelar">Recomeçar draft</button>`;
}
elemento("painel-draft").addEventListener("click", evento => {
    const botao = evento.target.closest("button");
    if (!botao)
        return;
    try {
        if (botao.dataset.draft === "comecar" || botao.dataset.draft === "cancelar") {
            draft = botao.dataset.draft === "comecar" ? new Draft() : null;
        }
        else if (botao.dataset.classe && draft) {
            draft.escolher(botao.dataset.classe);
            tocarSom("clique");
            avancarDraft();
        }
        else if (botao.dataset.draft === "lutar" && draft) {
            const [a, b] = draft.picks;
            comecarLuta({
                modo: "equipes", ladoA: gerarLutadores(a, -100, "(A)"), ladoB: gerarLutadores(b, -110, "(B)"), originais: new Map(),
                ia: valor("ia"), arena: valor("arena-escolha"), controlarA: elemento("controlar").checked,
                controlarB: elemento("dois-jogadores").checked,
                personalidades: elemento("personalidades").checked, semente: novaSemente(), contexto: "draft",
            });
            draft = null;
        }
    }
    catch (e) {
        mostrarErro(e);
    }
    desenharDraft();
});
// ---------- Desafio diário ----------
function desenharDesafio() {
    const d = desafioAtual = gerarDesafio(hoje());
    const recorde = progresso.desafios[d.data];
    const anteriores = Object.entries(progresso.desafios).filter(([data]) => data !== d.data).sort().reverse().slice(0, 5);
    const equipe = (tipos) => tipos.map(t => `<span class="chip">${t}</span>`).join(" ");
    elemento("painel-desafio").innerHTML = `<h3 class="subtitulo">Desafio de ${d.data}</h3>
    <p class="regra-dia"><span aria-hidden="true">${d.regra.icone}</span> <b>${esc(d.regra.nome)}</b>: ${esc(d.regra.descricao)}</p>
    <p><b>Sua equipe:</b> ${equipe(d.ladoA)}</p>
    <p><b>Inimigos:</b> ${equipe(d.ladoB)} · IA difícil · ${arenaPorChave(d.arena).nome} · nível ${d.nivel}</p>
    <p class="ajuda">Todo mundo recebe o mesmo desafio hoje, com a mesma sorte. Vitória vale 1000 pontos menos 10 por rodada. Você controla sua equipe.</p>
    <p>${recorde !== undefined ? `Seu recorde hoje: <b>${recorde}</b> pontos.` : "Você ainda não jogou hoje."}</p>
    <button type="button" class="primario largo" data-desafio="jogar">📅 Aceitar o desafio</button>
    ${anteriores.length ? `<details><summary>Dias anteriores</summary><ul>${anteriores.map(([data, pts]) => `<li>${data}: ${pts} pontos</li>`).join("")}</ul></details>` : ""}`;
}
elemento("painel-desafio").addEventListener("click", evento => {
    const botao = evento.target.closest("button[data-desafio]");
    if (!botao)
        return;
    const d = gerarDesafio(hoje());
    try {
        comecarLuta({
            modo: "equipes", ladoA: gerarLutadores(d.ladoA, -200, "(você)"), ladoB: gerarLutadores(d.ladoB, -210, "(rival)"), originais: new Map(),
            ia: "dificil", arena: d.arena, controlarA: true, controlarB: false, personalidades: false,
            semente: d.semente, contexto: "desafio", regra: d.regra,
        });
    }
    catch (e) {
        mostrarErro(e);
    }
});
// ---------- Forja, bestiário e combos ----------
function desenharFusao() {
    const itens = progresso.carteira.itens.map(n => equipamentoPorNome(n)).filter(i => i && (i.raridade === "raro" || i.raridade === "épico"));
    const lendarios = progresso.carteira.itens.map(n => equipamentoPorNome(n)).filter(i => i?.raridade === "lendário");
    elemento("fusao").innerHTML = (itens.length
        ? `<fieldset><legend class="visualmente-oculto">Itens para fundir</legend>${itens.map(i => `<label class="checar"><input type="checkbox" name="fundir" value="${esc(i.nome)}"> ${esc(i.nome)} <span class="chip">${i.raridade}</span></label>`).join("")}</fieldset>
       <button type="button" class="primario" id="fundir">🔨 Fundir selecionados</button>`
        : `<p class="ajuda">Compre itens raros ou épicos para poder fundir.</p>`) +
        (lendarios.length ? `<p><b>Lendários:</b> ${lendarios.map(i => `<span class="chip raridade-lendario" title="${esc(i.descricao())}">✨ ${esc(i.nome)}</span>`).join(" ")}</p>` : "");
}
elemento("fusao").addEventListener("click", evento => {
    if (!evento.target.closest("#fundir"))
        return;
    const nomes = [...elemento("fusao").querySelectorAll("input[name=fundir]:checked")].map(i => i.value);
    try {
        const novo = progresso.carteira.fundir(nomes);
        // os itens fundidos saem de quem os usava
        jogo.personagens.forEach(p => nomes.forEach(n => p.desequipar(n)));
        tocarSom("forja");
        mostrarToast(`A forja criou ${novo.nome}!`, `${novo.raridade}: ${novo.descricao()}`, "sucesso");
        guardar();
        checarConquistas({});
    }
    catch (e) {
        mostrarErro(e);
    }
    desenharFusao();
    desenharLoja();
    desenharLista();
});
function desenharBestiario() {
    const classes = [...Jogo.TIPOS, "Chefe"];
    const conhecidas = classes.filter(c => progresso.bestiario[c]);
    elemento("bestiario").innerHTML = `<p class="ajuda">${conhecidas.length}/${classes.length} classes enfrentadas.</p>
    <div class="tabela-rolagem"><table class="tabela-bestiario"><thead><tr><th scope="col">Classe</th><th scope="col">Lutas</th><th scope="col">Vitórias</th><th scope="col">Derrotas</th><th scope="col">Maior golpe dela</th></tr></thead><tbody>
    ${classes.map(c => {
        const r = progresso.bestiario[c];
        return r
            ? `<tr><th scope="row">${c}</th><td>${r.enfrentados}</td><td>${r.vitorias}</td><td>${r.derrotas}</td><td>${r.maiorGolpe}</td></tr>`
            : `<tr class="desconhecido"><th scope="row">???</th><td colspan="4">Ainda não enfrentada</td></tr>`;
    }).join("")}</tbody></table></div>`;
}
function desenharCombos() {
    elemento("combos").innerHTML = COMBOS.map(c => `<li>🔗 <b>${esc(c.nome)}</b> (${c.classe} + alvo com ${c.efeitoNoAlvo}): ${esc(c.descricao)}</li>`).join("");
}
// Mapa de calor: taxa de vitória da classe da linha contra a da coluna
function desenharMatriz(matriz) {
    const classes = Jogo.TIPOS;
    const cor = (v) => `hsl(${Math.round(v * 120)} 60% 45%)`;
    elemento("matriz").innerHTML = `<h4>Confronto direto (linha vence coluna)</h4><div class="tabela-rolagem"><table class="heatmap">
    <thead><tr><th scope="col"><span class="visualmente-oculto">Classe</span></th>${classes.map(c => `<th scope="col" title="${c}">${c.slice(0, 3)}</th>`).join("")}</tr></thead>
    <tbody>${classes.map(a => `<tr><th scope="row">${a}</th>${classes.map(b => a === b
        ? `<td class="vazio">—</td>`
        : `<td style="background:${cor(matriz[a][b])}" title="${a} vence ${b} em ${Math.round(matriz[a][b] * 100)}%">${Math.round(matriz[a][b] * 100)}</td>`).join("")}</tr>`).join("")}</tbody>
  </table></div>`;
}
// ---------- Exportar, importar e link ----------
elemento("exportar-save").addEventListener("click", () => {
    const blob = new Blob([exportarSave(jogo, progresso)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `cronicas-de-ferro-${hoje()}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
    mostrarToast("Progresso exportado", "Guarde o arquivo para importar em outro navegador.", "sucesso");
});
elemento("importar-save").addEventListener("change", async (evento) => {
    const input = evento.target;
    const arquivo = input.files?.[0];
    if (!arquivo)
        return;
    try {
        importarSave(await arquivo.text());
        location.reload();
    }
    catch (e) {
        mostrarErro(e);
    }
    input.value = "";
});
elemento("compartilhar").addEventListener("click", async () => {
    if (!batalha || !lutaAtual)
        return;
    lutaAtual.dec = batalha.decisoesGravadas;
    const url = `${location.origin}${location.pathname}#luta=${codificar(lutaAtual)}`;
    try {
        await navigator.clipboard.writeText(url);
        mostrarToast("Link copiado", batalha.terminou() ? "Quem abrir verá a mesma luta." : "O link refaz a luta até este ponto.", "sucesso");
    }
    catch {
        prompt("Copie o link da luta:", url);
    }
});
// Abre a luta de um link (#luta=...)
function abrirLinkDeLuta() {
    const m = location.hash.match(/^#luta=(.+)$/);
    if (!m)
        return;
    const luta = decodificar(m[1]);
    history.replaceState(null, "", location.pathname + location.search);
    if (!luta) {
        mostrarToast("Link de luta inválido", "O link pode estar incompleto.");
        return;
    }
    try {
        comecarLuta({
            modo: luta.modo, ladoA: luta.a.map(lutadorDe), ladoB: luta.b.map(lutadorDe), originais: new Map(),
            ia: luta.ia in ESTRATEGIAS ? luta.ia : "agressiva", arena: luta.arena, controlarA: luta.ctrlA, controlarB: luta.ctrlB,
            personalidades: luta.pers, semente: luta.semente, contexto: "link",
            regra: REGRAS.find(r => r.id === luta.regra), decisoes: luta.dec,
        });
        mostrarToast("Replay de um link", "A luta está sendo refeita exatamente como aconteceu.", "sucesso");
    }
    catch (e) {
        mostrarErro(e);
    }
}
// ---------- Eventos da interface ----------
const ajudas = {
    duelo: [`Duelo de lendas: qualquer classe ou herói, todos no nível máximo (${NIVEL_MAXIMO}), contra a IA ou outro jogador.`, "ID do lutador 1", "ID do lutador 2"],
    equipes: ["Duas equipes se enfrentam.", "IDs da equipe A (ex.: 1,2)", "IDs da equipe B (ex.: 3,4)"],
    sobrevivencia: ["Um herói enfrenta inimigos, um de cada vez, e recupera 20 de vida a cada vitória.", "ID do herói", "IDs dos inimigos (ex.: 2,3,4)"],
    campal: ["Todos contra todos: o último de pé vence. Escolha 3 ou mais lutadores.", "IDs dos lutadores (ex.: 1,2,3,4)", ""],
    torneio: ["Chave eliminatória: duelos um a um; quem vence volta com a vida cheia. Escolha 4 ou 8 lutadores.", "IDs da chave (ex.: 1,2,3,4)", ""],
    torre: [`Um herói sobe ${ANDARES_DA_TORRE} andares; a cada 5 há um chefe. Cada andar vencido rende moedas.`, "ID do herói", ""],
    campanha: ["Expedição roguelite: escolha caminhos num mapa, colete relíquias e enfrente o chefe sem recuperar a vida entre as lutas.", "ID do herói", ""],
    draft: ["Banam e escolham classes alternadamente; depois as equipes se enfrentam.", "", ""],
    desafio: ["Um desafio novo por dia, igual para todos, com uma regra maluca.", "", ""],
};
const MODOS_ESPECIAIS = ["duelo", "campanha", "draft", "desafio"];
function atualizarAjuda() {
    const modo = valor("modo");
    const [texto, a, b] = ajudas[modo];
    elemento("ajuda-modo").textContent = texto;
    elemento("lado-a").placeholder = a;
    elemento("lado-b").placeholder = b;
    elemento("rotulo-a").textContent = a.replace(/ \(ex\.:.*\)/, "");
    elemento("rotulo-b").textContent = b.replace(/ \(ex\.:.*\)/, "");
    elemento("campo-b").hidden = umLado(modo);
    elemento("placar-versus").hidden = umLado(modo);
    if (umLado(modo))
        elemento("lado-b").value = "";
    // Draft e desafio criam os próprios lutadores; a campanha só precisa do herói
    elemento("placar").hidden = modo === "draft" || modo === "desafio" || modo === "duelo";
    elemento("iniciar").hidden = MODOS_ESPECIAIS.includes(modo);
    elemento("campo-dois").hidden = !(["duelo", "equipes", "sobrevivencia", "draft"].includes(modo));
    elemento("dica-formacao").hidden = !["equipes", "draft", "desafio"].includes(modo);
    for (const m of MODOS_ESPECIAIS)
        elemento(`painel-${m}`).hidden = modo !== m;
    if (modo === "campanha")
        desenharCampanha();
    if (modo === "draft")
        desenharDraft();
    if (modo === "desafio")
        desenharDesafio();
    if (modo === "duelo")
        desenharDuelo();
}
// Botões dos cartões: lado, equipamentos e remoção (lista da arena e grupo da jornada)
function cliqueNoCartao(evento) {
    const alvo = evento.target;
    const verFicha = alvo.closest("button[data-ficha]");
    if (verFicha) {
        const painel = document.getElementById(`ficha-${verFicha.dataset.ficha}`);
        if (painel) {
            painel.hidden = !painel.hidden;
            verFicha.setAttribute("aria-expanded", String(!painel.hidden));
            verFicha.textContent = painel.hidden ? "Ver ficha completa" : "Esconder ficha";
        }
        return;
    }
    const talento = alvo.closest("button[data-talento]");
    if (talento) {
        try {
            const p = jogo.buscar(Number(talento.dataset.id));
            p.escolherTalento(talento.dataset.talento);
            tocarSom("talento");
            mostrarToast(`${p.nome} aprendeu ${talentoPorId(talento.dataset.talento)?.nome}`, "", "sucesso");
            guardar();
            checarConquistas({});
        }
        catch (e) {
            mostrarErro(e);
        }
        desenharLista();
        return;
    }
    const linha = alvo.closest("button[data-linha]");
    if (linha) {
        const p = jogo.buscar(Number(linha.dataset.linha));
        p.linha = p.linha === "tras" ? "frente" : "tras";
        guardar();
        desenharLista();
        return;
    }
    const desequipar = alvo.closest("button[data-desequipar]");
    if (desequipar) {
        jogo.buscar(Number(desequipar.dataset.id)).desequipar(desequipar.dataset.desequipar);
        guardar();
        desenharLista();
        return;
    }
    const remover = alvo.closest("button[data-remover]");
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
        for (const lado of ["a", "b"]) {
            elemento(`lado-${lado}`).value = idsDoLado(lado).filter(i => i !== String(id)).join(",");
        }
        desenharLista();
        mostrarToast(`${nome} foi removido`, "", "sucesso");
        return;
    }
    // Duelo e herói aceitam um só ID; um personagem não fica nos dois lados
    const botao = alvo.closest("button[data-lado]");
    if (!botao)
        return;
    const lado = botao.dataset.lado;
    const outro = lado === "a" ? "b" : "a";
    const id = botao.dataset.id;
    const campo = elemento(`lado-${lado}`);
    const modo = valor("modo");
    const unico = modo === "duelo" || ((modo === "sobrevivencia" || modo === "torre" || modo === "campanha") && lado === "a");
    const ids = idsDoLado(lado);
    if (ids.includes(id)) {
        campo.value = ids.filter(i => i !== id).join(",");
    }
    else {
        campo.value = unico ? id : [...ids, id].join(",");
        elemento(`lado-${outro}`).value = idsDoLado(outro).filter(i => i !== id).join(",");
    }
    desenharLista();
}
elemento("lista").addEventListener("click", cliqueNoCartao);
function trocaNoCartao(evento) {
    const select = evento.target.closest("select.equipar");
    if (!select || !select.value)
        return;
    try {
        jogo.buscar(Number(select.dataset.id)).equipar(equipamentoPorNome(select.value));
        guardar();
    }
    catch (e) {
        mostrarErro(e);
    }
    desenharLista();
}
elemento("lista").addEventListener("change", trocaNoCartao);
["lado-a", "lado-b"].forEach(id => elemento(id).addEventListener("input", desenharLista));
function aplicarTema(tema) {
    document.documentElement.dataset.tema = tema;
    localStorage.setItem("tema", tema);
    atualizarFundoCena();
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
        elemento("form-cadastro").querySelectorAll("#id, #nome").forEach(i => i.value = "");
    }
    catch (e) {
        mostrarErro(e);
    }
});
elemento("iniciar").addEventListener("click", iniciarBatalha);
elemento("rodada").addEventListener("click", () => {
    pararAuto();
    const b = batalha;
    if (b)
        jogarEAnimar(() => b.proximaRodada(), true);
});
elemento("fim").addEventListener("click", () => {
    pararAuto();
    const b = batalha;
    if (b)
        jogarEAnimar(() => b.lutarAteOFim(), false);
});
elemento("modo").addEventListener("change", () => { atualizarAjuda(); desenharLista(); });
function aparenciaEscolhida() {
    const a = {};
    for (const campo of CAMPOS)
        a[campo] = valor(`ap-${campo}`);
    return a;
}
function atualizarPrevia() {
    elemento("previa-sprite").src = spriteURL(aparenciaEscolhida(), valor("tipo"));
}
for (const campo of CAMPOS) {
    const select = elemento(`ap-${campo}`);
    select.innerHTML = Object.keys(OPCOES[campo]).map(o => `<option>${o}</option>`).join("");
    select.addEventListener("change", atualizarPrevia);
}
elemento("tipo").addEventListener("change", atualizarPrevia);
elemento("ap-sortear").addEventListener("click", () => {
    for (const campo of CAMPOS) {
        const select = elemento(`ap-${campo}`);
        select.selectedIndex = Math.floor(Math.random() * select.options.length);
    }
    atualizarPrevia();
});
// ---------- Som e progresso ----------
function atualizarBotoesSom() {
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
function atualizarAjudaArena() {
    elemento("ajuda-arena").textContent = `Arena: ${arenaPorChave(valor("arena-escolha")).descricao}`;
}
elemento("arena-escolha").addEventListener("change", atualizarAjudaArena);
elemento("tipo").innerHTML = Jogo.TIPOS.map(t => `<option>${t}</option>`).join("");
const salvo = carregar(jogo);
// Começo novo: sem personagens de exemplo; o primeiro herói nasce na jornada
if (salvo)
    progresso = salvo;
if (progresso.jornada && jogo.personagens.some(p => p.id === progresso.jornada.protagonista))
    jornada = Jornada.carregar(progresso.jornada);
iniciarAudioNoPrimeiroClique();
atualizarBotoesSom();
atualizarMoedas();
desenharLoja();
desenharFusao();
desenharBestiario();
desenharCombos();
desenharConquistas();
desenharVantagens();
atualizarAjudaArena();
atualizarAjuda();
atualizarPrevia();
desenharLista();
desenharTaverna();
abrirLinkDeLuta();
window.addEventListener("hashchange", abrirLinkDeLuta);
// Depois da luta: volta para a montagem sem perder a escalação
elemento("nova-batalha").addEventListener("click", () => {
    definirAmbiente("menu");
    pararAuto();
    elemento("arena").hidden = true;
    if (document.body.dataset.pagina === "jornada") {
        document.getElementById("jornada-ato")?.focus();
        document.getElementById("jornada-ato")?.scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
        return;
    }
    const montar = document.querySelector(".montar");
    montar?.scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
    elemento("iniciar").focus({ preventScroll: true });
});
// Opções que dependem umas das outras: o que não vale para a luta montada fica
// desligado, com o motivo dito ao lado, em vez de aceitar um ajuste que seria ignorado.
let controlarAntesDoDesafio = null;
function definirAtivo(campo, entrada, ativo) {
    entrada.disabled = !ativo;
    elemento(campo).classList.toggle("inativo", !ativo);
}
function mostrarMotivo(id, texto) {
    elemento(id).textContent = texto;
    elemento(id).hidden = !texto;
}
function sincronizarOpcoes() {
    const modo = valor("modo");
    const controlar = elemento("controlar");
    const dois = elemento("dois-jogadores");
    const pers = elemento("personalidades");
    const ia = elemento("ia");
    const arena = elemento("arena-escolha");
    const desafio = modo === "desafio";
    // Desafio diário: você sempre comanda, contra a IA difícil, na arena do dia
    if (desafio && controlarAntesDoDesafio === null) {
        controlarAntesDoDesafio = controlar.checked;
        controlar.checked = true;
    }
    if (!desafio && controlarAntesDoDesafio !== null) {
        controlar.checked = controlarAntesDoDesafio;
        controlarAntesDoDesafio = null;
    }
    definirAtivo("campo-controlar", controlar, !desafio);
    arena.disabled = desafio;
    arena.closest(".campo")?.classList.toggle("inativo", desafio);
    // "2 jogadores": exige o lado A no comando (no draft, o lado B pode ser só humano)
    const doisPossivel = !elemento("campo-dois").hidden && (controlar.checked || modo === "draft");
    if (!doisPossivel)
        dois.checked = false;
    definirAtivo("campo-dois", dois, doisPossivel);
    mostrarMotivo("motivo-jogadores", desafio ? "No desafio diário você sempre comanda o lado A."
        : !elemento("campo-dois").hidden && !doisPossivel ? "Para jogar a dois, marque primeiro que você controla o lado A." : "");
    // Sem nenhum lutador da IA, nada no grupo da IA vale
    const semIA = desafio || (dois.checked && controlar.checked);
    if (semIA)
        pers.checked = false;
    definirAtivo("campo-personalidades", pers, !semIA);
    definirAtivo("campo-ia", ia, !semIA && !pers.checked);
    elemento("grupo-ia").classList.toggle("inativo", semIA);
    mostrarMotivo("motivo-ia", desafio ? "O desafio diário usa sempre a IA difícil."
        : semIA ? "Com 2 jogadores, ninguém é controlado pela IA."
            : pers.checked ? "Cada inimigo sorteia o próprio comportamento; desmarque para escolher um só." : "");
}
for (const id of ["controlar", "dois-jogadores", "personalidades", "modo"])
    elemento(id).addEventListener("change", sincronizarOpcoes);
sincronizarOpcoes();
