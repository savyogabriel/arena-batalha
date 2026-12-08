// Sons de interface por delegação: um clique em qualquer controle ganha um som
// conforme o que ele faz. Ações cujo som depende do resultado (comprar, forjar,
// talento, comandos da luta, campanha, draft) tocam o próprio som no app.ts.
import { tocarSom } from "./som.js";
// Quem já cuida do próprio som
const COM_SOM_PROPRIO = [
    "[data-comando]", "#cmd-arena", "[data-talento]", "[data-comprar]", "#fundir",
    "#painel-campanha button", "#painel-draft button", "#painel-desafio button",
    "#alternar-som", "[role=tab]", ".navegacao a", ".toast",
].join(",");
function somDoClique(el) {
    if (el.closest(COM_SOM_PROPRIO))
        return null;
    const b = el.closest("button, summary, label.botao-arquivo");
    if (!b)
        return null;
    if (b.tagName === "SUMMARY")
        return "abrir";
    if (b.matches("#iniciar"))
        return "iniciar";
    if (b.matches("[data-lado]"))
        return b.getAttribute("aria-pressed") === "true" ? "desmarcar" : "selecionar";
    if (b.matches("[data-remover], .link-perigo"))
        return "remover";
    if (b.matches("[data-desequipar]"))
        return "desmarcar";
    if (b.matches("#nova-batalha"))
        return "pagina";
    if (b.matches("[aria-pressed], [data-velocidade]"))
        return "alternar";
    if (b.disabled)
        return null;
    return "clique";
}
// Captura: ouve antes do handler do app mudar o estado (ex.: aria-pressed)
document.addEventListener("click", e => {
    const som = somDoClique(e.target);
    if (som)
        tocarSom(som);
}, true);
document.addEventListener("change", e => {
    const el = e.target;
    if (el.closest(COM_SOM_PROPRIO))
        return;
    if (el instanceof HTMLSelectElement)
        tocarSom(el.closest(".cartao") && el.value ? "equipar" : "alternar");
    else if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio"))
        tocarSom(el.checked ? "selecionar" : "desmarcar");
});
