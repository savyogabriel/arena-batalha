export function fotografar(participantes) {
    const retrato = new Map();
    for (const p of participantes) {
        retrato.set(p.id, { vida: p.vida, vivo: p.estaVivo() });
    }
    return retrato;
}
function movimentoReduzido() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function cartaoDe(container, id) {
    return container.querySelector(`.cartao[data-id="${id}"]`);
}
// Reinicia uma animação CSS mesmo que a classe já esteja no elemento
function tocar(el, classe) {
    el.classList.remove(classe);
    void el.offsetWidth;
    el.classList.add(classe);
    el.addEventListener("animationend", () => el.classList.remove(classe), { once: true });
}
// Também some junto com o cartão no próximo redesenho
function numeroFlutuante(cartao, texto, classe) {
    const numero = document.createElement("span");
    numero.className = `numero ${classe}`;
    numero.textContent = texto;
    cartao.appendChild(numero);
    const quadros = movimentoReduzido()
        ? [{ opacity: 1 }, { opacity: 0 }]
        : [
            { transform: "translate(-50%, 0)", opacity: 1 },
            { transform: "translate(-50%, -12px)", opacity: 1, offset: 0.6 },
            { transform: "translate(-50%, -24px)", opacity: 0 },
        ];
    numero.animate(quadros, { duration: 800, easing: "steps(6)" }).finished
        .catch(() => { })
        .finally(() => numero.remove());
}
// O HTML já tem a largura real; a barra parte da vida antiga até ela
function animarBarra(cartao, vidaAntes, vidaMaxima) {
    const barra = cartao.querySelector(".barra div");
    if (!barra || movimentoReduzido())
        return;
    const final = barra.style.width;
    barra.style.transition = "none";
    barra.style.width = `${(vidaAntes / vidaMaxima) * 100}%`;
    void barra.offsetWidth;
    barra.style.transition = "";
    barra.style.width = final;
}
export function animarDiferencas(container, antes, participantes) {
    for (const p of participantes) {
        const anterior = antes.get(p.id);
        const cartao = cartaoDe(container, p.id);
        if (!anterior || !cartao)
            continue;
        const diferenca = p.vida - anterior.vida;
        if (diferenca === 0)
            continue;
        animarBarra(cartao, anterior.vida, p.vidaMaxima);
        if (diferenca < 0) {
            numeroFlutuante(cartao, `${diferenca}`, "dano");
            tocar(cartao, "atingido");
        }
        else {
            numeroFlutuante(cartao, `+${diferenca}`, "cura");
            tocar(cartao, "curado");
        }
        if (anterior.vivo && !p.estaVivo()) {
            tocar(cartao, "caindo");
        }
    }
}
export function destacarVencedores(container, vencedores) {
    for (const p of vencedores) {
        cartaoDe(container, p.id)?.classList.add("vencedor");
    }
}
export function animarEntrada(container) {
    container.querySelectorAll(".cartao").forEach((cartao, i) => {
        cartao.style.animationDelay = `${i * 80}ms`;
        tocar(cartao, "entrando");
    });
}
