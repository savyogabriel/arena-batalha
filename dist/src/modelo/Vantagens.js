// Triângulos de vantagem entre classes: quem tem vantagem causa 25% a mais de dano
export const MULTIPLICADOR_VANTAGEM = 1.25;
export const VANTAGENS = {
    Guerreiro: ["Arqueiro", "Ninja", "Bardo"],
    Arqueiro: ["Mago", "Necromante"],
    Mago: ["Guerreiro", "Paladino", "Ilusionista"],
    Ninja: ["Mago", "Curandeiro"],
    Paladino: ["Vampiro", "Necromante", "Ilusionista"],
    Vampiro: ["Curandeiro", "Arqueiro"],
    Necromante: ["Guerreiro", "Paladino"],
    Curandeiro: ["Vampiro"],
    Bardo: ["Ninja", "Arqueiro"],
    Berserker: ["Paladino", "Curandeiro"],
    Ilusionista: ["Guerreiro", "Berserker"],
};
export function temVantagem(atacante, alvo) {
    return (VANTAGENS[atacante] ?? []).includes(alvo);
}
export function multiplicadorVantagem(atacante, alvo) {
    return temVantagem(atacante, alvo) ? MULTIPLICADOR_VANTAGEM : 1;
}
