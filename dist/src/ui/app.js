import { Jogo } from "../modelo/Jogo.js";
import { Duelo } from "../modelo/batalhas/Duelo.js";
import { BatalhaEquipes } from "../modelo/batalhas/BatalhaEquipes.js";
import { Sobrevivencia } from "../modelo/batalhas/Sobrevivencia.js";
import { ESTRATEGIAS } from "../modelo/Estrategias.js";
import { EQUIPAMENTOS, MAX_EQUIPAMENTOS, equipamentoPorNome } from "../modelo/Equipamento.js";
import { JogadorDuplicadoError, JogadorNaoEncontradoError, JogadorDerrotadoError, EnergiaInsuficienteError, BatalhaInvalidaError, EquipamentoInvalidoError, CadastroInvalidoError, } from "../modelo/Erros.js";
import { OPCOES, CAMPOS, aparencias, aparenciaDe, spriteURL } from "./sprites.js";
import { observar, gravar } from "./eventos.js";
import { montarCena, tocarCena, pularCena, sincronizarCena } from "./cena.js";
import { fotografar, animarDiferencas, destacarVencedores, animarEntrada } from "./animacoes.js";
// ---------- Estado ----------
const jogo = new Jogo();
let batalha = null;
let participantes = [];
let tamanhoLadoA = 0;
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
function ficha(p) {
    const lista = (itens) => itens.length ? itens.join(", ") : "nenhum";
    const efeitos = p.efeitos.map(e => `${e.icone} ${e.nome}: ${e.descricao}`);
    return `<div class="ficha" role="tooltip">
    <b>${esc(p.nome)}</b> · ${p.classe}
    <dl>
      <dt>Vida</dt><dd>${p.vida}/${p.vidaMaxima}</dd>
      <dt>Ataque</dt><dd>${p.ataque}</dd>
      <dt>Defesa</dt><dd>${p.defesa}</dd>
      <dt>Energia</dt><dd>${p.energia}/100</dd>
    </dl>
    <p><b>Equipamentos:</b> ${lista(p.equipamentos.map(e => `${e.nome} (${e.descricao()})`))}</p>
    <p><b>Efeitos:</b> ${lista(efeitos)}</p>
  </div>`;
}
function cartao(p, naLista = false) {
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
      <strong>${p.id > 0 ? `#${p.id} ` : ""}${esc(p.nome)}</strong> <span class="classe">${p.classe}</span>
      <div class="stats"><span>Vida ${p.vida}/${p.vidaMaxima}</span></div>
      <div class="barra" role="progressbar" aria-label="Vida" aria-valuemin="0" aria-valuemax="${p.vidaMaxima}" aria-valuenow="${p.vida}"><div style="width:${porcentagem}%"></div></div>
      <div class="stats"><span>Ataque ${p.ataque}</span>${p.defesa ? `<span>Defesa ${p.defesa}</span>` : ""}</div>
      ${miniBarra("Energia", p.energia, 100, "energia")}
      ${efeitos.length || equipamentos.length ? `<div class="chips">${[...efeitos, ...equipamentos].join("")}</div>` : ""}
      <small>${p.descricaoHabilidade} (custo ${p.custoHabilidade})</small>
      </div>
      ${ficha(p)}
      ${naLista ? botoesEscolha(p) + gerenciar(p) : ""}
    </div>`;
}
function gerenciar(p) {
    const livres = EQUIPAMENTOS.filter(e => !p.equipamentos.some(x => x.nome === e.nome));
    const cheio = p.equipamentos.length >= MAX_EQUIPAMENTOS;
    return `<div class="gerenciar">
    <select class="equipar" data-id="${p.id}" aria-label="Equipar ${esc(p.nome)}" ${cheio ? "disabled" : ""}>
      <option value="">${cheio ? `Máx. ${MAX_EQUIPAMENTOS} equipamentos` : "Equipar…"}</option>
      ${livres.map(e => `<option value="${esc(e.nome)}">${esc(e.nome)} (${e.descricao()})</option>`).join("")}
    </select>
    <button type="button" class="remover" data-remover="${p.id}" title="Remover ${esc(p.nome)} do cadastro">Remover</button>
  </div>`;
}
// Nome curto de cada lado conforme o modo, usado nos botões dos cartões
const papeis = {
    duelo: ["Lutador 1", "Lutador 2"],
    equipes: ["Equipe A", "Equipe B"],
    sobrevivencia: ["Herói", "Inimigo"],
};
function idsDoLado(lado) {
    return valor(`lado-${lado}`).split(",").map(t => t.trim()).filter(Boolean);
}
function botoesEscolha(p) {
    const [papelA, papelB] = papeis[valor("modo")];
    const botao = (lado, papel) => {
        const ativo = idsDoLado(lado).includes(String(p.id));
        return `<button type="button" class="escolha lado-${lado}" data-lado="${lado}" data-id="${p.id}" aria-pressed="${ativo}"
      title="${ativo ? `Tirar ${esc(p.nome)} de ${papel}` : `Colocar ${esc(p.nome)} como ${papel}`}">${ativo ? "✓ " : ""}${papel}</button>`;
    };
    return `<div class="escolher" role="group" aria-label="Escolher lado de ${esc(p.nome)}">
    <span>Lutar como</span>${botao("a", papelA)}${botao("b", papelB)}</div>`;
}
function desenharLista() {
    elemento("lista").innerHTML = jogo.personagens.map(p => cartao(p, true)).join("");
    const a = idsDoLado("a"), b = idsDoLado("b");
    elemento("lista").querySelectorAll(".cartao").forEach(c => {
        c.classList.toggle("em-a", a.includes(c.dataset.id));
        c.classList.toggle("em-b", b.includes(c.dataset.id));
    });
    desenharEscalacao("a", a);
    desenharEscalacao("b", b);
}
// Mostra no placar os sprites de quem já foi escolhido para cada lado
function desenharEscalacao(lado, ids) {
    const alvo = elemento(`escalacao-${lado}`);
    const escolhidos = ids.map(id => jogo.personagens.find(p => String(p.id) === id));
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
    const log = elemento("log");
    for (const msg of mensagens) {
        const item = document.createElement("li");
        item.textContent = msg.startsWith("---") ? msg.replace(/^-+\s*|\s*-+$/g, "") : msg;
        if (msg.startsWith("---"))
            item.className = "separador";
        if (msg.includes("sem energia"))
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
// Barras de vida no topo do palco, no estilo jogo de luta: lado A à esquerda, lado B espelhado
function desenharHud() {
    const linha = (p) => {
        const pct = Math.max(0, (p.vida / p.vidaMaxima) * 100);
        const critico = p.estaVivo() && pct <= 30 ? " critico" : "";
        return `<div class="hud-lutador${p.estaVivo() ? "" : " fora"}${critico}">
      <div class="hud-nome"><span>${esc(p.nome)}</span><span class="hud-numero">${p.vida}/${p.vidaMaxima}</span></div>
      <div class="hud-vida" role="progressbar" aria-label="Vida de ${esc(p.nome)}" aria-valuemin="0" aria-valuemax="${p.vidaMaxima}" aria-valuenow="${p.vida}"><div style="width:${pct}%"></div></div>
      <div class="hud-energia" title="Energia ${p.energia}/100"><div style="width:${p.energia}%"></div></div>
      ${statusHud(p)}
    </div>`;
    };
    const lado = (lista, classe) => `<div class="hud-lado ${classe}">${lista.map(linha).join("")}</div>`;
    elemento("hud").innerHTML =
        lado(participantes.slice(0, tamanhoLadoA), "hud-a") +
            `<div class="hud-centro" aria-hidden="true">VS</div>` +
            lado(participantes.slice(tamanhoLadoA), "hud-b");
}
function atualizarControles() {
    const parado = !batalha || batalha.terminou();
    elemento("rodada").disabled = parado;
    elemento("fim").disabled = parado;
}
// ---------- Fluxo da batalha ----------
function criarBatalha(modo, ladoA, ladoB) {
    if (modo === "duelo")
        return new Duelo(ladoA[0], ladoB[0]);
    if (modo === "equipes")
        return new BatalhaEquipes(ladoA, ladoB);
    return new Sobrevivencia(ladoA[0], ladoB);
}
function iniciarBatalha() {
    limparErro();
    try {
        // Lutam cópias: o cadastro não é afetado. O mesmo personagem vira a mesma cópia,
        // para as regras de batalha ainda detectarem personagem repetido.
        const copias = new Map();
        const copia = (p) => copias.get(p) ?? copias.set(p, p.clonar()).get(p);
        const ladoA = jogo.buscarVarios(valor("lado-a")).map(copia);
        const ladoB = jogo.buscarVarios(valor("lado-b")).map(copia);
        const nova = criarBatalha(valor("modo"), ladoA, ladoB);
        nova.estrategia = ESTRATEGIAS[valor("ia")]();
        finalizarCena();
        batalha = nova;
        participantes = [...ladoA, ...ladoB];
        tamanhoLadoA = ladoA.length;
        participantes.forEach(observar);
        montarCena(elemento("palco"), ladoA, ladoB);
        elemento("arena").hidden = false;
        elemento("titulo-arena").textContent = `Arena: ${nova.nome} · IA ${nova.estrategia.nome.toLowerCase()}`;
        elemento("resultado").textContent = "";
        elemento("log").innerHTML = "";
        desenharArena([]);
        animarEntrada(elemento("participantes"));
        atualizarControles();
        desenharLista();
        elemento("arena").scrollIntoView({ behavior: movimentoReduzido() ? "auto" : "smooth", block: "start" });
    }
    catch (e) {
        mostrarErro(e);
    }
}
function mostrarResultado(mensagens, antes) {
    if (!batalha)
        return;
    desenharArena(mensagens);
    animarDiferencas(elemento("participantes"), antes, participantes);
    sincronizarCena(participantes, batalha.vencedores());
    atualizarControles();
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
// ---------- Eventos da interface ----------
const ajudas = {
    duelo: ["Dois personagens lutam entre si.", "ID do lutador 1", "ID do lutador 2"],
    equipes: ["Duas equipes se enfrentam.", "IDs da equipe A (ex.: 1,2)", "IDs da equipe B (ex.: 3,4)"],
    sobrevivencia: ["Um herói enfrenta inimigos, um de cada vez, e recupera 20 de vida a cada vitória.", "ID do herói", "IDs dos inimigos (ex.: 2,3,4)"],
};
function atualizarAjuda() {
    const modo = valor("modo");
    const [texto, a, b] = ajudas[modo];
    elemento("ajuda-modo").textContent = texto;
    elemento("lado-a").placeholder = a;
    elemento("lado-b").placeholder = b;
    elemento("rotulo-a").textContent = a.replace(/ \(ex\.:.*\)/, "");
    elemento("rotulo-b").textContent = b.replace(/ \(ex\.:.*\)/, "");
}
// Botões dos cartões: lado, equipamentos e remoção
elemento("lista").addEventListener("click", evento => {
    const alvo = evento.target;
    const desequipar = alvo.closest("button[data-desequipar]");
    if (desequipar) {
        jogo.buscar(Number(desequipar.dataset.id)).desequipar(desequipar.dataset.desequipar);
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
    const unico = modo === "duelo" || (modo === "sobrevivencia" && lado === "a");
    const ids = idsDoLado(lado);
    if (ids.includes(id)) {
        campo.value = ids.filter(i => i !== id).join(",");
    }
    else {
        campo.value = unico ? id : [...ids, id].join(",");
        elemento(`lado-${outro}`).value = idsDoLado(outro).filter(i => i !== id).join(",");
    }
    desenharLista();
});
elemento("lista").addEventListener("change", evento => {
    const select = evento.target.closest("select.equipar");
    if (!select || !select.value)
        return;
    try {
        jogo.buscar(Number(select.dataset.id)).equipar(equipamentoPorNome(select.value));
    }
    catch (e) {
        mostrarErro(e);
    }
    desenharLista();
});
["lado-a", "lado-b"].forEach(id => elemento(id).addEventListener("input", desenharLista));
function aplicarTema(tema) {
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
        desenharLista();
        elemento("form-cadastro").querySelectorAll("#id, #nome").forEach(i => i.value = "");
    }
    catch (e) {
        mostrarErro(e);
    }
});
elemento("iniciar").addEventListener("click", iniciarBatalha);
elemento("rodada").addEventListener("click", () => {
    const b = batalha;
    if (b)
        jogarEAnimar(() => b.proximaRodada(), true);
});
elemento("fim").addEventListener("click", () => {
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
elemento("tipo").innerHTML = Jogo.TIPOS.map(t => `<option>${t}</option>`).join("");
// Personagens de exemplo
jogo.criar("Guerreiro", 1, "Thorin");
jogo.criar("Mago", 2, "Merlin");
jogo.criar("Arqueiro", 3, "Legolas");
jogo.criar("Vampiro", 4, "Drácula");
jogo.criar("Ninja", 5, "Hanzo");
jogo.criar("Curandeiro", 6, "Aurora");
jogo.criar("Paladino", 7, "Artur");
jogo.criar("Necromante", 8, "Morgana");
atualizarAjuda();
atualizarPrevia();
desenharLista();
