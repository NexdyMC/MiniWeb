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
// ---- borders: matrix + preset
const BMODES = {off:MODES.off, all:['select_all','All'], custom:MODES.custom};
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
