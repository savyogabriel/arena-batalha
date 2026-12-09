import type { Personagem } from "./Personagem.js";
import { Atordoado, Silencio } from "./Efeitos.js";

// Combo: a habilidade de uma classe acerta um alvo que já carregava certo efeito
// (deixado por um aliado ou por ela mesma) e dispara um bônus.
export type Combo = {
  nome: string;
  classe: string;
  efeitoNoAlvo: string;
  descricao: string;
  disparar(autor: Personagem, alvo: Personagem): string;
};

export const COMBOS: Combo[] = [
  { nome: "Explosão tóxica", classe: "Mago", efeitoNoAlvo: "Veneno", descricao: "Bola de fogo em alvo envenenado: +15 de dano direto.",
    disparar: (_a, b) => `💥 Explosão tóxica! ${b.nome} perde mais ${b.perderVida(15)} de vida.` },
  { nome: "Tiro certeiro", classe: "Arqueiro", efeitoNoAlvo: "Lentidão", descricao: "Chuva de flechas em alvo lento: +12 de dano direto.",
    disparar: (_a, b) => `🎯 Tiro certeiro! ${b.nome} perde mais ${b.perderVida(12)} de vida.` },
  { nome: "Dilacerar", classe: "Guerreiro", efeitoNoAlvo: "Sangramento", descricao: "Golpe pesado em alvo sangrando: atordoa com certeza.",
    disparar: (_a, b) => { b.adicionarEfeito(new Atordoado()); return `🩸 Dilacerar! ${b.nome} ficou atordoado.`; } },
  { nome: "Cinzas", classe: "Ninja", efeitoNoAlvo: "Queimadura", descricao: "Sombra em alvo queimando: silencia por 2 turnos.",
    disparar: (_a, b) => { b.adicionarEfeito(new Silencio(2)); return `🌫 Cinzas! ${b.nome} foi silenciado.`; } },
  { nome: "Colheita", classe: "Necromante", efeitoNoAlvo: "Sangramento", descricao: "Maldição em alvo sangrando: o Necromante recupera 15 de vida.",
    disparar: (a, b) => `💀 Colheita! ${a.nome} recupera ${a.curar(15)} de vida de ${b.nome}.` },
  { nome: "Banquete", classe: "Vampiro", efeitoNoAlvo: "Atordoado", descricao: "Mordida em alvo atordoado: +20 de energia.",
    disparar: (a) => { a.recarregarEnergia(20); return `🧛 Banquete! ${a.nome} recupera 20 de energia.`; } },
  { nome: "Execução", classe: "Berserker", efeitoNoAlvo: "Atordoado", descricao: "Golpe sangrento em alvo atordoado: +18 de dano direto.",
    disparar: (_a, b) => `🪓 Execução! ${b.nome} perde mais ${b.perderVida(18)} de vida.` },
];

// Chamado depois da habilidade, com os efeitos que o alvo tinha antes dela
export function aplicarCombo(autor: Personagem, alvo: Personagem, efeitosAntes: string[]): string | null {
  if (!alvo.estaVivo()) return null;
  const combo = COMBOS.find(c => c.classe === autor.classe && efeitosAntes.includes(c.efeitoNoAlvo));
  return combo ? combo.disparar(autor, alvo) : null;
}
