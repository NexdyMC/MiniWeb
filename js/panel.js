// Panel Style: layout, sizing, typography
let propTab = 'Style';
function row(host, icon, title, el) {
  const d = document.createElement('div');
  d.className = 'f';
  d.title = title;
  d.innerHTML = `${ic(icon)}`;
  d.appendChild(el);
  host.appendChild(d);
  return d;
}
function section(id, label) {
  const d = document.createElement('details');
  d.open = !closed[id];
  d.innerHTML = `<summary>${label}</summary>`;
  d.ontoggle = () => closed[id] = !d.open;
  $('#props').appendChild(d);
  return d;
}
// Satu baris tombol ikon, gaya editor flexbox DevTools
function toggles(host, id, label, items, initial, rotate) {
  const k = key(), own = (node().style[k] || {})[id], cur = own ?? effective(node())[id];
  const head = document.createElement('h5');
  head.innerHTML = `${label}: <em class="${own === undefined ? '' : 'own'}">${esc(cur ?? initial)}</em>`;
  const bar = document.createElement('div');
  bar.className = rotate ? 'seg rot' : 'seg';
  items.forEach(([v, icon]) => {
    const b = document.createElement('button');
    b.innerHTML = icon[0] === '=' ? icon.slice(1) : ic(icon);
    b.title = v;
    b.className = v === own ? 'on' : v === cur ? 'inh' : '';
    b.onclick = () => setProp({[id]: v === own ? '' : v});
    bar.appendChild(b);
  });
  host.append(head, bar);
}
// Kotak ketik + tombol pilihan
function combo(host, id, label, options) {
  const own = (node().style[key()] || {})[id], cur = own ?? effective(node())[id];
  const head = document.createElement('h5');
  head.textContent = label;
  const wrap = document.createElement('div');
  wrap.className = 'seg';
  const i = document.createElement('input');
  i.value = own === undefined ? '' : show(own);
  i.placeholder = cur === undefined ? '–' : show(cur);
  i.onchange = () => { const v = parse(id, i.value); if (v === null) i.classList.add('bad'); else setProp({[id]: v}); };
  const b = document.createElement('button');
  b.innerHTML = ic('arrow_drop_down');
  b.onclick = () => openPop(label, 'tune', picker(id, options));
  wrap.append(i, b);
  host.append(head, wrap);
}
const FLEX = ['flex','inline-flex'];
function layoutBox() {
  const n = node(), eff = effective(n), display = eff['layout.display'] || 'block';
  const box = section('layout', NAMES.layout);
  toggles(box, 'layout.display', 'display', [['block','crop_square'], ['inline-block','view_week'], ['flex','view_column'], ['grid','grid_view'], ['hidden','visibility_off']], 'block');
  const flex = FLEX.includes(display), grid = display === 'grid';
  const col = flex && (eff['flexgrid.direction'] || '').startsWith('col');
  const spread = [['start','align_justify_flex_start'], ['center','align_justify_center'], ['end','align_justify_flex_end'], ['between','align_justify_space_between'], ['around','align_justify_space_around'], ['evenly','align_justify_space_even']];
  if (flex) {
    toggles(box, 'flexgrid.direction', 'flex-direction', [['row','arrow_forward'], ['col','arrow_downward'], ['row-reverse','arrow_back'], ['col-reverse','arrow_upward']], 'row');
    toggles(box, 'flexgrid.wrap', 'flex-wrap', [['nowrap','arrow_right_alt'], ['wrap','wrap_text'], ['wrap-reverse','keyboard_return']], 'nowrap');
  }
  if (grid) {
    combo(box, 'flexgrid.cols', 'grid-cols', opt('1 2 3 4 5 6 12'));
    combo(box, 'flexgrid.rows', 'grid-rows', opt('1 2 3 4 5 6'));
  }
  if (flex || grid) {
    toggles(box, 'flexgrid.justify', 'justify-content', spread, 'normal', col);
    toggles(box, 'flexgrid.items', 'align-items', [['start','align_flex_start'], ['center','align_flex_center'], ['end','align_flex_end'], ['stretch','align_items_stretch'], ['baseline','text_fields']], 'normal', col);
    if (grid || (eff['flexgrid.wrap'] || '').startsWith('wrap'))
      toggles(box, 'flexgrid.content', 'align-content', [['start','align_start'], ['center','vertical_align_center'], ['end','align_end'], ['between','align_space_between'], ['around','align_space_around'], ['evenly','align_space_even']], 'normal', col);
    if (grid) toggles(box, 'flexgrid.justifyItems', 'justify-items', [['start','align_horizontal_left'], ['center','align_horizontal_center'], ['end','align_horizontal_right'], ['stretch','align_justify_stretch']], 'normal');
    combo(box, 'flexgrid.gap', 'gap', SPACE);
  }
  const parent = find(n.id)?.parent;
  const pd = parent && effective(parent)['layout.display'];
  if (FLEX.includes(pd) || pd === 'grid') {
    const self = section('self', 'Posisi di induk');
    toggles(self, 'self.align', 'align-self', [['auto','hdr_auto'], ['start','align_start'], ['center','vertical_align_center'], ['end','align_end'], ['stretch','align_self_stretch']], 'auto');
    if (pd === 'grid') toggles(self, 'self.justify', 'justify-self', [['auto','hdr_auto'], ['start','align_horizontal_left'], ['center','align_horizontal_center'], ['end','align_horizontal_right'], ['stretch','align_justify_stretch']], 'auto');
  }
}
function sizingBox(host) {
  const own = node().style[key()] || {}, eff = effective(node());
  [['Width', ['minw','w','maxw']], ['Height', ['minh','h','maxh']]].forEach(([label, list]) => {
    host.insertAdjacentHTML('beforeend', `<h5>${label}</h5>`);
    const line = document.createElement('div');
    line.className = 'trio';
    list.forEach((name, n) => {
      const id = 'sizing.' + name, [, , icon, options] = PROPS.find(p => p[0] === id);
      const cell = document.createElement('div');
      const title = [`min-${label}`, label, `max-${label}`][n].toLowerCase();
      cell.className = own[id] !== undefined ? 'set' : '';
      const b = document.createElement('button');
      b.innerHTML = ic(icon);
      b.title = 'Pilihan ' + title;
      b.onclick = () => openPop(title, icon, picker(id, options));
      const i = document.createElement('input');
      i.title = title;
      i.value = own[id] === undefined ? '' : show(own[id]);
      i.placeholder = eff[id] === undefined ? ['min','–','max'][n] : show(eff[id]);
      i.onchange = () => {
        const v = parse(id, i.value);
        if (v === null) cell.classList.add('bad'); else setProp({[id]: v});
      };
      cell.append(b, i);
      line.appendChild(cell);
    });
    host.appendChild(line);
  });
}
function props() {
  const box = $('#props'), top = box.scrollTop, n = node(), k = key(), eff = effective(n);
  box.innerHTML = '';
  const tabs = el(box, 'div', 'ptabs');
  ['Style','Atribut'].forEach(t => btnIn(tabs, t, t, () => { propTab = t; box.scrollTop = 0; render(); }, t === propTab));
  if (propTab === 'Atribut') { attrBox(box); box.scrollTop = top; return; }
  if (tablePath()) tableBox();
  if (listTarget()) listBox();
  layoutBox();
  const groups = {}, subs = {};
  PROPS.forEach(([id, , icon, options, sub]) => {
    const g = id.split('.')[0];
    if (g === 'layout' || g === 'flexgrid') return;
    if (g === 'typography') {
      if (!groups.typography) typoBox(groups.typography = section('typography', NAMES.typography));
      return;
    }
    if (g === 'sizing' && !groups.spacing) groups.spacing = htmlBox('spacing');
    if (g === 'sizing') {
      if (!groups.sizing) sizingBox(groups.sizing = section('sizing', NAMES.sizing));
      return;
    }
    if (g === 'backgrounds') {
      if (!groups.backgrounds) groups.backgrounds = htmlBox('backgrounds');
      return;
    }
    if (g === 'borders') {
      if (!groups.borders) groups.borders = htmlBox('borders');
      return;
    }
    if (g === 'effects') {
      if (!groups.effects) cardBox('effects', groups.effects = section('effects', NAMES.effects));
      return;
    }
    groups[g] = groups[g] || section(g, NAMES[g]);
    if (!subs[g + sub]) { subs[g + sub] = 1; groups[g].insertAdjacentHTML('beforeend', `<h5>${sub}</h5>`); }
    const own = (n.style[k] || {})[id];
    const name = id.split('.')[1];
    const s = choose(show(own ?? eff[id] ?? '–'), () => openPop(name, icon, picker(id, options)), own === undefined);
    const r = row(groups[g], icon, id.split('.')[1], s);
    if (id.endsWith('color')) r.firstChild.replaceWith(preview(id, eff));
    if (own !== undefined && k !== 'default') r.classList.add('set');
  });
  ['transitions','transforms'].forEach(g => cardBox(g, section(g, NAMES[g])));
  box.scrollTop = top;
}
