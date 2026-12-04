# Telas (`web/`)

- Hash routing em `js/app.js`; cada tela é um módulo em `js/views/` com
  `view(ctx)` que devolve `{ html, actions, mount }`.
- `html` (`js/ui.js`) escapa os valores; template aninhado entra cru.
  Eventos: `data-click`, `data-change` e `data-submit` com o nome da ação; o
  `#view` tem um handler só por tipo, porque os filhos são recriados.
- Ao abrir o app (ou voltar a ele), `app.js` mostra o Retorno se a última
  visita foi há mais de 2h e algo aconteceu; senão marca a visita.
- Ícone do app: `go run ./scripts/icon` gera `web/assets/icons/*.png` (o
  Rasko na porta da torre, pixel art 36×36 ampliado).
- Sprites: 0x72 DungeonTileset II (CC0) em `web/assets/sprites`, fitas de 8
  quadros 16×28 (0–3 correndo, 4–7 parado). Os quadros soltos do pacote
  (`frames/*_idle_anim_f*` e `*_run_anim_f*`) viram uma fita assim.
  O pacote não tem quadros de ataque: as armas (`w-<herói>.png`, `arrow.png`)
  são os `weapon_*` dele, desenhadas na mão e animadas em CSS.
- `battleScene` (`js/game.js`) desenha o momento real do andar (`game.enc`):
  caminhando, lutando (inimigo e barras de vida reais) ou descansando; sem
  fôlego, parados. Na luta cada herói vivo ataca na sua vez de um ciclo de
  2,4 s (corpo a corpo corta, Lyra atira, Oren lança magia) com o dano de
  `enc.blows`, e o inimigo revida com `enc.enemyHit`; o crítico da cena é
  sorteado no JS com a chance do motor, só como enfeite. Hoje e Torre se
  atualizam a cada 30 s. Animações em CSS, desligadas com
  `prefers-reduced-motion`.
- Cores e componentes do Apollo em `css/app.css`; fontes em `web/assets/fonts`
  (nada carregado de fora). Input com 16px para o Safari não dar zoom.
