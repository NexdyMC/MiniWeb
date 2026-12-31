// Popup warna: solid, gradient, custom, gambar
let colorTab = 'Solid', alpha = 100, stop = 'from', palTop = 0;
const DIRS = [['t','north'], ['tr','north_east'], ['r','east'], ['br','south_east'], ['b','south'], ['bl','south_west'], ['l','west'], ['tl','north_west']];
const STOPS = ['from','via','to'];
const images = () => Object.keys(fonts).filter(n => n.startsWith('img-'));
function el(parent, tag, cls, html = '') {
  const e = document.createElement(tag);
  e.className = cls || ''; e.innerHTML = html; parent.appendChild(e);
  return e;
}
function btnIn(parent, html, title, fn, on) {
  const b = el(parent, 'button', on ? 'on' : '', html);
  b.title = title; b.onclick = fn;
  return b;
}
// Tabel warna: satu komponen dipakai Solid dan Gradient
function palette(body, base, set) {
  const top = el(body, 'div', 'pal basic');
  btnIn(top, ic('colorize'), 'Sample color', () => {
    if (!window.EyeDropper) return alert('Browser ini belum mendukung pipet. Coba Chrome atau Edge.');
    new EyeDropper().open().then(r => set(`[${r.sRGBHex}]`)).catch(() => {});
  });
  const swatchButton = (parent, value, label) => {
    const b = btnIn(parent, label || '', value || 'Reset', () => set(value), value === base);
    if (value === 'transparent') b.classList.add('checker');
    else if (value) b.style.background = swatch(value);
  };
  swatchButton(top, '', ic('block'));
  ['white','black','transparent'].forEach(c => swatchButton(top, c));
  const scroll = el(body, 'div', 'palscroll'), grid = el(scroll, 'div', 'pal');
  SHADES.forEach(n => el(grid, 'b', '', n));
  Object.keys(PAL).forEach(f => SHADES.forEach(n => swatchButton(grid, f + '-' + n)));
  scroll.onscroll = () => palTop = scroll.scrollTop;
  requestAnimationFrame(() => scroll.scrollTop = palTop);
}
function colorPicker(id) {
  return body => {
    const group = id.split('.')[0], name = id.split('.')[1];
    const rich = id === 'typography.color' || id === 'backgrounds.color';
    const G = k => group + '.' + k;
    const own = node().style[key()] || {}, eff = effective(node());
    const tabs = rich ? ['Solid','Gradient','Custom','Gambar'] : ['Solid','Custom'];
    const tab = tabs.includes(colorTab) ? colorTab : 'Solid';
    const bar = el(body, 'div', 'tabs');
    tabs.forEach(t => btnIn(bar, t, t, () => { colorTab = t; drawPop(); }, t === tab));
    // teks bergradasi / bergambar harus dipotong mengikuti huruf
    const clip = group === 'typography' ? ' bg-clip-text text-transparent' : '';
    const stopKeys = STOPS.flatMap(s => [G(s), G(s + 'Pos')]);
    const clear = keys => Object.fromEntries(keys.map(k => [k, '']));
    const solid = value => {
      const changes = {...(rich ? clear([...stopKeys, G('gradient'), G('image')]) : {}), [id]: value};
      // di hover/dark/responsive, matikan gradient atau gambar warisan
      const inherited = eff[G('gradient')] || eff[G('image')];
      if (rich && value && key() !== 'default' && inherited) changes[G('gradient')] = 'bg-none';
      setProp(changes);
    };
    const alphaBar = base => {
      const op = el(body, 'label', 'alpha', `${ic('opacity')}<input type="range" min="0" max="100" step="5" value="${alpha}"><b>${alpha}%</b>`);
      const range = op.querySelector('input');
      range.style.setProperty('--c', base ? cssColor(base) : '#fff');
      range.oninput = () => op.lastChild.textContent = range.value + '%';
      range.onchange = () => { alpha = +range.value; if (base) solid(alpha < 100 ? base + '/' + alpha : base); };
    };
    const [base, a] = (own[id] || '').split('/');
    if (own[id]) alpha = a === undefined ? 100 : +a;
    const withAlpha = c => c && alpha < 100 ? c + '/' + alpha : c;

    if (tab === 'Solid') {
      alphaBar(base);
      palette(body, base, c => solid(withAlpha(c)));
    } else if (tab === 'Custom') {
      alphaBar(base);
      const hex = /^\[#([0-9a-f]{6})\]$/.exec(base);
      const wheel = el(body, 'input', 'wheel');
      wheel.type = 'color';
      wheel.value = hex ? '#' + hex[1] : '#22d3ee';
      wheel.onchange = () => solid(withAlpha(`[${wheel.value}]`));
      const text = el(body, 'input', 'custom');
      text.placeholder = '#22d3ee';
      text.value = base.startsWith('[') ? show(base) : '';
      text.onchange = () => {
        const v = parse(id, text.value);
        if (v === null) text.classList.add('bad'); else solid(withAlpha(v.split('/')[0]));
      };
    } else if (tab === 'Gradient') {
      const current = (eff[G('gradient')] || '').split(' ')[0];
      const type = current.startsWith('bg-radial') ? 'radial' : current.startsWith('bg-conic') ? 'conic' : 'linear';
      // pasang gradient; isi warna awal kalau belum ada
      const apply = (cls, extra = {}) => setProp({
        [G('image')]: '', ...(clip ? {[id]: ''} : {}),
        [G('gradient')]: cls + clip,
        [G('from')]: eff[G('from')] || 'cyan-400',
        [G('to')]: eff[G('to')] || 'indigo-500', ...extra});
      const line = el(body, 'div', 'seg');
      const select = el(line, 'select', 'gtype', ['linear','radial','conic'].map(t => `<option${t === type ? ' selected' : ''}>${t}</option>`).join(''));
      select.onchange = () => apply({linear:'bg-linear-to-r', radial:'bg-radial', conic:'bg-conic'}[select.value]);
      if (type === 'linear') DIRS.forEach(([d, icon]) => btnIn(line, ic(icon), d, () => apply('bg-linear-to-' + d), current === 'bg-linear-to-' + d));
      if (type === 'conic') [0,45,90,135,180,270].forEach(deg => btnIn(line, deg + '°', deg + ' derajat', () => apply('bg-conic-' + deg), current === 'bg-conic-' + deg));
      const hasVia = !!eff[G('via')];
      if (stop === 'via' && !hasVia) stop = 'from';
      (hasVia ? STOPS : ['from','to']).forEach(s => {
        const [c, o] = (eff[G(s)] || '').split('/');
        const rowEl = el(body, 'div', s === stop ? 'stop on' : 'stop');
        const pick = btnIn(rowEl, '', 'Pilih warna ' + s, () => { stop = s; drawPop(); });
        pick.append(dot(c), s);
        const number = (value, title, step, fn) => {
          const i = el(rowEl, 'input');
          i.type = 'number'; i.min = 0; i.max = 100; i.step = step; i.value = value; i.title = title;
          i.placeholder = title;
          i.onchange = () => fn(i.value === '' ? '' : Math.min(100, Math.max(0, Math.round(+i.value))));
        };
        number(o ?? 100, 'opacity', 5, v => apply(current || 'bg-linear-to-r', {[G(s)]: c ? c + (v === '' || v === 100 ? '' : '/' + v) : ''}));
        number((eff[G(s + 'Pos')] || '').replace('%', ''), 'posisi %', 5, v => apply(current || 'bg-linear-to-r', {[G(s + 'Pos')]: v === '' ? '' : v + '%'}));
      });
      btnIn(body, hasVia ? ic('remove') + ' hapus via' : ic('add') + ' tambah via', 'via', () => {
        stop = hasVia ? 'from' : 'via';
        apply(current || 'bg-linear-to-r', hasVia ? {[G('via')]: '', [G('viaPos')]: ''} : {[G('via')]: 'purple-500'});
      }).className = 'wide-btn';
      const [sc, so] = (eff[G(stop)] || '').split('/');
      palette(body, sc, c => apply(current || 'bg-linear-to-r', {[G(stop)]: c && so ? c + '/' + so : c}));
    } else {
      const used = (eff[G('image')] || '').split(' ')[0].replace('bgi-', '');
      const use = n => setProp({
        ...clear([...stopKeys, G('gradient')]), ...(clip && n ? {[id]: ''} : {}),
        [G('image')]: n ? 'bgi-' + n + clip : ''});
      const zone = el(body, 'label', 'drop', fonts[used] ? '' : `${ic('add_photo_alternate')}<b>Seret gambar ke sini</b><small>atau klik</small>`);
      if (fonts[used]) el(zone, 'img', 'shot').src = fonts[used];
      const file = el(zone, 'input');
      file.type = 'file'; file.accept = 'image/*'; file.hidden = true;
      const upload = list => [...list].filter(f => f.type.startsWith('image/')).forEach(f => {
        const n = 'img-' + f.name.replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const reader = new FileReader();
        reader.onload = () => { fonts[n] = reader.result; if (db) store().put(reader.result, n); use(n); fontsChanged(); };
        reader.readAsDataURL(f);
      });
      file.onchange = () => upload(file.files);
      zone.ondragover = e => { e.preventDefault(); zone.classList.add('over'); };
      zone.ondragleave = () => zone.classList.remove('over');
      zone.ondrop = e => { e.preventDefault(); zone.classList.remove('over'); upload(e.dataTransfer.files); };
      const thumbs = el(body, 'div', 'thumbs');
      btnIn(thumbs, ic('block'), 'Tanpa gambar', () => use(''));
      images().forEach(n => { btnIn(thumbs, '', n.slice(4), () => use(n), n === used).style.backgroundImage = `url("${fonts[n]}")`; });
      toggles(body, G('imgSize'), 'size', [['bg-auto','=auto'], ['bg-cover','=cover'], ['bg-contain','=contain']], 'bg-auto');
      el(body, 'h5', '', 'position');
      const pos = el(body, 'div', 'grid9');
      ['top-left','top','top-right','left','center','right','bottom-left','bottom','bottom-right'].forEach(p =>
        btnIn(pos, ic('fiber_manual_record'), p, () => setProp({[G('imgPos')]: 'bg-' + p}), eff[G('imgPos')] === 'bg-' + p));
      toggles(body, G('imgRepeat'), 'repeat', [['bg-no-repeat','close'], ['bg-repeat-x','swap_horiz'], ['bg-repeat-y','swap_vert'], ['bg-repeat','grid_view']], 'bg-repeat');
    }
  };
}
// kotak kecil di panel: warna solid, gradient, atau gambar
function preview(id, eff) {
  const g = id.split('.')[0], box = dot(eff[id]);
  if (!id.endsWith('.color') || g === 'borders') return box;
  const image = (eff[g + '.image'] || '').split(' ')[0].replace('bgi-', '');
  const grad = eff[g + '.gradient'];
  if (fonts[image]) { box.className = 'dot'; box.style.background = `url("${fonts[image]}") center/cover`; }
  else if (grad && grad !== 'bg-none') {
    box.className = 'dot';
    box.style.background = `linear-gradient(90deg,${STOPS.map(s => eff[g + '.' + s]).filter(Boolean).map(cssColor).join(',')})`;
  }
  return box;
}
function picker(id, options) {
  if (id.toLowerCase().endsWith('color')) return colorPicker(id);
  return body => {
    const own = (node().style[key()] || {})[id], grid = document.createElement('div');
    const isColor = false;
    grid.className = isColor ? 'opts colors' : 'opts';
    ['', ...options].forEach(o => {
      const b = document.createElement('button');
      b.title = o || 'Reset';
      if (isColor && o) b.style.background = swatch(o); else if (o) b.textContent = o; else b.innerHTML = ic('block');
      if (o === (own || '')) b.className = 'on';
      b.onclick = () => setProp({[id]: o});
      grid.appendChild(b);
    });
    body.appendChild(grid);
    if (['layout.display','flexgrid.direction','flexgrid.wrap','flexgrid.justify','flexgrid.items','typography.align','effects.shadow','borders.style','borders.olStyle'].includes(id)) return;
    const custom = own && !options.includes(own);
    const i = document.createElement('input');
    i.className = custom ? 'custom on' : 'custom';
    i.placeholder = isColor ? 'Custom: #22d3ee' : 'Custom: 350px, 50%, 20';
    i.value = custom ? show(own) : '';
    i.onchange = () => {
      const v = parse(id, i.value);
      if (v === null) { i.classList.add('bad'); i.title = 'Nilai tidak dikenali'; }
      else setProp({[id]: v});
    };
    body.appendChild(i);
  };
}
