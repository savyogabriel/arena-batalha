let gravacao = null;
let profundidade = 0; // evita anotar a mesma ação duas vezes (habilidade que chama atacar)
const observados = new WeakSet();
export function observar(p) {
    if (observados.has(p))
        return;
    observados.add(p);
    const atacar = p.atacar.bind(p);
    const usarHabilidade = p.usarHabilidade.bind(p);
    const receberDano = p.receberDano.bind(p);
    const curar = p.curar.bind(p);
    const acao = (alvo, especial, executar) => {
        if (gravacao && profundidade === 0)
            gravacao.push({ tipo: "acao", autor: p, alvo, especial });
        profundidade++;
        try {
            return executar();
        }
        finally {
            profundidade--;
        }
    };
    p.atacar = alvo => acao(alvo, false, () => atacar(alvo));
    p.usarHabilidade = alvo => acao(alvo, true, () => usarHabilidade(alvo));
    p.receberDano = dano => {
        const valor = receberDano(dano);
        gravacao?.push({ tipo: "dano", alvo: p, valor, vivo: p.estaVivo() });
        return valor;
    };
    p.curar = quantia => {
        const valor = curar(quantia);
        gravacao?.push({ tipo: "cura", alvo: p, valor });
        return valor;
    };
}
export function gravar(executar) {
    const eventos = [];
    gravacao = eventos;
    profundidade = 0;
    try {
        return { resultado: executar(), eventos };
    }
    finally {
        gravacao = null;
    }
}
