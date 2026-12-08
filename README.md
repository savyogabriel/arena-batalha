<p align="center">
  <img src="docs/banner.svg" alt="Arena de Batalha — banner animado em pixel art" width="100%">
</p>

<p align="center">
  <a href="https://savyogabriel.github.io/arena-batalha/"><img src="https://img.shields.io/badge/%E2%96%B6%20JOGAR-AGORA-f0b847?style=for-the-badge&labelColor=15121f" alt="Jogar agora"></a>
  <img src="https://img.shields.io/badge/TypeScript-2f6fd6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=15121f" alt="TypeScript">
  <img src="https://img.shields.io/badge/HTML%20%2B%20CSS-c8362b?style=for-the-badge&logo=html5&logoColor=white&labelColor=15121f" alt="HTML e CSS">
  <img src="https://img.shields.io/badge/testes-passando-4fc069?style=for-the-badge&labelColor=15121f" alt="Testes passando">
</p>

<p align="center"><b>⚔️ Cadastre heróis · escolha o modo · assista à luta rodada a rodada ⚔️</b></p>

# Arena de Batalha 2.0

## 🌐 Publicação

<p align="center">
  <a href="https://savyogabriel.github.io/arena-batalha/"><b>🎮 Jogue agora: savyogabriel.github.io/arena-batalha</b></a>
</p>

O JavaScript compilado (`dist/`) fica no repositório para o GitHub Pages servir a página.
Depois de alterar o código, rode `npm run build` antes do commit.

<img src="docs/divisor.svg" width="100%" alt="">

## 🛡️ Identificação

| Integrante | GitHub | Responsabilidade |
|---|---|---|
| Sávyo Gabriel | [savyogabriel](https://github.com/savyogabriel) | Todas (trabalho individual) |

<img src="docs/divisor.svg" width="100%" alt="">

## 📜 Descrição

Jogo de batalha em fantasia medieval, feito em TypeScript, HTML e CSS. O jogador cadastra personagens,
escolhe um modo de batalha e acompanha a luta rodada a rodada. Em cada rodada o sistema decide a ação de
cada personagem: usa a habilidade especial quando há energia e, se não houver, faz um ataque normal
(que recupera 10 de energia).

<img src="docs/divisor.svg" width="100%" alt="">

## 🎮 Funcionalidades

### Personagens

| Classe | Vida | Ataque | Comportamento |
|---|---|---|---|
| Guerreiro | 110 | 14 | Defesa 4 reduz todo dano recebido. Habilidade: golpe pesado (1,5x), custa 20. |
| Mago | 85 | 10 | Habilidade: bola de fogo (3x), custa 20 de energia. |
| Arqueiro (novo) | 85 | 14 | 25% de chance de crítico no ataque normal. Habilidade: chuva de flechas (2x), custa 20. |
| Vampiro (novo) | 100 | 12 | Recupera metade do dano que causa, sem passar da vida máxima. |
| Ninja (novo) | 80 | 13 | 20% de chance de desviar de qualquer dano. Habilidade: ataca duas vezes. |
| Curandeiro (novo) | 100 | 12 | Habilidade usada em um aliado: cura 35 de vida. Bênção: regenera 4 de vida por turno. |

Todo personagem começa com 30 de energia.

### Modos de batalha

- **Duelo**: dois personagens lutam entre si.
- **Equipes**: dois grupos se enfrentam; o Curandeiro cura o aliado mais ferido.
- **Sobrevivência**: um herói enfrenta os inimigos um de cada vez e recupera 20 de vida a cada vitória.

### Exceções personalizadas (`src/modelo/Erros.ts`)

`JogadorDuplicadoError`, `JogadorNaoEncontradoError`, `JogadorDerrotadoError`,
`EnergiaInsuficienteError`, `BatalhaInvalidaError`, `EquipamentoInvalidoError` e `CadastroInvalidoError`. Todas são capturadas com `try/catch` na interface
e mostradas em uma faixa vermelha no topo da página.

<img src="docs/divisor.svg" width="100%" alt="">

## ✨ Diferenciais criativos

- Sistema de energia: atacar recarrega, a habilidade gasta.
- Habilidade que atua em aliado (Curandeiro), não só em inimigo.
- A arena mostra barra de vida, energia e o histórico de cada rodada.

<img src="docs/divisor.svg" width="100%" alt="">

## 🆕 Novidades da versão 4

- **Modo controlado**: marque "Eu controlo o lado A" e escolha a ação de cada turno (atacar, habilidade, defender ou ultimate) e o alvo. A `Batalha` agora anda turno a turno e para quando é a vez do jogador (`vezDoJogador()`). Se o jogador errar (ex.: sem energia), a exceção aparece e o turno não é perdido.
- **Velocidade, automático e replay**: rodadas automáticas com pausa, animações em 1x/2x/4x e replay da luta inteira.
- **Ordem por velocidade**: cada classe tem `velocidade` e quem é mais rápido age primeiro na rodada.
- **Vantagens de classe** (`Vantagens.ts`): +25% de dano contra a classe que você domina (ex.: Guerreiro > Arqueiro > Mago > Guerreiro).
- **Ultimate**: uma barra que enche ao causar e receber dano libera o Golpe Supremo (3x o ataque), uma vez por luta.
- **Sinergias** (`Sinergias.ts`): duplas de classes na mesma equipe dão bônus (ex.: Guerreiro + Mago = +3 de ataque).
- **Novos efeitos**: Sangramento (Arqueiro), Lentidão (Necromante), Fúria (Vampiro ferido), Silêncio (Mago, 30%) e Reflexo (Paladino).
- **Progressão**: XP e níveis (+8 vida e +2 ataque por nível), moedas e **loja** de itens raros e épicos (`Loja.ts`, `SaldoInsuficienteError`). Tudo fica salvo no navegador.
- **Novos modos**: **Torre** (10 andares com chefes no 5 e no 10, classe `Chefe` com fase dois), **Torneio** (chave de 4 ou 8) e **Batalha campal** (todos contra todos).
- **Arenas** (`Arenas.ts`): Coliseu, Vulcão (erupção a cada 5 rodadas), Templo (cura +50%), Pântano (veneno dura mais) e Tempestade (raios).
- **Estatísticas pós-luta**: MVP, tabela de dano, cura, críticos e esquivas, e gráfico da vida por rodada.
- **Balanceamento** guiado pelo simulador: a defesa bloqueia no máximo metade do golpe, a ultimate carrega com metade do dano recebido, e os atributos foram ajustados. A taxa de vitória no duelo saiu de 0–100% para 32–62% por classe.
- **12 conquistas** (`Conquistas.ts`), **simulador de balanceamento** (`Simulador.ts`, taxa de vitória de cada classe) e **som 8-bit** sintetizado (efeitos e música, com botões para desligar).

<img src="docs/divisor.svg" width="100%" alt="">

## 🆕 Novidades da versão 3

- **Defender**: nova ação da IA; recebe metade do dano até o próximo turno e ganha +15 de energia.
- **Efeitos de status** (`Efeitos.ts`, classe abstrata `Efeito`): Veneno, Queimadura, Atordoado e Escudo.
- **Equipamentos** (`Equipamento.ts`, interface `Equipavel`): até 2 por personagem.
- **Novas classes**: Paladino (escudo divino em aliado) e Necromante (maldição com veneno e roubo de energia).
- **IA por estratégia** (padrão Strategy, `Estrategias.ts`): Agressiva, Defensiva e Aleatória. A Aleatória não confere a energia: quando tenta a habilidade sem energia, a batalha captura o `EnergiaInsuficienteError` e o personagem perde a vez (aparece em vermelho no registro).
- **Ficha** completa ao passar o mouse sobre um cartão.

<img src="docs/divisor.svg" width="100%" alt="">

## 🧩 Diagrama de classes

O diagrama foi dividido em três partes para ficar legível. As regras de negócio ficam em `src/modelo/`;
a interface fica em `src/ui/`.

### 1. Personagens, efeitos e equipamentos

```mermaid
classDiagram
    direction TB
    class Personagem {
        -_id: number
        -_nome: string
        -_vida: number
        -_vidaMaxima: number
        -_ataque: number
        -_energia: number
        -_efeitos: Efeito[]
        -_equipamentos: Equipavel[]
        +atacar(alvo) string
        #golpear(alvo) string
        +usarHabilidade(alvo) string
        #efeitoHabilidade(alvo) string
        +defender() string
        +receberDano(dano) number
        +curar(valor) number
        +adicionarEfeito(efeito)
        +equipar(item)
        +alvoDeApoio(aliados) Personagem
        +estaVivo() boolean
        +clonar() Personagem
    }
    class Guerreiro { +defesa = 5 }
    class Mago
    class Arqueiro { #golpear(alvo) crítico 30% }
    class Vampiro { -sugar(dano) }
    class Ninja { +receberDano(dano) esquiva 25% }
    class Curandeiro { +alvoDeApoio(aliados) }
    class Paladino { +alvoDeApoio(aliados) }
    class Necromante

    Personagem <|-- Guerreiro
    Personagem <|-- Mago
    Personagem <|-- Arqueiro
    Personagem <|-- Vampiro
    Personagem <|-- Ninja
    Personagem <|-- Curandeiro
    Personagem <|-- Paladino
    Personagem <|-- Necromante

    class Efeito {
        <<abstract>>
        #turnos: number
        +nome* string
        +icone* string
        +aplicarNoTurno(p) string
    }
    Efeito <|-- Veneno
    Efeito <|-- Queimadura
    Efeito <|-- Atordoado
    Efeito <|-- Escudo
    class Escudo { +absorver(dano) number }

    class Equipavel {
        <<interface>>
        +nome: string
        +bonusAtaque: number
        +bonusVida: number
        +bonusDefesa: number
        +descricao() string
    }
    Equipavel <|.. Equipamento

    Personagem "1" *-- "0..*" Efeito : sofre
    Personagem "1" o-- "0..2" Equipavel : usa
    Necromante ..> Veneno : aplica
    Mago ..> Queimadura : aplica
    Paladino ..> Escudo : aplica
    Guerreiro ..> Atordoado : aplica
    Ninja ..> Veneno : aplica
```

### 2. Batalhas e IA (padrão Strategy)

```mermaid
classDiagram
    direction LR
    class Jogo {
        -_personagens: Personagem[]
        +criar(tipo, id, nome) Personagem
        +cadastrar(personagem)
        +remover(id)
        +buscar(id) Personagem
        +buscarVarios(ids) Personagem[]
    }
    class Batalha {
        <<abstract>>
        -_log: string[]
        -_rodada: number
        -_estrategia: Estrategia
        +nome* string
        #lados()* Personagem[][]
        +proximaRodada() string[]
        +lutarAteOFim() string[]
        +terminou() boolean
        +empatou() boolean
        +vencedores() Personagem[]
        -executar(p, decisao) string
    }
    class Sobrevivencia {
        #acabouPorDerrota() boolean
        #depoisDaAcao(mensagens)
    }
    Batalha <|-- Duelo
    Batalha <|-- BatalhaEquipes
    Batalha <|-- Sobrevivencia

    class Estrategia {
        <<interface>>
        +nome: string
        +decidir(p, aliados, inimigos) Decisao
    }
    Estrategia <|.. IAAgressiva
    Estrategia <|.. IADefensiva
    Estrategia <|.. IAAleatoria

    Jogo "1" o-- "*" Personagem : cadastra
    Batalha "1" --> "2..*" Personagem : cópias
    Batalha "1" o-- "1" Estrategia : decide com
```

### 3. Exceções personalizadas

```mermaid
classDiagram
    direction LR
    Error <|-- JogadorDuplicadoError
    Error <|-- JogadorNaoEncontradoError
    Error <|-- JogadorDerrotadoError
    Error <|-- EnergiaInsuficienteError
    Error <|-- BatalhaInvalidaError
    Error <|-- EquipamentoInvalidoError
    Error <|-- CadastroInvalidoError
```

<img src="docs/divisor.svg" width="100%" alt="">

## 🤝 Contribuições

Trabalho feito individualmente por Sávyo Gabriel ([savyogabriel](https://github.com/savyogabriel)).

| Área | Principais entregas | Arquivos |
|---|---|---|
| Arquitetura | Classe `Personagem` com energia e habilidade especial; classe abstrata `Batalha` | `src/modelo/Personagem.ts`, `src/modelo/batalhas/Batalha.ts` |
| Mecânicas | Arqueiro, Vampiro, Ninja, Curandeiro; modos Duelo, Equipes e Sobrevivência | `src/modelo/`, `src/modelo/batalhas/` |
| Interface | Cadastro, lista de personagens e arena de batalha | `index.html`, `style.css`, `src/ui/app.ts` |
| Qualidade | Exceções personalizadas, testes e publicação | `src/modelo/Erros.ts`, `testes/testes.ts` |

<img src="docs/divisor.svg" width="100%" alt="">

## 🤖 Utilização de IA

A IA (Claude, via Claude Code) foi usada como assistente para **escrever partes do código**. Cada pedido
foi revisado, executado no navegador e conferido com os testes antes do commit. A tabela abaixo resume
os pedidos e o que foi corrigido depois da validação.

| Pedido feito à IA | Código gerado | Validação e ajustes |
|---|---|---|
| Criar as classes Arqueiro, Vampiro, Ninja e Curandeiro herdando de `Personagem`. | `src/modelo/Arqueiro.ts`, `Vampiro.ts`, `Ninja.ts`, `Curandeiro.ts` | Testes de crítico, roubo de vida, esquiva e cura. A cura do Vampiro foi conferida para nunca passar da vida máxima. |
| Implementar o modo Sobrevivência considerando a classe `Batalha`. | `src/modelo/batalhas/Sobrevivencia.ts` | A batalha terminava após o primeiro inimigo; `terminou` e `vencedores` foram sobrescritos. |
| Identificar erros na regra de escolha de inimigos. | `Batalha.ts` | `lados()` criava listas novas e o herói contava como inimigo de si mesmo. Corrigido e coberto por teste. |
| Adicionar sprites em pixel art, palco e animações de combate. | `src/ui/cena.ts`, `src/ui/eventos.ts`, `style.css` | A cena mostrava o dano duas vezes (`receberDano` + `perderVida`); o evento interno deixou de ser anotado. |
| Criar Paladino, Necromante, efeitos de status, equipamentos e IAs com o padrão Strategy. | `Efeitos.ts`, `Equipamento.ts`, `Estrategias.ts`, `Paladino.ts`, `Necromante.ts` | O crítico do Arqueiro virou um golpe único de 2x; batalhas longas passaram a empatar em 100 rodadas. |
| Gerar os testes das exceções e dos modos de batalha. | `testes/testes.ts` | Rodados com `npm test`; os cenários aleatórios usam chance fixa (100%) para dar resultado previsível. |

<img src="docs/divisor.svg" width="100%" alt="">

## 🚀 Execução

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
| Guerreiro recebe 20 de dano | vida 94 (defesa 4) |
| Vampiro com 80 de vida ataca | vida 86, nunca acima do máximo |
| Arqueiro com 100% de crítico | Vampiro fica com 72 de vida |
| Ninja com 100% de esquiva | não perde vida |
| Curandeiro cura aliado | aliado recupera 35 de vida |
| Duelo até o fim | termina com um vencedor |
| Sobrevivência: Vampiro x 2 Magos | o herói vence os dois |
