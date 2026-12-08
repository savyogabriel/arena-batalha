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
escolhe um modo de batalha e acompanha a luta rodada a rodada. Em cada rodada a IA decide a ação de
cada personagem (atacar, usar a habilidade, defender ou soltar a ultimate), ou o próprio jogador decide
pelos heróis do lado A no modo controlado. Atacar recupera 10 de energia; a habilidade gasta energia.
Os heróis ganham XP, sobem de nível, juntam moedas para a loja e desbloqueiam conquistas, e tudo fica
salvo no navegador.

<img src="docs/divisor.svg" width="100%" alt="">

## 🎮 Funcionalidades

### Personagens

| Classe | Vida | Ataque | Vel. | Comportamento |
|---|---|---|---|---|
| Guerreiro | 110 | 14 | 3 | Defesa 4. Golpe pesado (1,5x, 35% de atordoar), custa 20. |
| Mago | 85 | 10 | 6 | Bola de fogo (3x), queima e tem 30% de chance de silenciar. Custa 20. |
| Arqueiro | 85 | 14 | 8 | 25% de crítico no ataque normal. Chuva de flechas (2x) que causa sangramento, custa 20. |
| Vampiro | 100 | 12 | 7 | Recupera metade do dano que causa. Mordida (1,5x); ferido, entra em fúria. Custa 15. |
| Ninja | 80 | 13 | 9 | 20% de chance de desviar. Sombra: ataca duas vezes e envenena, custa 20. |
| Curandeiro | 100 | 12 | 5 | Cura 35 de vida em um aliado, custa 15. Bênção: regenera 4 de vida por turno. |
| Paladino | 130 | 12 | 4 | Defesa 2. Escudo divino (absorve 30) com reflexo de 30%, em um aliado. Custa 20. |
| Necromante | 95 | 13 | 6 | Maldição (1,5x): veneno, lentidão e roubo de 10 de energia. Custa 20. |
| Chefe (só na torre) | 160+ | 14+ | 4 | Terremoto (2x e atordoa). Na metade da vida entra em fúria e se cura. |

Todo personagem começa com 30 de energia. Quem tem mais velocidade age primeiro na rodada. Cada classe
tem vantagem sobre duas outras (+25% de dano; ex.: Guerreiro > Arqueiro > Mago > Guerreiro), e todas têm
uma **ultimate** (3x o ataque, uma vez por luta) que carrega com o dano causado e recebido. A defesa
bloqueia no máximo metade de cada golpe. Os números foram ajustados com o simulador de balanceamento.

### Modos de batalha

- **Duelo**: dois personagens lutam entre si.
- **Equipes**: dois grupos se enfrentam; o Curandeiro cura o aliado mais ferido.
- **Sobrevivência**: um herói enfrenta os inimigos um de cada vez e recupera 20 de vida a cada vitória.
- **Batalha campal**: todos contra todos; o último de pé vence.
- **Torneio**: chave eliminatória de 4 ou 8; o vencedor de cada duelo volta com a vida cheia.
- **Torre**: um herói sobe 10 andares gerados, com chefes no 5 e no 10; cada andar rende moedas.

Todo modo pode ser jogado em uma das cinco **arenas** (Coliseu, Vulcão, Templo, Pântano e Tempestade),
com o **lado A controlado pelo jogador** e em velocidade 1x, 2x ou 4x, com replay no fim.

### Exceções personalizadas (`src/modelo/Erros.ts`)

`JogadorDuplicadoError`, `JogadorNaoEncontradoError`, `JogadorDerrotadoError`,
`EnergiaInsuficienteError`, `BatalhaInvalidaError`, `EquipamentoInvalidoError`, `CadastroInvalidoError`,
`SaldoInsuficienteError`, `HabilidadeBloqueadaError` e `UltimateIndisponivelError`. Todas são capturadas
com `try/catch` na interface e mostradas em um aviso no canto da tela. No modo controlado, um erro do
jogador (ex.: habilidade sem energia) não gasta o turno.

<img src="docs/divisor.svg" width="100%" alt="">

## ✨ Diferenciais criativos

- Sistema de energia: atacar recarrega, a habilidade gasta.
- Habilidade que atua em aliado (Curandeiro), não só em inimigo.
- A arena mostra barra de vida, energia, carga da ultimate e o histórico de cada rodada, com animações em pixel art.
- Sinergias de equipe, vantagens de classe e efeitos de status (veneno, queimadura, sangramento, lentidão, fúria, silêncio, reflexo, escudo, atordoamento).
- Estatísticas pós-luta com MVP e gráfico de vida, 12 conquistas, loja com itens raros e épicos e som 8-bit sintetizado.
- Simulador que roda milhares de duelos para medir o balanceamento das classes.

<img src="docs/divisor.svg" width="100%" alt="">

## 🆕 Novidades da versão 6: a Jornada

- **Jornada, o modo principal** (`src/modelo/Jornada.ts`): o jogador **cadastra o seu herói** no início e atravessa 5 atos (3 lutas + 1 chefe cada) até o chefe final. Derrota repete a etapa; vitória avança. Níveis e recrutas ficam salvos.
- **Grupo de até 3 heróis**: o protagonista vai sempre; os outros são escolhidos antes de cada luta (`GrupoInvalidoError`).
- **Chefes com mecânicas próprias** (`src/modelo/Chefes.ts`, herdam de `Chefe` e sobrescrevem `receberDano`, `atacar` ou `efeitoHabilidade`): Golem de Basalto (couraça), Morgrana (veneno + silêncio), Conde Vlador (rouba vida), Ignis (queimadura + escudo de escamas) e Vorthak, o Devorador (três fases).
- **Heróis prontos** (`src/modelo/Herois.ts`): cada chefe vencido liberta um herói; outros são contratados com moedas na **Taverna** da Vila, liberados conforme o ato alcançado (`RecrutamentoInvalidoError`).
- **Duelo de lendas**: qualquer classe ou herói pronto no nível máximo (10), contra a IA ou outro jogador. Não altera o elenco.
- **Modos livres**: duelo, equipes, sobrevivência, campal, torneio, torre, expedição roguelite, draft e desafio diário continuam, com o cadastro de personagens.
- Mais 7 itens raros/épicos, 2 lendários, saque de chefe e 11 novas conquistas (atos, grupo completo, sem baixas, taverna e outras).
- O save passou para a versão 2 (começo novo).

## 🆕 Novidades da versão 5

- **Talentos** (`Talentos.ts`): nos níveis 3, 6 e 9 o herói escolhe 1 de 2 passivas (Força bruta ou Vigor, Vampirismo ou Regeneração, Pele de ferro ou Adrenalina). `TalentoInvalidoError`.
- **Combos** (`Combos.ts`): uma habilidade que acerta um alvo com certo efeito dispara um bônus. Ex.: Bola de fogo em alvo envenenado causa uma *Explosão tóxica*.
- **Formação** (modo equipes): quem está na retaguarda sofre 40% menos de golpes corpo a corpo enquanto houver um aliado vivo na frente. A linha muda pelo cartão.
- **Intenção da IA**: o HUD mostra o que cada inimigo vai fazer na rodada e em quem.
- **Novas IAs**: Fácil, Oportunista e Difícil (olha um turno à frente, finaliza quem pode cair e foca o suporte). **Personalidades**: cada inimigo pode ganhar uma IA sorteada.
- **Novas classes**: Bardo (inspira aliados e silencia com o ataque), Berserker (mais forte quanto mais ferido) e Ilusionista (imagens que anulam golpes inteiros).
- **Campanha roguelite** (`Campanha.ts`): mapa ramificado com combate, elite, evento, loja de relíquias, descanso e chefe. A vida não volta entre as lutas. `CampanhaInvalidaError`.
- **Draft** (`Draft.ts`): bans e escolhas alternadas em cobra, com a IA escolhendo counters. `DraftInvalidoError`.
- **Desafio diário** (`Desafio.ts`): mesma semente e regra maluca para todos no mesmo dia, com recorde diário.
- **2 jogadores no mesmo computador**: o lado B também pode ser controlado.
- **Poder da arena**: na sua vez, sem gastar o turno, você usa a arena (ex.: escolher onde o raio cai na Tempestade).
- **Forja** (`Loja.ts`): 3 raros viram 1 épico; 2 épicos viram 1 **lendário** com passiva única. `FusaoInvalidaError`.
- **Bestiário**, lista de **combos** e **mapa de calor** classe × classe no simulador.
- **Sorteio com semente** (`Aleatorio.ts`): o **link de replay** refaz a luta exatamente igual (semente, lutadores e decisões do jogador). **Exportar e importar** o progresso em JSON (`SaveInvalidoError`).
- **Acessibilidade**: atalhos de teclado no modo controlado (A, H, D, U, P e 1–9 para o alvo) e respeito a `prefers-reduced-motion`.
- **Testes de propriedade**: 300 lutas aleatórias conferem que vida, energia e carga nunca saem dos limites; 2000 golpes conferem que a defesa nunca bloqueia mais que metade; replays com a mesma semente dão o mesmo resultado.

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
        -_velocidade: number
        -_nivel: number
        -_xp: number
        -_carga: number
        -_efeitos: Efeito[]
        -_equipamentos: Equipavel[]
        +atacar(alvo) string
        #golpear(alvo) string
        +usarHabilidade(alvo) string
        #efeitoHabilidade(alvo) string
        +usarUltimate(alvo) string
        +defender() string
        #causarDano(alvo, valor) number
        +receberDano(dano) number
        +curar(valor) number
        +adicionarEfeito(efeito)
        +equipar(item)
        +alvoDeApoio(aliados) Personagem
        +ganharXp(quantia) number
        +receberBonus(bonus)
        +estaVivo() boolean
        +clonar() Personagem
    }
    class Guerreiro { +defesa = 4 }
    class Mago
    class Arqueiro { #golpear(alvo) crítico 25% }
    class Vampiro { -sugar(dano) }
    class Ninja { +receberDano(dano) esquiva 20% }
    class Curandeiro { +alvoDeApoio(aliados) +iniciarTurno() bênção }
    class Chefe { +faseDois: boolean }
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
    Personagem <|-- Chefe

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
    Efeito <|-- Sangramento
    Efeito <|-- Lentidao
    Efeito <|-- Furia
    Efeito <|-- Silencio
    Efeito <|-- Reflexo
    class Escudo { +absorver(dano) number }

    class Equipavel {
        <<interface>>
        +nome: string
        +bonusAtaque: number
        +bonusVida: number
        +bonusDefesa: number
        +bonusVelocidade: number
        +raridade: string
        +descricao() string
    }
    Equipavel <|.. Equipamento
    class Carteira {
        -_moedas: number
        -_itens: string[]
        +comprar(item)
        +disponiveis() Equipamento[]
    }
    Carteira ..> Equipamento : compra

    Personagem "1" *-- "0..*" Efeito : sofre
    Personagem "1" o-- "0..2" Equipavel : usa
    Necromante ..> Veneno : aplica
    Mago ..> Queimadura : aplica
    Paladino ..> Escudo : aplica
    Guerreiro ..> Atordoado : aplica
    Ninja ..> Veneno : aplica
    Arqueiro ..> Sangramento : aplica
    Necromante ..> Lentidao : aplica
    Vampiro ..> Furia : aplica
    Mago ..> Silencio : aplica
    Paladino ..> Reflexo : aplica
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
        -_arena: Arena
        -_fila: Personagem[]
        -_controlados: Set~Personagem~
        +nome* string
        #lados()* Personagem[][]
        #ordem() Personagem[]
        +controlar(p)
        +vezDoJogador() Personagem
        +proximaRodada(decisao?) string[]
        +lutarAteOFim() string[]
        +terminou() boolean
        +empatou() boolean
        +vencedores() Personagem[]
        +historicoVida(p) number[]
        -executar(p, decisao) string
    }
    class Sobrevivencia {
        #acabouPorDerrota() boolean
        #depoisDaAcao(mensagens)
    }
    class BatalhaEquipes { +sinergias }
    class Torneio {
        +chave: Personagem[][]
        +partidaAtual() Personagem[]
        +campeao: Personagem
    }
    Batalha <|-- Duelo
    Batalha <|-- BatalhaEquipes
    Batalha <|-- Sobrevivencia
    Batalha <|-- Campal
    Batalha <|-- Torneio

    class Arena {
        <<interface>>
        +multiplicadorCura: number
        +turnosExtraVeneno: number
        +aoIniciarRodada(rodada, vivos) string[]
    }
    Arena <|.. Vulcao
    Arena <|.. Tempestade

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
    Batalha "1" o-- "1" Arena : luta em
```

A Torre usa a `Sobrevivencia` com inimigos gerados por `gerarAndares()` (`Torre.ts`).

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
    Error <|-- SaldoInsuficienteError
    Error <|-- HabilidadeBloqueadaError
    Error <|-- UltimateIndisponivelError
```

<img src="docs/divisor.svg" width="100%" alt="">

## 🤝 Contribuições

Trabalho feito individualmente por Sávyo Gabriel ([savyogabriel](https://github.com/savyogabriel)).

| Área | Principais entregas | Arquivos |
|---|---|---|
| Arquitetura | Classe `Personagem` com energia e habilidade especial; classe abstrata `Batalha` | `src/modelo/Personagem.ts`, `src/modelo/batalhas/Batalha.ts` |
| Mecânicas | Oito classes e o Chefe; modos Duelo, Equipes, Sobrevivência, Campal, Torneio e Torre; arenas, vantagens, sinergias e ultimate | `src/modelo/`, `src/modelo/batalhas/` |
| Progressão | XP e níveis, moedas, loja, conquistas e salvamento no navegador | `Loja.ts`, `Conquistas.ts`, `Recompensas.ts`, `src/ui/salvamento.ts` |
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
| Implementar modo controlado, novos modos, arenas, progressão, loja, conquistas, estatísticas, simulador e som. | `Batalha.ts`, `Campal.ts`, `Torneio.ts`, `Torre.ts`, `Arenas.ts`, `Loja.ts`, `Conquistas.ts`, `Simulador.ts`, `src/ui/som.ts` | A `Batalha` passou a usar uma fila de turnos para esperar o jogador; um erro do jogador não gasta o turno. 21 testes novos. |
| Balancear as classes usando o simulador. | Atributos das classes, `Personagem.ts` | O Guerreiro vencia 100% dos duelos (habilidade custava 10). Defesa limitada a metade do golpe e ultimate mais lenta; taxas ficaram entre 32% e 62%. |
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
| Defesa contra golpe fraco | bloqueia no máximo metade |
| Ninja (vel. 9) x Guerreiro (vel. 3) | o Ninja age primeiro |
| Guerreiro ataca Arqueiro | +25% de dano (vantagem) |
| Silêncio, Sangramento, Fúria, Reflexo, Lentidão | cada efeito muda o combate como descrito |
| Ultimate antes de carregar / duas vezes | `UltimateIndisponivelError` |
| Comprar sem moedas | `SaldoInsuficienteError` |
| Modo controlado | a batalha espera a decisão; erro do jogador não gasta o turno |
| Campal, Torneio (4) e Torre | um vencedor, um campeão, chefes nos andares 5 e 10 |
| Sinergia, XP, arenas, conquistas e simulador | bônus aplicados e números conferidos |
