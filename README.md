# Arena de Batalha 2.0

## Identificação

| Integrante | GitHub | Responsabilidade |
|---|---|---|
| Sávyo Gabriel | [savyogabriel](https://github.com/savyogabriel) | Todas (trabalho individual) |

## Descrição

Jogo de batalha em fantasia medieval, feito em TypeScript, HTML e CSS. O jogador cadastra personagens,
escolhe um modo de batalha e acompanha a luta rodada a rodada. Em cada rodada o sistema decide a ação de
cada personagem: usa a habilidade especial quando há energia e, se não houver, faz um ataque normal
(que recupera 10 de energia).

## Funcionalidades

### Personagens

| Classe | Vida | Ataque | Comportamento |
|---|---|---|---|
| Guerreiro | 120 | 15 | Defesa 5 reduz todo dano recebido. Habilidade: golpe pesado (1,5x). |
| Mago | 80 | 10 | Habilidade: bola de fogo (3x), custa 20 de energia. |
| Arqueiro (novo) | 90 | 14 | 30% de chance de crítico no ataque normal. Habilidade: chuva de flechas (2x). |
| Vampiro (novo) | 100 | 12 | Recupera metade do dano que causa, sem passar da vida máxima. |
| Ninja (novo) | 85 | 13 | 25% de chance de desviar de qualquer dano. Habilidade: ataca duas vezes. |
| Curandeiro (novo) | 90 | 8 | Habilidade usada em um aliado: cura 30 de vida. |

Todo personagem começa com 30 de energia.

### Modos de batalha

- **Duelo**: dois personagens lutam entre si.
- **Equipes**: dois grupos se enfrentam; o Curandeiro cura o aliado mais ferido.
- **Sobrevivência**: um herói enfrenta os inimigos um de cada vez e recupera 20 de vida a cada vitória.

### Exceções personalizadas (`src/modelo/Erros.ts`)

`JogadorDuplicadoError`, `JogadorNaoEncontradoError`, `JogadorDerrotadoError`,
`EnergiaInsuficienteError` e `BatalhaInvalidaError`. Todas são capturadas com `try/catch` na interface
e mostradas em uma faixa vermelha no topo da página.

## Diferenciais criativos

- Sistema de energia: atacar recarrega, a habilidade gasta.
- Habilidade que atua em aliado (Curandeiro), não só em inimigo.
- A arena mostra barra de vida, energia e o histórico de cada rodada.

## Novidades da versão 3

- **Defender**: nova ação da IA; recebe metade do dano até o próximo turno e ganha +15 de energia.
- **Efeitos de status** (`Efeitos.ts`, classe abstrata `Efeito`): Veneno, Queimadura, Atordoado e Escudo.
- **Equipamentos** (`Equipamento.ts`, interface `Equipavel`): até 2 por personagem.
- **Novas classes**: Paladino (escudo divino em aliado) e Necromante (maldição com veneno e roubo de energia).
- **IA por estratégia** (padrão Strategy, `Estrategias.ts`): Agressiva, Defensiva e Aleatória. A Aleatória não confere a energia: quando tenta a habilidade sem energia, a batalha captura o `EnergiaInsuficienteError` e o personagem perde a vez (aparece em vermelho no registro).
- **Ficha** completa ao passar o mouse sobre um cartão.

## Diagrama de classes

```mermaid
classDiagram
    class Personagem {
        -_id: number
        -_nome: string
        -_vida: number
        -_vidaMaxima: number
        -_ataque: number
        -_energia: number
        +atacar(alvo) string
        +usarHabilidade(alvo) string
        #efeitoHabilidade(alvo) string
        +receberDano(dano) number
        +curar(valor) number
        +restaurar()
        +estaVivo() boolean
    }
    Personagem <|-- Guerreiro
    Personagem <|-- Mago
    Personagem <|-- Arqueiro
    Personagem <|-- Vampiro
    Personagem <|-- Ninja
    Personagem <|-- Curandeiro

    class Jogo {
        -_personagens: Personagem[]
        +criar(tipo, id, nome) Personagem
        +cadastrar(personagem)
        +buscar(id) Personagem
        +buscarVarios(ids) Personagem[]
    }
    Jogo o-- Personagem

    class Batalha {
        <<abstract>>
        -_log: string[]
        -_rodada: number
        #lados() Personagem[][]
        +proximaRodada() string[]
        +lutarAteOFim() string[]
        +terminou() boolean
        +vencedores() Personagem[]
        #agir(p, aliados, inimigos) string
    }
    Batalha <|-- Duelo
    Batalha <|-- BatalhaEquipes
    Batalha <|-- Sobrevivencia
    Batalha --> Personagem

    Error <|-- JogadorDuplicadoError
    Error <|-- JogadorNaoEncontradoError
    Error <|-- JogadorDerrotadoError
    Error <|-- EnergiaInsuficienteError
    Error <|-- BatalhaInvalidaError
```

As regras de negócio ficam em `src/modelo/`; a interface fica só em `src/ui/app.ts`.

## Contribuições

Trabalho feito individualmente por Sávyo Gabriel ([savyogabriel](https://github.com/savyogabriel)).

| Área | Principais entregas | Arquivos |
|---|---|---|
| Arquitetura | Classe `Personagem` com energia e habilidade especial; classe abstrata `Batalha` | `src/modelo/Personagem.ts`, `src/modelo/batalhas/Batalha.ts` |
| Mecânicas | Arqueiro, Vampiro, Ninja, Curandeiro; modos Duelo, Equipes e Sobrevivência | `src/modelo/`, `src/modelo/batalhas/` |
| Interface | Cadastro, lista de personagens e arena de batalha | `index.html`, `style.css`, `src/ui/app.ts` |
| Qualidade | Exceções personalizadas, testes e publicação | `src/modelo/Erros.ts`, `testes/testes.ts` |

## Utilização de IA

| Prompt utilizado | Resultado e validação |
|---|---|
| Implemente o modo Sobrevivência considerando nossa classe `Batalha`. | Ao rodar a batalha, a rodada terminava com "Fim!" logo após o primeiro inimigo cair. A regra de fim foi sobrescrita (`terminou` e `vencedores`) para considerar todos os inimigos. |
| Identifique possíveis erros nesta regra de escolha de inimigos. | Foi identificado que `lados()` cria listas novas na Sobrevivência, então o herói era contado como inimigo de si mesmo. A lista de lados passou a ser recebida como parâmetro e o teste de Sobrevivência confirmou a correção. |

## Execução

Pré-requisito: Node.js 18 ou superior.

```bash
npm install
npm start        # compila e abre em http://localhost:3000
npm test         # compila e roda os testes
```

### Testes (`testes/testes.ts`)

Resultado esperado: todas as linhas com ✅ e a mensagem `Todos os testes passaram!`.

| Cenário | Resultado esperado |
|---|---|
| Cadastrar ID repetido | `JogadorDuplicadoError` |
| Buscar ID inexistente | `JogadorNaoEncontradoError` |
| Personagem derrotado ataca | `JogadorDerrotadoError` |
| Mago usa a habilidade duas vezes com 30 de energia | `EnergiaInsuficienteError` |
| Duelo consigo mesmo | `BatalhaInvalidaError` |
| Guerreiro recebe 20 de dano | vida 105 (defesa 5) |
| Vampiro com 80 de vida ataca | vida 86, nunca acima do máximo |
| Arqueiro com 100% de crítico | Mago fica com 52 de vida |
| Ninja com 100% de esquiva | não perde vida |
| Curandeiro cura aliado | aliado volta a 100 de vida |
| Duelo até o fim | termina com um vencedor |
| Sobrevivência: Vampiro x 2 Magos | o herói vence os dois |

## Publicação

https://savyogabriel.github.io/arena-batalha/

O JavaScript compilado (`dist/`) fica no repositório para o GitHub Pages servir a página.
Depois de alterar o código, rode `npm run build` antes do commit.
