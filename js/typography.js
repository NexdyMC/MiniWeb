// Font dan setelan teks
// ---- font custom
let fonts = {}, db = null, tab = 'Basics';
const fontFace = names => names.filter(n => !n.startsWith('img-')).map(n => `@font-face{font-family:'${n}';src:url(${fonts[n]})}`).join('');
const fontUtil = names => names.map(n => n.startsWith('img-') ? `@utility bgi-${n}{background-image:url("${fonts[n]}")}` : `@utility ff-${n}{font-family:'${n}'}`).join('');
const usedFonts = () => Object.keys(fonts).filter(f => new RegExp('"(ff|bgi)-' + f + '[ "]').test(JSON.stringify(root)));
const store = () => db.transaction('f', 'readwrite').objectStore('f');
function fontsChanged() {
  $('#fontfaces').textContent = fontFace(Object.keys(fonts));
  render();
}
function addFonts(files) {
  [...files].forEach(file => {
    if (!/\.(ttf|otf|woff2?)$/i.test(file.name)) return alert('Hanya .ttf, .otf, .woff, .woff2');
    const name = file.name.replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const r = new FileReader();
    r.onload = () => { fonts[name] = r.result; if (db) store().put(r.result, name); fontsChanged(); };
    r.readAsDataURL(file);
  });
}
function fontPop(upload) {
  return body => {
    const own = (node().style[key()] || {})['typography.family'];
    if (upload) {
      const zone = document.createElement('label');
      zone.className = 'drop';
      zone.innerHTML = `${ic('upload_file')}<b>Seret font ke sini</b><small>.ttf .otf .woff .woff2 · atau klik</small><input type="file" multiple accept=".ttf,.otf,.woff,.woff2" hidden>`;
      zone.lastChild.onchange = e => addFonts(e.target.files);
      zone.ondragover = e => { e.preventDefault(); zone.classList.add('over'); };
      zone.ondragleave = () => zone.classList.remove('over');
      zone.ondrop = e => { e.preventDefault(); zone.classList.remove('over'); addFonts(e.dataTransfer.files); };
      body.appendChild(zone);
    }
    const builtin = upload ? [] : [['', 'Default'], ['font-sans', 'Sans'], ['font-serif', 'Serif'], ['font-mono', 'Mono']];
    builtin.concat(Object.keys(fonts).filter(f => !f.startsWith('img-')).map(f => ['ff-' + f, f])).forEach(([value, label]) => {
      const line = document.createElement('div');
      line.className = 'fontrow';
      const b = document.createElement('button');
      b.textContent = label;
      b.className = value === (own || '') ? 'on' : '';
      b.style.fontFamily = value.startsWith('ff-') ? `'${label}'` : value.replace('font-', '').replace('sans', 'sans-serif').replace('mono', 'monospace');
      b.onclick = () => setProp({'typography.family': value});
      line.appendChild(b);
      if (value.startsWith('ff-')) {
        const x = document.createElement('button');
        x.innerHTML = ic('delete');
        x.title = 'Hapus font';
        x.onclick = () => { delete fonts[label]; if (db) store().delete(label); fontsChanged(); };
        line.appendChild(x);
      }
      body.appendChild(line);
    });
    if (upload && Object.keys(fonts).every(f => f.startsWith('img-'))) body.insertAdjacentHTML('beforeend', '<h5>Belum ada font yang diupload</h5>');
  };
}
// ---- popup setelan teks
const T = 'typography.';
const textAlign = [['left','format_align_left'], ['center','format_align_center'], ['right','format_align_right'], ['justify','format_align_justify']];
const words = list => list.map(v => [v, '=' + v]);
function textSettings(body) {
  const e = effective(node()), tabs = document.createElement('div');
  tabs.className = 'tabs';
  ['Basics','Details'].forEach(name => {
    const b = document.createElement('button');
    b.textContent = name;
    b.className = tab === name ? 'on' : '';
    b.onclick = () => { tab = name; drawPop(); };
    tabs.appendChild(b);
  });
  const view = document.createElement('div');
  view.className = 'preview';
  view.textContent = node().text || 'Preview teks';
  const fam = e[T+'family'] || '';
  Object.assign(view.style, {
    textAlign: e[T+'align'] || 'left', textDecorationLine: (e[T+'decoration'] || 'none').replace('no-underline', 'none'),
    textTransform: (e[T+'case'] || 'none').replace('normal-case', 'none'), fontStyle: e[T+'italic'] === 'italic' ? 'italic' : 'normal',
    fontWeight: {light:300, medium:500, semibold:600, bold:700, black:900}[e[T+'weight']] || 400,
    fontFamily: fam.startsWith('ff-') ? `'${fam.slice(3)}'` : {'font-serif':'serif', 'font-mono':'monospace'}[fam] || 'sans-serif'
  });
  body.append(tabs, view);
  const row2 = (id, label, items, initial) => toggles(body, T + id, label, items, initial);
  if (tab === 'Basics') {
    row2('align', 'Alignment', textAlign, 'left');
    row2('decoration', 'Decoration', [['no-underline','remove'], ['underline','format_underlined'], ['line-through','format_strikethrough'], ['overline','format_overline']], 'no-underline');
    row2('case', 'Case', [['normal-case','=—'], ['uppercase','=AG'], ['lowercase','=ag'], ['capitalize','=Ag']], 'normal-case');
    row2('list', 'List style', [['list-none','remove'], ['list-item list-disc list-inside','format_list_bulleted'], ['list-item list-decimal list-inside','format_list_numbered']], 'list-none');
    row2('clamp', 'Truncate', [['line-clamp-none','=—'], ['truncate','=A…'], ['line-clamp-2','=2'], ['line-clamp-3','=3'], ['line-clamp-4','=4']], 'line-clamp-none');
    row2('wrap', 'Wrap', [['text-wrap','=wrap'], ['text-nowrap','=nowrap'], ['text-balance','=balance'], ['text-pretty','=pretty']], 'text-wrap');
  } else {
    row2('decoStyle', 'decoration-style', words(opt('solid double dotted dashed wavy')), 'solid');
    row2('decoThick', 'decoration-thickness', words(opt('1 2 4 8')), 'auto');
    row2('offset', 'underline-offset', words(opt('1 2 4 8')), 'auto');
    row2('indent', 'text-indent', words(opt('0 4 8 12 16')), '0');
    row2('space', 'white-space', words(opt('normal nowrap pre pre-line pre-wrap')), 'normal');
    row2('break', 'word-break', words(opt('normal all keep')), 'normal');
    row2('valign', 'vertical-align', words(opt('baseline top middle bottom')), 'baseline');
    row2('numeric', 'angka', [['normal-nums','=12'], ['tabular-nums','=tabular']], 'normal-nums');
    body.insertAdjacentHTML('beforeend', '<h5>decoration-color</h5>');
    const c = document.createElement('button');
    c.textContent = show(e[T+'decoColor'] || 'pilih warna');
    c.onclick = () => openPop('Warna garis', 'palette', colorPicker(T + 'decoColor'));
    body.appendChild(c);
  }
}
// ---- panel typography: 6 baris
function typoBox(host) {
  const own = node().style[key()] || {}, eff = effective(node());
  const line = cls => { const d = document.createElement('div'); d.className = 'pair ' + (cls || ''); host.appendChild(d); return d; };
  const button = (parent, html, title, onclick, on) => {
    const b = document.createElement('button');
    b.innerHTML = html; b.title = title; b.onclick = onclick;
    if (on) b.className = on;
    parent.appendChild(b);
  };
  const pick = (parent, id, icon, title, draw) => {
    const v = eff[id];
    button(parent, `${ic(icon)}<span>${esc(v ? show(v).replace(/^(ff|font)-/, '') : title)}</span>`, title, () => openPop(title, icon, draw), own[id] ? 'set' : '');
    if (id.endsWith('color')) parent.lastChild.firstChild.replaceWith(preview(id, eff));
  };
  const toggle = (parent, id, value, icon) => button(parent, ic(icon), value, () => setProp({[id]: own[id] === value ? '' : value}), own[id] === value ? 'on' : eff[id] === value ? 'set' : '');
  let r = line('family');
  pick(r, T+'family', 'font_download', 'Font family', fontPop(false));
  button(r, ic('upload_file'), 'Upload font', () => openPop('Font saya', 'upload_file', fontPop(true)));
  r = line();
  pick(r, T+'weight', 'format_bold', 'Weight', picker(T+'weight', PROPS.find(p => p[0] === T+'weight')[3]));
  pick(r, T+'size', 'format_size', 'Size', picker(T+'size', PROPS.find(p => p[0] === T+'size')[3]));
  r = line('icons');
  toggle(r, T+'italic', 'italic', 'format_italic');
  toggle(r, T+'decoration', 'underline', 'format_underlined');
  toggle(r, T+'decoration', 'line-through', 'format_strikethrough');
  r = line();
  pick(r, T+'leading', 'format_line_spacing', 'Line height', picker(T+'leading', opt('none tight snug normal relaxed loose 6 8 10')));
  pick(r, T+'tracking', 'format_letter_spacing', 'Spacing', picker(T+'tracking', opt('tighter tight normal wide wider widest')));
  r = line('icons');
  textAlign.forEach(([v, icon]) => toggle(r, T+'align', v, icon));
  r = line();
  pick(r, T+'color', 'format_color_text', 'Warna teks', picker(T+'color', COLORS));
  button(r, `${ic('settings')}<span>Lainnya</span>`, 'Setelan teks lain', () => openPop('Setelan teks', 'settings', textSettings));
}
