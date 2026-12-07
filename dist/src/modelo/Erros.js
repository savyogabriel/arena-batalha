export class JogadorDuplicadoError extends Error {
    constructor(id) {
        super(`Já existe um personagem com o ID ${id}.`);
        this.name = "JogadorDuplicadoError";
    }
}
export class JogadorNaoEncontradoError extends Error {
    constructor(id) {
        super(`Personagem com ID ${id} não encontrado.`);
        this.name = "JogadorNaoEncontradoError";
    }
}
export class JogadorDerrotadoError extends Error {
    constructor(nome) {
        super(`${nome} está derrotado e não pode agir.`);
        this.name = "JogadorDerrotadoError";
    }
}
export class EnergiaInsuficienteError extends Error {
    constructor(nome, custo) {
        super(`${nome} precisa de ${custo} de energia para usar a habilidade.`);
        this.name = "EnergiaInsuficienteError";
    }
}
export class BatalhaInvalidaError extends Error {
    constructor(motivo) {
        super(`Batalha inválida: ${motivo}`);
        this.name = "BatalhaInvalidaError";
    }
}
export class CadastroInvalidoError extends Error {
    constructor(motivo) {
        super(motivo);
        this.name = "CadastroInvalidoError";
    }
}
export class EquipamentoInvalidoError extends Error {
    constructor(motivo) {
        super(motivo);
        this.name = "EquipamentoInvalidoError";
    }
}
