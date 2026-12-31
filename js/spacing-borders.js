// Matrix margin, padding, border
// Matrix margin / padding
const MODES = {off:['ban','Disable'], custom:['sliders','Custom'], y:['arrows-up-down','Vertikal'], x:['arrows-left-right','Horizontal'], all:['select_all','Semua sisi']};
// Pindah mode. Saat disable, nilai lama disimpan supaya bisa dipulihkan
function cycle(t, mode, id) {
  const keys = Object.keys(MODES), next = keys[(keys.indexOf(mode) + 1) % keys.length];
  const slot = t + key(), own = node().style[key()] || {};
  const clear = Object.fromEntries(['', 'x', 'y', ...SIDES].map(x => ['spacing.' + t + x, '']));
  modes[id] = next;
  if (next === 'off') {
    const saved = Object.fromEntries(Object.keys(clear).filter(k => own[k] !== undefined).map(k => [k, own[k]]));
    // di hover/responsive/dark harus ditulis 0 supaya tidak ikut default
    if (key() !== 'default') clear['spacing.' + t] = '0';
    setProp(clear);
    (node().off = node().off || {})[slot] = saved;
    render();
  } else if (mode === 'off') {
    const saved = node().off[slot];
    setProp({...clear, ...saved});
    delete node().off[slot];
    render();
  } else drawPop();
}
function matrix(t) {
  return body => {
    const n = node(), own = n.style[key()] || {}, eff = effective(n), id = t + n.id + key();
    const val = Object.fromEntries(SIDES.map(d => [d, sideOf(own, t, d)]));
    const has = x => own['spacing.' + t + x] !== undefined;
    const mode = n.off?.[t + key()] ? 'off' : (modes[id] !== 'off' && modes[id]) || (SIDES.some(has) || (has('x') && has('y')) ? 'custom' : has('y') ? 'y' : has('x') ? 'x' : 'all');
    const grid = document.createElement('div');
    grid.className = 'matrix';
    const write = (d, v) => {
      const next = {...val};
      (mode === 'all' ? SIDES : mode === 'y' ? ['t','b'] : mode === 'x' ? ['l','r'] : [d]).forEach(x => next[x] = v);
      const out = Object.fromEntries(['', 'x', 'y', ...SIDES].map(x => ['spacing.' + t + x, '']));
      const same = (a, b) => next[a] && next[a] === next[b];
      if (same('t','b') && same('l','r') && same('t','l')) out['spacing.' + t] = next.t;
      else {
        if (same('t','b')) out['spacing.' + t + 'y'] = next.t; else { out['spacing.' + t + 't'] = next.t; out['spacing.' + t + 'b'] = next.b; }
        if (same('l','r')) out['spacing.' + t + 'x'] = next.l; else { out['spacing.' + t + 'l'] = next.l; out['spacing.' + t + 'r'] = next.r; }
      }
      setProp(out);
    };
    [['t','arrow-up'], ['l','arrow-left'], ['r','arrow-right'], ['b','arrow-down']].forEach(([d, icon]) => {
      const l = document.createElement('label');
      l.style.gridArea = d;
      l.innerHTML = `${ic(icon)}`;
      const i = document.createElement('input');
      i.value = val[d] === undefined ? '' : show(val[d]);
      i.placeholder = show(sideOf(eff, t, d) ?? '–');
      i.disabled = mode === 'off' || (mode === 'y' && (d === 'l' || d === 'r')) || (mode === 'x' && (d === 't' || d === 'b'));
      i.onchange = () => {
        const v = parse('spacing.' + t, i.value);
        if (v === null) drawPop(); else write(d, v);
      };
      l.appendChild(i);
      grid.appendChild(l);
    });
    const b = document.createElement('button');
    b.style.gridArea = 'c';
    b.title = 'Klik untuk ganti mode';
    b.innerHTML = `${ic(MODES[mode][0])}<small>${MODES[mode][1]}</small>`;
    b.onclick = () => cycle(t, mode, id);
    grid.appendChild(b);
    body.appendChild(grid);
  };
}
function choose(label, onclick, dim) {
  const b = document.createElement('button');
  b.className = dim ? 'pick dim' : 'pick';
  b.textContent = label;
  b.onclick = onclick;
  return b;
}
function spacing(host) {
  [['m','margin','Margin'], ['p','padding','Padding']].forEach(([t, icon, name]) => {
    const eff = effective(node()), v = SIDES.map(d => show(sideOf(eff, t, d) ?? '–'));
    row(host, icon, name, choose(name + '  ' + (node().off?.[t + key()] ? 'off' : v.join(' ')), () => openPop(name, icon, matrix(t)), v.every(x => x === '–')));
  });
}
// ---- borders: matrix + preset
const BMODES = {off:MODES.off, all:['select_all','All'], custom:MODES.custom};
let picked = {};
function boxMatrix(host, name, label) {
  const x = BOXES[name], n = node(), k = key(), own = n.style[k] || {}, eff = effective(n);
  const slot = name + k, id = name + n.id + k, parts = Object.keys(x.keys);
  const val = Object.fromEntries(parts.map(p => [p, partOf(own, x, p)]));
  const uneven = parts.some(p => val[p] !== val[parts[0]]);
  const mode = n.off?.[slot] ? 'off' : uneven ? 'custom' : modes[id] === 'custom' ? 'custom' : 'all';
  const target = () => mode === 'all' ? parts : x.cells[picked[name]];
  const write = (list, v) => { const next = {...val}; list.forEach(p => next[p] = v); setProp(pack(x, next)); };
  // nilai satu sel: kosong kalau bagiannya tidak seragam
  const cellValue = (get, list) => list.every(p => get(p) === get(list[0])) ? get(list[0]) : undefined;
  const input = (value, hint, fn) => {
    const i = document.createElement('input');
    i.value = value === undefined ? '' : show(value);
    i.placeholder = hint;
    i.disabled = mode === 'off';
    i.onchange = () => { const v = parse(x.all, i.value); if (v === null) i.classList.add('bad'); else fn(v); };
    return i;
  };
  el(host, 'h5', '', label);
  const grid = el(host, 'div', 'matrix'), cells = {}, chips = {};
  const arrows = Object.fromEntries(DIRS);
  const mark = () => {
    Object.entries(cells).forEach(([c, l]) => l.classList.toggle('pick', mode === 'custom' && c === picked[name]));
    const list = target(), cur = list && cellValue(p => val[p], list);
    Object.entries(chips).forEach(([v, b]) => { b.className = v === cur ? 'on' : ''; b.disabled = mode === 'off' || !list; });
  };
  ['tl','t','tr','l','c','r','bl','b','br'].forEach(c => {
    if (c === 'c') {
      btnIn(grid, `${ic(BMODES[mode][0])}<small>${BMODES[mode][1]}</small>`, 'Klik untuk ganti mode', () => cycleBox(name, mode, id));
      return;
    }
    const list = x.cells[c];
    if (!list) return el(grid, 'span');
    const l = cells[c] = el(grid, 'label', '', ic(arrows[c]));
    l.title = c;
    const i = input(cellValue(p => val[p], list), show(cellValue(p => partOf(eff, x, p), list) ?? '–'), v => write(mode === 'all' ? parts : list, v));
    i.onfocus = () => { picked[name] = c; mark(); };
    l.appendChild(i);
  });
  const row = el(host, 'div', 'chips');
  x.presets.forEach(v => chips[v] = btnIn(row, v, label + ' ' + v, () => {
    const list = target();
    write(list, cellValue(p => val[p], list) === v ? '' : v);
  }));
  const list = target();
  const custom = input(list && cellValue(p => val[p], list), mode === 'custom' ? 'custom: klik kotak dulu' : 'custom', v => { const t = target(); if (t) write(t, v); });
  custom.className = 'custom';
  host.appendChild(custom);
  mark();
}
// Disable -> All -> Custom
function cycleBox(name, mode, id) {
  const x = BOXES[name], slot = name + key(), own = node().style[key()] || {};
  const next = {off:'all', all:'custom', custom:'off'}[mode];
  const keys = [x.all, ...Object.values(x.keys)], clear = Object.fromEntries(keys.map(k => [k, '']));
  modes[id] = next;
  if (next === 'off') {
    const saved = Object.fromEntries(keys.filter(k => own[k] !== undefined).map(k => [k, own[k]]));
    if (key() !== 'default') clear[x.all] = x.off;
    setProp(clear);
    (node().off = node().off || {})[slot] = saved;
    render();
  } else if (mode === 'off') {
    const saved = node().off[slot];
    delete node().off[slot];
    setProp({...clear, ...saved});
  } else render();
}
function colorRow(host, id, title) {
  const own = (node().style[key()] || {})[id], eff = effective(node());
  const b = choose(show(own ?? eff[id] ?? 'Warna'), () => openPop(title, 'palette', colorPicker(id)), own === undefined);
  row(host, 'palette', title, b).firstChild.replaceWith(preview(id, eff));
}
