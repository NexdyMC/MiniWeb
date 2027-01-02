// Mengikat <template id="tpl-..."> di index.html ke desain
let lastBox = {};   // input border/radius yang terakhir dipilih

const spacingInfo = id => /^spacing\.([pm])([xytrbl]?)$/.exec(id);
const boxInfo = id => {
  for (const [name, x] of Object.entries(BOXES)) {
    if (x.all === id) return {name, x, parts: Object.keys(x.keys)};
    const part = Object.keys(x.keys).find(p => x.keys[p] === id);
    if (part) return {name, x, parts: [part]};
  }
};
const SIDE_GROUP = {'': ['t','r','b','l'], x: ['l','r'], y: ['t','b'], t: ['t'], r: ['r'], b: ['b'], l: ['l']};
// nilai satu properti (kosong kalau bagian-bagiannya tidak sama)
function readProp(style, id) {
  const same = list => list.every(v => v === list[0]) ? list[0] : undefined;
  const s = spacingInfo(id), box = boxInfo(id);
  if (s) return same(SIDE_GROUP[s[2]].map(d => sideOf(style, s[1], d)));
  if (box) return same(box.parts.map(p => partOf(style, box.x, p)));
  return style[id];
}
function writeProp(id, value) {
  const own = node().style[key()] || {}, s = spacingInfo(id), box = boxInfo(id);
  if (s) {
    const t = s[1], next = Object.fromEntries(SIDES.map(d => [d, sideOf(own, t, d)]));
    SIDE_GROUP[s[2]].forEach(d => next[d] = value);
    // ringkas jadi p, px/py, atau per sisi
    const out = Object.fromEntries(['', 'x', 'y', ...SIDES].map(x => ['spacing.' + t + x, '']));
    const same = (a, b) => next[a] && next[a] === next[b];
    if (same('t','b') && same('l','r') && same('t','l')) out['spacing.' + t] = next.t;
    else {
      if (same('t','b')) out['spacing.' + t + 'y'] = next.t; else { out['spacing.' + t + 't'] = next.t; out['spacing.' + t + 'b'] = next.b; }
      if (same('l','r')) out['spacing.' + t + 'x'] = next.l; else { out['spacing.' + t + 'l'] = next.l; out['spacing.' + t + 'r'] = next.r; }
    }
    return setProp(out);
  }
  if (box) {
    const next = Object.fromEntries(Object.keys(box.x.keys).map(p => [p, partOf(own, box.x, p)]));
    box.parts.forEach(p => next[p] = value);
    return setProp(pack(box.x, next));
  }
  setProp({[id]: value});
}
function htmlBox(name) {
  const box = $('#tpl-' + name).content.firstElementChild.cloneNode(true);
  const n = node(), k = key(), own = n.style[k] || {}, eff = effective(n);
  box.open = !closed[name];
  box.ontoggle = () => closed[name] = !box.open;

  box.querySelectorAll('input[data-prop]').forEach(i => {
    const id = i.dataset.prop, s = spacingInfo(id), b = boxInfo(id);
    const value = readProp(own, id), inherited = readProp(eff, id);
    i.value = value === undefined ? '' : show(value);
    if (inherited !== undefined) i.placeholder = show(inherited);
    i.disabled = !!(s && n.off?.[s[1] + k]) || !!(b && n.off?.[b.name + k]);
    if (value !== undefined) i.closest('.field')?.classList.add('set');
    if (b) i.onfocus = () => lastBox[b.name] = id;
    i.onchange = () => {
      const v = parse(b ? b.x.all : id, i.value);
      if (v === null) i.closest('.field')?.classList.add('bad'); else writeProp(id, v);
    };
  });
  box.querySelectorAll('[data-value]').forEach(btn => {
    const {prop, value} = btn.dataset, b = boxInfo(prop);
    // tombol border/radius berlaku untuk input terakhir yang dipilih
    const target = () => (b && lastBox[b.name]) || prop;
    const now = readProp(own, target());
    btn.title = btn.title || btn.textContent.trim();
    btn.className = now === value ? 'on' : readProp(eff, target()) === value ? 'inh' : '';
    btn.disabled = !!(b && n.off?.[b.name + k]);
    btn.onclick = () => writeProp(target(), now === value ? '' : value);
  });
  box.querySelectorAll('[data-color]').forEach(btn => {
    const id = btn.dataset.color, value = own[id] ?? eff[id];
    btn.firstElementChild.replaceWith(preview(id, eff));
    if (value) btn.querySelector('span').textContent = show(value);
    if (own[id] !== undefined) btn.classList.add('set');
    btn.onclick = () => openPop(btn.title, 'palette', colorPicker(id));
  });
  box.querySelectorAll('[data-matrix]').forEach(btn => {
    const t = btn.dataset.matrix;
    btn.onclick = () => openPop(t === 'm' ? 'Margin' : 'Padding', t === 'm' ? 'margin' : 'padding', matrix(t));
  });
  box.querySelectorAll('[data-off]').forEach(btn => {
    const name = btn.dataset.off, off = !!n.off?.[name + k];
    btn.classList.toggle('on', off);
    btn.onclick = () => cycleBox(name, off ? 'off' : 'custom', name + n.id + k);
  });
  $('#props').appendChild(box);
  return box;
}
