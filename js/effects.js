// Effects, transitions, transforms
// ---- daftar tambah lewat tombol + (Effects, Transitions, Transforms)
// kartu: [nama, label, ikon, baris, kunci warna]; baris: [kunci, label, pilihan, nilai awal, nilai mati, satuan custom]
const BLUR = opt('xs sm md lg xl 2xl 3xl'), MS = opt('75 100 150 200 300 500 700 1000');
const one = (name, label, icon, options, initial, off, color) => [name, label, icon, [[name, '', options, initial, off]], color];
const STEP = opt('0 1 2 4 8 12 16 1/2 full'), angle = opt('1 2 3 6 12');
const CARDS = {
  effects: [
    one('shadow','Box shadow','filter_none', opt('2xs xs sm md lg xl 2xl'), 'md', 'none', 'shadowColor'),
    one('inset','Inset shadow','select_all', opt('2xs xs sm'), 'sm', 'none', 'insetColor'),
    one('ring','Ring','radio_button_unchecked', opt('1 2 4 8'), '2', '0', 'ringColor'),
    one('text','Text shadow','title', opt('2xs xs sm md lg'), 'sm', 'none', 'textColor'),
    one('blur','Layer blur','blur_on', BLUR, 'sm', 'none'),
    one('backdrop','Background blur','blur_linear', BLUR, 'md', 'none'),
    one('blend','Blend mode','layers', opt('multiply screen overlay darken lighten difference exclusion soft-light hard-light color-dodge'), 'multiply', 'normal')
  ],
  transitions: [
    ['transition','Transition','timeline', [
      ['property','property', opt('all colors opacity shadow transform'), 'all', 'none'],
      ['duration','duration (ms)', MS, '300', undefined, 'ms'],
      ['ease','ease', opt('linear in out in-out'), 'in-out'],
      ['delay','delay (ms)', MS, undefined, undefined, 'ms']]],
    one('animate','Animation','animation', opt('spin ping pulse bounce'), 'spin', 'none')
  ],
  transforms: [
    ['rotate','Rotate','rotate_right', [['rotate','derajat', opt('1 3 6 12 45 90 180'), '45', '0', 'deg']]],
    ['scale','Scale','zoom_out_map', [['scale','persen', opt('50 75 90 95 105 110 125 150'), '110', '100', '%']]],
    ['translate','Translate','open_with', [['tx','X', STEP, '4', '0', 'px'], ['ty','Y', STEP, undefined, '0', 'px']]],
    ['skew','Skew','transform', [['skx','X', angle, '6', '0', 'deg'], ['sky','Y', angle, undefined, '0', 'deg']]]
  ]
};
Object.entries({
  effects: {inset:'inset-shadow-', ring:'ring-', text:'text-shadow-', blur:'blur-', backdrop:'backdrop-blur-', blend:'mix-blend-', shadowColor:'shadow-', insetColor:'inset-shadow-', ringColor:'ring-', textColor:'text-shadow-'},
  transitions: {property:'transition-', duration:'duration-', ease:'ease-', delay:'delay-', animate:'animate-'},
  transforms: {rotate:'rotate-', scale:'scale-', tx:'translate-x-', ty:'translate-y-', skx:'skew-x-', sky:'skew-y-', origin:'origin-'}
}).forEach(([g, list]) => Object.entries(list).forEach(([k, v]) => PRE[g + '.' + k] = v));
const WITH_ORIGIN = ['rotate','scale','skew'];
const ORIGINS = ['top-left','top','top-right','left','center','right','bottom-left','bottom','bottom-right'];
function cardOn(g, x) {
  const eff = effective(node());
  return x[3].some(([k, , , , off]) => off !== undefined && eff[g + '.' + k] !== undefined && eff[g + '.' + k] !== off);
}
function addCard(g) {
  return body => CARDS[g].forEach(x => {
    const [, label, icon, rows] = x;
    const start = Object.fromEntries(rows.filter(r => r[3]).map(r => [g + '.' + r[0], r[3]]));
    const b = btnIn(body, `${ic(icon)} ${label}`, label, () => { setProp(start); pop.remove(); pop = null; });
    b.className = 'fxitem';
    b.disabled = cardOn(g, x);
  });
}
function removeCard(g, [name, , , rows, color]) {
  const keys = rows.map(r => g + '.' + r[0]);
  if (color) keys.push(g + '.' + color);
  // origin dipakai bersama: hapus hanya kalau ini pemakai terakhir
  if (WITH_ORIGIN.includes(name) && !CARDS[g].some(x => x[0] !== name && WITH_ORIGIN.includes(x[0]) && cardOn(g, x))) keys.push(g + '.origin');
  setProp(Object.fromEntries(keys.map(k => [k, ''])));
  // masih ada warisan dari kondisi default -> matikan di kondisi ini
  const eff = effective(node());
  const off = rows.filter(([k, , , , v]) => v !== undefined && eff[g + '.' + k] !== undefined && eff[g + '.' + k] !== v);
  if (off.length) { hist.pop(); setProp(Object.fromEntries(off.map(r => [g + '.' + r[0], r[4]]))); }
}
// ketikan bebas, termasuk nilai negatif
function freeValue(text, unit) {
  const v = text.trim().toLowerCase();
  if (!v) return '';
  if (/^\d+$/.test(v)) return v;
  if (unit === 'ms') return null;
  if (/^-?\d+(\.\d+)?$/.test(v)) return `[${v}${unit}]`;
  return /^-?\d+(\.\d+)?(px|rem|%|deg)$/.test(v) ? `[${v}]` : null;
}
function slider(host, label, value, fn) {
  const op = el(host, 'label', 'alpha', `<small>${label}</small><input type="range" min="0" max="100" step="5" value="${value}"><b>${value}%</b>`);
  const range = op.querySelector('input');
  range.style.setProperty('--c', '#22d3ee');
  range.oninput = () => op.lastChild.textContent = range.value + '%';
  range.onchange = () => fn(+range.value);
}
function cardBox(g, host) {
  const add = el(host.querySelector('summary'), 'button', 'fxadd', ic('add'));
  add.title = 'Tambah ' + NAMES[g];
  add.onclick = e => { e.preventDefault(); openPop(add.title, 'add', addCard(g)); };
  const eff = effective(node()), own = node().style[key()] || {}, used = CARDS[g].filter(x => cardOn(g, x));
  used.forEach(x => {
    const [name, label, icon, rows, color] = x;
    const card = el(host, 'div', 'fx'), head = el(card, 'div', 'fxhead', `${ic(icon)}<b>${label}</b>`);
    btnIn(head, ic('delete'), 'Hapus ' + label, () => removeCard(g, x));
    if (color) colorRow(card, g + '.' + color, 'Warna ' + label.toLowerCase());
    rows.forEach(([k, sub, options, initial, , unit]) => {
      const id = g + '.' + k;
      if (sub) el(card, 'h5', '', sub);
      if (k === 'blend') {
        const select = el(card, 'select', 'fxselect', options.map(o => `<option${o === eff[id] ? ' selected' : ''}>${o}</option>`).join(''));
        select.onchange = () => setProp({[id]: select.value});
        return;
      }
      const chips = el(card, 'div', 'chips');
      // baris opsional bisa dilepas dengan klik ulang
      options.forEach(o => btnIn(chips, o, label + ' ' + (sub ? sub + ' ' : '') + o, () => setProp({[id]: !initial && own[id] === o ? '' : o}), eff[id] === o));
      if (!unit) return;
      const i = el(card, 'input', 'custom');
      i.placeholder = 'custom';
      i.value = eff[id] === undefined || options.includes(eff[id]) ? '' : show(eff[id]);
      i.onchange = () => { const v = freeValue(i.value, unit); if (v === null) i.classList.add('bad'); else setProp({[id]: v}); };
    });
    if (WITH_ORIGIN.includes(name)) {
      el(card, 'h5', '', 'origin');
      const grid = el(card, 'div', 'grid9');
      ORIGINS.forEach(o => btnIn(grid, ic('fiber_manual_record'), o, () => setProp({[g + '.origin']: o}), (eff[g + '.origin'] || 'center') === o));
    }
    if (color) {
      const [base, a] = (eff[g + '.' + color] || '').split('/');
      slider(card, 'warna', a ?? 100, v => setProp({[g + '.' + color]: (base || 'black') + (v < 100 ? '/' + v : '')}));
    }
  });
  if (g === 'effects') slider(el(host, 'div', 'fx'), 'opacity', eff['effects.opacity'] ?? 100, v => setProp({'effects.opacity': v === 100 && key() === 'default' ? '' : String(v)}));
}
function bordersBox(host) {
  const n = node(), own = n.style[key()] || {}, eff = effective(n);
  const popup = (id, title, icon, options) => () => openPop(title, icon, picker(id, options));
  const styles = opt('solid dashed dotted double none');
  colorRow(host, 'borders.color', 'Warna border');
  boxMatrix(host, 'bw', 'Border');
  boxMatrix(host, 'br', 'Radius');
  el(host, 'h5', '', 'Style');
  row(host, 'line_style', 'Style border', choose(eff['borders.style'] || 'solid', popup('borders.style', 'Style border', 'line_style', styles), own['borders.style'] === undefined));
  el(host, 'h5', '', 'Outline');
  colorRow(host, 'borders.olColor', 'Warna outline');
  const line = el(host, 'div', 'trio');
  const field = (id, title, icon, options, hint) => {
    const cell = el(line, 'div', own[id] !== undefined ? 'set' : '');
    btnIn(cell, ic(icon), 'Pilihan ' + title, popup(id, title, icon, options));
    const i = el(cell, 'input');
    i.title = title;
    i.value = own[id] === undefined ? '' : show(own[id]);
    i.placeholder = show(eff[id] ?? hint);
    if (id === 'borders.olStyle') { i.readOnly = true; i.onclick = popup(id, title, icon, options); }
    else i.onchange = () => { const v = parse(id, i.value); if (v === null) cell.classList.add('bad'); else setProp({[id]: v}); };
  };
  field('borders.olWidth', 'tebal outline', 'line_weight', opt('0 1 2 4 8'), 'tebal');
  field('borders.olStyle', 'style outline', 'line_style', styles, 'style');
  field('borders.olOffset', 'offset outline', 'open_in_full', opt('0 1 2 4 8'), 'offset');
}
