import { Personagem } from "../Personagem.js";

export abstract class Batalha {
  private _log: string[] = [];
  private _rodada: number = 0;

  constructor(participantes: Personagem[]) {
    participantes.forEach(p => p.restaurar());
  }

  get log(): string[] { return this._log; }
  get rodada(): number { return this._rodada; }

  abstract get nome(): string;
  // Os lados que estão lutando agora
  protected abstract lados(): Personagem[][];

  terminou(): boolean {
    return this.lados().filter(lado => this.vivos(lado).length > 0).length < 2;
  }

  vencedores(): Personagem[] {
    if (!this.terminou()) return [];
    const lado = this.lados().find(l => this.vivos(l).length > 0);
    return lado ? this.vivos(lado) : [];
  }

  proximaRodada(): string[] {
    if (this.terminou()) return [];
    this._rodada++;
    const mensagens = [`--- Rodada ${this._rodada} ---`];
    const lados = this.lados();
    for (const aliados of lados) {
      for (const personagem of aliados) {
        if (!personagem.estaVivo() || this.terminou()) continue;
        const inimigos = this.inimigosDe(lados, aliados);
        if (this.vivos(inimigos).length === 0) continue;
        mensagens.push(this.agir(personagem, aliados, inimigos));
      }
    }
    if (this.terminou()) {
      mensagens.push(`Fim! Vencedor(es): ${this.vencedores().map(p => p.nome).join(", ")}`);
    }
    this._log.push(...mensagens);
    return mensagens;
  }

  lutarAteOFim(): string[] {
    const mensagens: string[] = [];
    while (!this.terminou() && this._rodada < 100) {
      mensagens.push(...this.proximaRodada());
    }
    return mensagens;
  }

  // O sistema decide a ação: usa a habilidade quando tem energia, senão ataca
  protected agir(p: Personagem, aliados: Personagem[], inimigos: Personagem[]): string {
    const alvo = this.maisFraco(this.vivos(inimigos));
    const temEnergia = p.energia >= p.custoHabilidade;

    if (p.habilidadeEmAliado) {
      const ferido = this.maisFraco(this.vivos(aliados));
      if (temEnergia && ferido.vida < ferido.vidaMaxima * 0.7) {
        return p.usarHabilidade(ferido);
      }
      return p.atacar(alvo);
    }
    return temEnergia ? p.usarHabilidade(alvo) : p.atacar(alvo);
  }

  protected vivos(lista: Personagem[]): Personagem[] {
    return lista.filter(p => p.estaVivo());
  }

  // Junta os personagens de todos os outros lados
  private inimigosDe(lados: Personagem[][], aliados: Personagem[]): Personagem[] {
    const inimigos: Personagem[] = [];
    for (const lado of lados) {
      if (lado !== aliados) {
        inimigos.push(...lado);
      }
    }
    return inimigos;
  }

  // Escolhe o personagem com menos vida
  private maisFraco(lista: Personagem[]): Personagem {
    let escolhido = lista[0];
    for (const p of lista) {
      if (p.vida < escolhido.vida) {
        escolhido = p;
      }
    }
    return escolhido;
  }
}
