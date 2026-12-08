export class JogadorDuplicadoError extends Error {
  constructor(id: number) {
    super(`Já existe um personagem com o ID ${id}.`);
    this.name = "JogadorDuplicadoError";
  }
}

export class JogadorNaoEncontradoError extends Error {
  constructor(id: number) {
    super(`Personagem com ID ${id} não encontrado.`);
    this.name = "JogadorNaoEncontradoError";
  }
}

export class JogadorDerrotadoError extends Error {
  constructor(nome: string) {
    super(`${nome} está derrotado e não pode agir.`);
    this.name = "JogadorDerrotadoError";
  }
}

export class EnergiaInsuficienteError extends Error {
  constructor(nome: string, custo: number) {
    super(`${nome} precisa de ${custo} de energia para usar a habilidade.`);
    this.name = "EnergiaInsuficienteError";
  }
}

export class BatalhaInvalidaError extends Error {
  constructor(motivo: string) {
    super(`Batalha inválida: ${motivo}`);
    this.name = "BatalhaInvalidaError";
  }
}

export class CadastroInvalidoError extends Error {
  constructor(motivo: string) {
    super(motivo);
    this.name = "CadastroInvalidoError";
  }
}

export class EquipamentoInvalidoError extends Error {
  constructor(motivo: string) {
    super(motivo);
    this.name = "EquipamentoInvalidoError";
  }
}

export class SaldoInsuficienteError extends Error {
  constructor(preco: number, saldo: number) {
    super(`O item custa ${preco} moedas e você tem ${saldo}.`);
    this.name = "SaldoInsuficienteError";
  }
}

export class HabilidadeBloqueadaError extends Error {
  constructor(nome: string) {
    super(`${nome} está silenciado e não pode usar a habilidade.`);
    this.name = "HabilidadeBloqueadaError";
  }
}

export class UltimateIndisponivelError extends Error {
  constructor(nome: string) {
    super(`A ultimate de ${nome} ainda não está carregada (ou já foi usada nesta luta).`);
    this.name = "UltimateIndisponivelError";
  }
}

export class TalentoInvalidoError extends Error {
  constructor(motivo: string) {
    super(`Talento inválido: ${motivo}`);
    this.name = "TalentoInvalidoError";
  }
}

export class DraftInvalidoError extends Error {
  constructor(motivo: string) {
    super(`Draft inválido: ${motivo}`);
    this.name = "DraftInvalidoError";
  }
}

export class CampanhaInvalidaError extends Error {
  constructor(motivo: string) {
    super(`Campanha: ${motivo}`);
    this.name = "CampanhaInvalidaError";
  }
}

export class FusaoInvalidaError extends Error {
  constructor(motivo: string) {
    super(`Fusão inválida: ${motivo}`);
    this.name = "FusaoInvalidaError";
  }
}

export class SaveInvalidoError extends Error {
  constructor(motivo: string) {
    super(`Arquivo de progresso inválido: ${motivo}`);
    this.name = "SaveInvalidoError";
  }
}

export class GrupoInvalidoError extends Error {
  constructor(motivo: string) {
    super(`Grupo inválido: ${motivo}`);
    this.name = "GrupoInvalidoError";
  }
}

export class RecrutamentoInvalidoError extends Error {
  constructor(motivo: string) {
    super(`Recrutamento: ${motivo}`);
    this.name = "RecrutamentoInvalidoError";
  }
}

export class JornadaInvalidaError extends Error {
  constructor(motivo: string) {
    super(`Jornada: ${motivo}`);
    this.name = "JornadaInvalidaError";
  }
}
