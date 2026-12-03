import { html } from './ui.js';

export const STATS = [
  { key: 'atk', label: 'ATK', name: 'Ataque', color: 'var(--atk)' },
  { key: 'def', label: 'DEF', name: 'Defesa', color: 'var(--def)' },
  { key: 'hp', label: 'HP', name: 'Vida', color: 'var(--hp)' },
  { key: 'vel', label: 'VEL', name: 'Velocidade', color: 'var(--vel)' },
  { key: 'sor', label: 'SORTE', name: 'Sorte', color: 'var(--sor)' },
];

export const BLURB = {
  oren: 'Bate mais forte. Bom para vencer chefes.',
  kael: 'Segura os golpes na frente do esquadrão.',
  brom: 'Muita vida: aguenta quando a torre aperta.',
  rasko: 'Ataca rápido, golpe atrás de golpe.',
  lyra: 'Vive de crítico: golpes que valem o dobro.',
};

export const statOf = (key) => STATS.find((s) => s.key === key);

export const sprite = (id, size = 'x3', mode = 'idle') => html`<span class="spr h-${id} ${size} ${mode}" aria-hidden="true"></span>`;

export const coin = html`<span class="coin" aria-hidden="true"></span>`;

export const num = (n) => Math.round(n).toLocaleString('pt-BR');

export function hm(minutes) {
  const neg = minutes < 0;
  const m = Math.abs(Math.round(minutes));
  return `${neg ? '−' : ''}${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`;
}

export const clock = (iso) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

export const RARITY = ['comum', 'rara', 'épica', 'lendária'];
export const SLOTS = [['arma', 'Arma'], ['armadura', 'Armadura'], ['amuleto', 'Amuleto']];

export function itemDesc(it) {
  return STATS.filter((s, i) => it.pts[i] > 0).map((s) => `${s.label} +${it.pts[STATS.indexOf(s)]}`).join(' · ');
}

// Cena do andar com o que está acontecendo de verdade (g.enc): caminhando,
// lutando contra o inimigo atual ou descansando. Sem fôlego, todos parados.
export function battleScene(g, exploring, { height = 270, bottom = 52, top = '' } = {}) {
  const squad = g.squad.map((id) => g.heroes.find((h) => h.id === id));
  const enc = g.enc;
  const phase = exploring ? enc.phase : 'stop';
  // squad[0] vai na frente: é quem apanha.
  const xs = [128, 74, 22];
  const lifePct = (h) => Math.max(0, Math.round(100 * (enc.life[h.id] ?? 1) / (enc.maxLife[h.id] || 1)));
  const lifeBar = (h) => {
    const pct = lifePct(h);
    return html`<span class="life ${pct < 30 ? 'low' : ''}" aria-hidden="true"><span style="width:${pct}%"></span></span>`;
  };
  const tag = { walk: 'caminhando', fight: `inimigo ${enc.enemy}/${enc.of}`, rest: 'descansando', stop: 'sem fôlego' }[phase];
  const fighting = phase === 'fight' && enc.blows;
  // Na luta, cada herói vivo tem uma vez (s0, s1, s2) no ciclo de 2,4 s.
  const slot = {};
  squad.filter((h) => lifePct(h) > 0).forEach((h, j) => { slot[h.id] = j; });
  const front = squad.find((h) => lifePct(h) > 0);
  const heroes = squad.map((h, i) => {
    const x = xs[i];
    const y = bottom + (i === 1 ? -8 : 0);
    const down = lifePct(h) <= 0;
    const mode = phase === 'walk' ? 'run' : 'idle';
    const atk = fighting && !down ? `atk s${slot[h.id]} ${MELEE.has(h.id) ? 'melee' : 'ranged'}` : '';
    return html`<div class="fh ${atk} ${fighting && h === front ? 'front' : ''}" style="left:${x}px;bottom:${y}px;--dash:${FOE_X - 40 - x}px;${down ? 'opacity:.35;filter:grayscale(1)' : ''}">
      ${phase === 'stop' ? '' : lifeBar(h)}${sprite(h.id, 'x3', mode)}<span class="wp w-${h.id}" aria-hidden="true"></span></div>`;
  });
  const foe = phase === 'fight' ? html`<div class="foe ${fighting ? `n${Object.keys(slot).length}` : ''}" style="left:${FOE_X}px;bottom:${bottom - 10}px">
      <div class="hpb"><span style="width:${Math.max(0, Math.round(100 * enc.enemyLife / enc.enemyMax))}%"></span></div><div class="fb"></div></div>` : '';
  const crits = [0, 0, 0];
  const fx = fighting ? attacks(squad, xs, bottom, slot, enc, front, crits) : '';
  const label = {
    walk: 'O esquadrão caminha pelo andar',
    fight: `O esquadrão luta contra o inimigo ${enc.enemy} de ${enc.of}`,
    rest: 'O esquadrão descansa depois de cair',
    stop: 'O esquadrão descansa: sem fôlego',
  }[phase];
  const zz = phase === 'rest' || phase === 'stop'
    ? html`<span class="zz" style="left:${xs[0] + 30}px;bottom:${bottom + 80}px">z</span><span class="zz" style="left:${xs[0] + 50}px;bottom:${bottom + 90}px;animation-delay:1.2s">z</span>`
    : '';
  // k0–k2: um tremor por vez, ligado (--a: 1) só quando o golpe daquela vez é crítico.
  return html`<div class="scn ${phase === 'walk' ? 'go' : phase === 'fight' ? '' : 'rest'}" role="img" aria-label="${label}" style="height:${height}px">${top}
    <div class="shk s0" style="--a:${crits[0]}"><div class="shk s1" style="--a:${crits[1]}"><div class="shk s2" style="--a:${crits[2]}">${heroes}${foe}${fx}</div></div></div>${zz}<span class="state-tag">${tag}</span>
  </div>`;
}

const MELEE = new Set(['kael', 'brom', 'rasko']);
const FOE_X = 186;

// Golpes da luta: corpo a corpo corta (rastro no inimigo), Lyra atira flecha,
// Oren lança magia (estouro). Os números vêm do motor (enc.blows).
function attacks(squad, xs, bottom, slot, enc, front, crits) {
  const out = squad.filter((h) => h.id in slot).map((h) => {
    const j = slot[h.id];
    const x = xs[squad.indexOf(h)];
    const b = enc.blows[h.id];
    const crit = Math.random() < b.crit;
    crits[j] = crit ? 1 : 0;
    const shot = {
      lyra: html`<span class="arw s${j}" style="left:${x + 38}px;bottom:${bottom + 40}px;--fly:${150 - x}px"><i></i></span>`,
      oren: html`<span class="orb s${j}" style="left:${x + 38}px;bottom:${bottom + 80}px;--ox:${190 - x}px;--oy:40px"></span>
        <span class="burst s${j}" style="left:${FOE_X + 46}px;bottom:${bottom + 44}px"></span>`,
    }[h.id] ?? html`<span class="slash s${j}" style="left:${FOE_X + 10}px;bottom:${bottom + 10}px"></span>`;
    return html`${shot}<span class="dmg s${j} ${crit ? 'crit' : ''}" style="left:${FOE_X + 28 + 14 * j}px;bottom:${bottom + 112 + 12 * (j % 2)}px"
      data-slot="${j}" data-crit="${b.crit}" data-dmg="${Math.round(b.dmg)}" data-crit-dmg="${Math.round(b.critDmg)}"><b>-${Math.round(crit ? b.critDmg : b.dmg)}</b><i>CRÍTICO</i></span>`;
  });
  const fx = squad.indexOf(front);
  // Revide abaixo de 1 (herói com muita DEF) não vira número: "-0" confunde.
  const counter = Math.round(enc.enemyHit ?? 0) >= 1
    ? html`<span class="dmg counter" style="left:${xs[fx] + 8}px;bottom:${bottom + 96}px"><b>-${Math.round(enc.enemyHit)}</b></span>`
    : '';
  return html`${out}${counter}`;
}

// O crítico na cena é sorteado a cada golpe com a chance do motor; só enfeite,
// não mexe no resultado da luta.
function rollCrit(dmg) {
  const crit = Math.random() < Number(dmg.dataset.crit);
  dmg.classList.toggle('crit', crit);
  dmg.querySelector('b').textContent = `-${crit ? dmg.dataset.critDmg : dmg.dataset.dmg}`;
  dmg.closest('.scn')?.querySelector(`.shk.s${dmg.dataset.slot}`)?.style.setProperty('--a', crit ? 1 : 0);
}

document.addEventListener('animationiteration', (e) => {
  if (e.target.matches?.('.dmg[data-crit]')) rollCrit(e.target);
});

