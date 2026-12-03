<p align="center">
  <img src="web/assets/icons/icon-512.png" width="112" alt="">
</p>

<h1 align="center">Rasko</h1>

<p align="center">
  Tracker de hábitos que vira um jogo idle de torre: cada hábito feito dá
  fôlego, e com fôlego o esquadrão sobe a torre sozinho.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Go-sem_CGO-00add8?logo=go&logoColor=white" alt="Go, sem CGO">
  <img src="https://img.shields.io/badge/SQLite-embutido-003b57?logo=sqlite&logoColor=white" alt="SQLite embutido">
  <img src="https://img.shields.io/badge/Raspberry_Pi-arm64-c51a4a?logo=raspberrypi&logoColor=white" alt="Raspberry Pi arm64">
  <img src="https://img.shields.io/badge/JS_puro-sem_build-ffc53d" alt="JavaScript puro, sem build">
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/licen%C3%A7a-PolyForm_Noncommercial-blue" alt="Licença PolyForm Noncommercial"></a>
</p>

<table align="center">
  <tr>
    <td align="center">
      <img src="docs/screenshots/hoje.png" width="200" alt="Tela Hoje: o cavaleiro corta o zumbi com a espada enquanto a elfa espera com o arco, 6h55 de fôlego e as missões do dia marcadas">
      <br><sub><b>Hoje</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/torre.png" width="200" alt="Torre: a flecha da elfa voando até o zumbi, o andar atual, o progresso dos inimigos e o registro do que aconteceu">
      <br><sub><b>Torre</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/chefe.png" width="200" alt="Chefe do andar 10: o zumbi colosso, poder recomendado e a recompensa">
      <br><sub><b>Chefe</b></sub>
    </td>
    <td align="center">
      <img src="docs/screenshots/heroi.png" width="200" alt="Herói: nível, status com melhoria por moedas e os espaços de equipamento">
      <br><sub><b>Herói</b></sub>
    </td>
  </tr>
</table>

O Rasko é um app web que você instala na Tela de Início do celular. Você marca
os hábitos do dia, e cada um vira **fôlego**: minutos em que o esquadrão
explora a torre por conta própria, lutando andar por andar e juntando moedas,
XP e itens. Parou de cumprir, o esquadrão para junto.

## O que ele faz

- **Hábitos viram fôlego.** Marcar um hábito no próprio dia dá 1h, 2h ou 3h,
  conforme o esforço. O fôlego é gasto em tempo real enquanto o esquadrão
  explora, perde metade na virada do dia e tem teto de 16h.
- **Diários, por dia da semana ou X vezes por semana.** Fechar todas as
  missões do dia dá +1h e um baú. Semanal que ficou faltando vira dívida.
- **Desmarcar tem custo.** Tira exatamente o fôlego que o check deu; se já foi
  gasto, vira dívida, paga pelo próximo fôlego que entrar.
- **Cansaço:** dia sem nenhum check deixa o esquadrão mais fraco; dia completo
  zera.
- **A torre de verdade.** Cada andar é uma sequência de inimigos com luta
  segundo a segundo e barras de vida reais. Na tela, cada herói ataca do seu
  jeito (espada, martelo e katana cortam, a elfa atira flechas, o mago lança
  magia), com o dano de verdade de cada golpe, revide do inimigo e crítico.
  A cada 10 andares tem um chefe; vencer libera um herói novo.
- **Cinco heróis** (mago, cavaleiro, anão, homem-lagarto e elfa), esquadrão de
  até três, status para melhorar com moedas e equipamento de quatro raridades
  para equipar, vender ou refinar.
- **Retorno:** voltou ao app depois de algumas horas, ele mostra o que o
  esquadrão fez enquanto você estava fora.
- **Seus dados ficam com você.** Um binário com SQLite, rodando na sua máquina.
  Backup em `.json` pela tela de Ajustes.

As regras completas, com todos os números, estão em
[`docs/regras.md`](docs/regras.md).

## Como funciona

```mermaid
flowchart LR
  subgraph Celular
    app["Rasko instalado<br/>JS puro, sem build"]
  end
  subgraph Servidor["Raspberry Pi (ou qualquer máquina)"]
    bin["habit-idle<br/>Go, porta 3002"]
    db[("SQLite<br/>hábitos, checks, eventos")]
    engine["motor do jogo<br/>internal/game"]
  end

  app -- "PUT /api/checks<br/>POST /api/events" --> bin
  app -- "GET /api/state" --> bin
  bin <--> db
  bin --> engine
```

O banco guarda só o que aconteceu: cada marcar e desmarcar com a hora, e cada
escolha do jogador (recrutar, equipar, desafiar um chefe). Nível, moedas,
andar e itens nunca são gravados. A cada `GET /api/state` o motor recalcula o
jogo inteiro a partir desse registro, e todo sorteio usa uma semente fixa, então
o resultado é sempre o mesmo.

Tudo vai num binário só: a interface (`web/`) é embutida com `go:embed` e as
migrations do banco são aplicadas na abertura.

## Instalação

Você precisa do [Go](https://go.dev/dl/) (versão em `go.mod`).

```bash
go run ./cmd/habit-idle   # http://127.0.0.1:3002
```

| Variável | Padrão | O quê |
|---|---|---|
| `HOST` | `127.0.0.1` | interface de rede; use `0.0.0.0` para abrir na rede |
| `PORT` | `3002` | porta HTTP |
| `HABIT_IDLE_DB` | `./data/habit-idle.db` | arquivo do banco |

Para rodar numa Raspberry Pi (ou outro Linux arm64), compile sem CGO e copie o
binário:

```bash
GOOS=linux GOARCH=arm64 CGO_ENABLED=0 go build -trimpath -ldflags=-s -o bin/habit-idle ./cmd/habit-idle
```

O [`scripts/deploy.sh`](scripts/deploy.sh) faz isso e roda o
[`deploy/install.sh`](deploy/install.sh) na Pi (host SSH `rpi`): serviço
systemd, backup semanal e proxy. Ajuste os caminhos para a sua máquina.

**No iPhone:** abra o endereço no Safari, toque em **Compartilhar › Adicionar à
Tela de Início** e abra o Rasko pelo ícone.

## Desenvolvimento

```bash
go test ./...                                                 # testes
go run ./cmd/habit-idle                                       # servidor local
HABIT_IDLE_DB=./data/demo.db go run ./cmd/habit-idle demo     # banco novo com 20 dias de dados
go run ./cmd/habit-idle balance                               # tabela de ritmo da torre
go run ./scripts/icon                                         # regera os ícones do app
```

Os números do jogo ficam em
[`internal/game/balance.go`](internal/game/balance.go). Mudou um, rode
`balance` e atualize o [`docs/regras.md`](docs/regras.md).

## Licença

[PolyForm Noncommercial 1.0.0](LICENSE.md). Pode usar, estudar, modificar,
fazer fork e compartilhar à vontade, desde que sem fins comerciais e mantendo
o aviso de copyright. Pra uso comercial, fale comigo.

A arte pixel é do [0x72 DungeonTileset II](https://0x72.itch.io/dungeontileset-ii)
(CC0). As fontes em `web/assets/fonts/` (Inter e Pixelify Sans) seguem a
[SIL Open Font License 1.1](https://openfontlicense.org).
