// Template table, list, form
const cellStyle = type => ({'spacing.p':'2', 'borders.width':'1', 'borders.color':'slate-300', ...(type === 'th' && {'typography.weight':'semibold', 'typography.align':'left', 'backgrounds.color':'slate-100'})});
const part = (type, controls = [], style = {}, text = '') => ({type, id: root.next++, text, style: {default: style}, controls});
const tableRow = (type, cols, label) => part('tr', Array.from({length: cols}, (_, i) => part(type, [], cellStyle(type), label(i))));
function addTable(kind) {
  snap();
  let {n: host, parent} = find(sel) || {n: root};
  while (!fits('table', host.type)) ({n: host, parent} = find(parent.id));
  const rows = (count, from) => Array.from({length: count}, (_, r) => tableRow('td', 3, c => `Data ${r + from}.${c + 1}`));
  const list = [];
  if (kind === 'full') list.push(part('caption', [], {'spacing.p':'2', 'typography.color':'slate-500'}, 'Judul tabel'));
  if (kind !== 'simple') list.push(part('thead', [tableRow('th', 3, i => 'Kolom ' + (i + 1))]));
  list.push(part('tbody', rows(kind === 'simple' ? 3 : 2, 1)));
  if (kind === 'full') list.push(part('tfoot', [tableRow('td', 3, i => i ? '' : 'Total')]));
  const table = part('table', list, {'sizing.w':'full'});
  // baris dilipat supaya panel Layers tidak penuh
  list.forEach(group => group.controls.forEach(r => { if (r.type === 'tr') r.closed = true; }));
  host.controls.push(table);
  host.closed = false;
  sel = table.id;
  render();
}
function tablePop(body) {
  [
    ['simple','Sederhana 3 x 3'], 
    ['head','Dengan judul kolom'], 
    ['full','Lengkap: caption, head, body, foot']
  ].forEach(([kind, label]) => {
    const b = btnIn(body, `${ic('table')}<span>${label}</span>`, label, () => { pop.remove(); pop = null; addTable(kind); });
    b.className = 'tpl';
  });
}
// jalur dari table sampai elemen terpilih
function tablePath() {
  const path = [];
  for (let f = find(sel); f; f = f.parent && find(f.parent.id)) {
    path.unshift(f.n);
    if (f.n.type === 'table') return path;
  }
}
const tableRows = t => t.controls.flatMap(g => g.controls.filter(r => r.type === 'tr'));
const copyNode = (n, text) => ({...part(n.type, [], {}, text), style: JSON.parse(JSON.stringify(n.style))});
function editRow(add) {
  const [table, group, row] = tablePath();
  const target = group && group.type !== 'caption' ? group : table.controls.find(g => g.type === 'tbody') || table.controls.find(g => g.type !== 'caption');
  if (!target) return;
  const at = row ? target.controls.indexOf(row) : target.controls.length - 1;
  if (!add && tableRows(table).length < 2) return;
  snap();
  if (add) {
    const ref = target.controls[at] || tableRows(table)[0];
    const fresh = copyNode(ref, '');
    fresh.controls = ref.controls.map(c => copyNode(c, ''));
    target.controls.splice(at + 1, 0, fresh);
  } else target.controls.splice(at, 1);
  sel = table.id;
  render();
}
function editColumn(add) {
  const [table, , row, cell] = tablePath();
  const at = cell ? row.controls.indexOf(cell) : -1;
  const rows = tableRows(table);
  if (!add && rows.every(r => r.controls.length < 2)) return;
  snap();
  rows.forEach(r => {
    const i = at < 0 ? r.controls.length - 1 : Math.min(at, r.controls.length - 1);
    if (add) r.controls.splice(i + 1, 0, r.controls[i] ? copyNode(r.controls[i], '') : part('td', [], cellStyle('td')));
    else if (r.controls.length > 1) r.controls.splice(i, 1);
  });
  sel = table.id;
  render();
}
function tableBox() {
  const table = tablePath()[0], box = section('table', 'Tabel');
  const cells = tableRows(table).flatMap(r => r.controls);
  const bar = label => { el(box, 'h5', '', label); return el(box, 'div', 'seg'); };
  const setCells = props => {
    snap();
    cells.forEach(c => { const s = (c.style.default = c.style.default || {}); Object.entries(props).forEach(([k, v]) => v ? s[k] = v : delete s[k]); });
    render();
  };
  let b = bar('Baris');
  btnIn(b, ic('add'), 'Tambah baris', () => editRow(true));
  btnIn(b, ic('remove'), 'Hapus baris', () => editRow(false));
  b = bar('Kolom');
  btnIn(b, ic('add'), 'Tambah kolom', () => editColumn(true));
  btnIn(b, ic('remove'), 'Hapus kolom', () => editColumn(false));
  b = bar('Garis semua sel');
  const lined = cells.some(c => c.style.default?.['borders.width']);
  btnIn(b, ic(lined ? 'border_all' : 'border_clear'), 'Garis', () => setCells({'borders.width': lined ? '' : '1', 'borders.color': lined ? '' : 'slate-300'}), lined);
  b = bar('Padding semua sel');
  ['1','2','3','4','6'].forEach(v => btnIn(b, v, 'p-' + v, () => setCells({'spacing.p': v}), cells[0]?.style.default?.['spacing.p'] === v));
  const body = table.controls.find(g => g.type === 'tbody');
  if (body) {
    b = bar('Baris belang (zebra)');
    const on = body.controls[1]?.style.default?.['backgrounds.color'] === 'slate-100';
    btnIn(b, ic(on ? 'toggle_on' : 'toggle_off'), 'Zebra', () => {
      snap();
      body.controls.forEach((r, i) => { const s = (r.style.default = r.style.default || {}); if (!on && i % 2) s['backgrounds.color'] = 'slate-100'; else delete s['backgrounds.color']; });
      render();
    }, on);
  }
}
// ---- list
const isList = t => t === 'ul' || t === 'ol';
const MARKS = {ul:[['disc','list-disc','fiber_manual_record'], ['circle','list-[circle]','radio_button_unchecked'], ['square','list-[square]','square'], ['none','list-none','block']],
  ol:[['1 2 3','list-decimal','format_list_numbered'], ['a b c','list-[lower-alpha]','=abc'], ['i ii iii','list-[lower-roman]','=iii'], ['none','list-none','block']]};
const listItem = (text, controls = []) => part('li', controls, {}, text);
function newList(type, items, mark, extra = {}) {
  return part(type, items, {'typography.list': mark + ' list-inside', 'spacing.p':'2', ...extra});
}
function addList(type, kind) {
  snap();
  const mark = MARKS[type][0][1], items = () => [1,2,3].map(i => listItem('Item ' + i));
  let list;
  if (kind === 'none') list = newList(type, items(), 'list-none');
  else if (kind === 'menu') list = newList(type, ['Beranda','Tentang','Kontak'].map(t => listItem(t)), 'list-none', {'layout.display':'flex', 'flexgrid.gap':'6'});
  else if (kind === 'nested') list = newList(type, [listItem('Item 1'), listItem('Item 2', [newList(type, [listItem('Sub item 1'), listItem('Sub item 2')], MARKS[type][1][1], {'spacing.pl':'6'})]), listItem('Item 3')], mark);
  else list = newList(type, items(), mark);
  let {n: host, parent} = find(sel) || {n: root};
  while (!fits(type, host.type)) ({n: host, parent} = find(parent.id));
  host.controls.push(list);
  host.closed = false;
  sel = list.id;
  render();
}
function listPop(type) {
  return body => [['simple', 'Sederhana'], ['nested', 'Bertingkat'], ['menu', 'Menu horizontal'], ['none', 'Tanpa tanda']].forEach(([kind, label]) => {
    const b = btnIn(body, `${ic(type === 'ol' ? 'format_list_numbered' : 'format_list_bulleted')}<span>${label}</span>`, label, () => { pop.remove(); pop = null; addList(type, kind); });
    b.className = 'tpl';
  });
}
// list terdekat dari elemen terpilih
function listTarget() {
  const f = find(sel);
  if (!f) return;
  if (isList(f.n.type)) return {list: f.n};
  if (f.n.type === 'li') return {list: f.parent, item: f.n};
}
function listBox() {
  const {list, item} = listTarget(), box = section('list', 'List');
  const bar = label => { el(box, 'h5', '', label); return el(box, 'div', 'seg'); };
  const items = list.controls, style = (list.style.default = list.style.default || {});
  const [mark = 'list-none', position = 'list-inside'] = (style['typography.list'] || '').split(' ').filter(Boolean);
  const set = value => { snap(); style['typography.list'] = value; render(); };
  let b = bar('Item');
  btnIn(b, ic('add'), 'Tambah item', () => {
    snap();
    const ref = item || items[items.length - 1];
    items.splice(ref ? items.indexOf(ref) + 1 : 0, 0, ref ? copyNode(ref, 'Item baru') : listItem('Item baru'));
    sel = list.id; render();
  });
  btnIn(b, ic('remove'), 'Hapus item', () => {
    if (items.length < 2) return;
    snap();
    items.splice(item ? items.indexOf(item) : items.length - 1, 1);
    sel = list.id; render();
  });
  b = bar('Tanda');
  MARKS[list.type].forEach(([title, cls, icon]) => btnIn(b, icon[0] === '=' ? icon.slice(1) : ic(icon), title, () => set(cls + ' ' + position), mark === cls));
  b = bar('Posisi tanda');
  btnIn(b, ic('format_indent_increase'), 'inside', () => set(mark + ' list-inside'), position === 'list-inside');
  btnIn(b, ic('format_indent_decrease'), 'outside (beri padding kiri)', () => { style['spacing.pl'] = style['spacing.pl'] || '6'; set(mark + ' list-outside'); }, position === 'list-outside');
}
// ---- form
const fieldStyle = {'spacing.p':'2', 'borders.width':'1', 'borders.color':'slate-300', 'borders.radius':'md', 'sizing.w':'full'};
// [jenis, judul field, name, placeholder]
const FORMS = {
  basic: ['Biasa', 'Formulir', 'Kirim', [['text','Nama','nama','Nama kamu']]],
  login: ['Login', 'Masuk', 'Masuk', [['email','Email','email','nama@email.com'], ['password','Password','password','Password'], ['checkbox','Ingat saya','ingat']]],
  register: ['Daftar akun', 'Buat akun', 'Daftar', [['text','Nama','nama','Nama lengkap'], ['email','Email','email','nama@email.com'], ['password','Password','password','Minimal 8 karakter'], ['password','Ulangi password','konfirmasi','Ulangi password']]],
  contact: ['Kontak', 'Hubungi kami', 'Kirim pesan', [['text','Nama','nama','Nama kamu'], ['email','Email','email','nama@email.com'], ['textarea','Pesan','pesan','Tulis pesan...']]],
  search: ['Pencarian', '', 'Cari', [['search','','q','Cari sesuatu...']]]
};
const control = (type, name, hint) => {
  const input = type === 'textarea' ? part('textarea', [], {...fieldStyle}, hint) : part('input', [], type === 'checkbox' ? {} : {...fieldStyle}, hint || '');
  input.attr = {name, ...(type !== 'textarea' && {type}), ...(type !== 'checkbox' && {required:'1'}), ...(type === 'textarea' && {rows:'4'})};
  return input;
};
function addForm(kind) {
  snap();
  const [, title, action, fields] = FORMS[kind], inline = kind === 'search';
  const list = title ? [part('h1', [], {'typography.size':'2xl', 'typography.weight':'bold'}, title)] : [];
  fields.forEach(([type, label, name, hint]) => {
    const input = control(type, name, hint);
    if (!label) return list.push(input);
    const check = type === 'checkbox';
    list.push(part('label', [input], {'layout.display':'flex', 'flexgrid.direction': check ? 'row-reverse' : 'col', 'flexgrid.gap': check ? '2' : '1', 'typography.size':'sm', 'typography.weight':'medium', ...(check && {'flexgrid.justify':'end', 'flexgrid.items':'center'})}, label));
  });
  const button = part('button', [], {'spacing.px':'4', 'spacing.py':'2', 'backgrounds.color':'blue-500', 'typography.color':'white', 'typography.weight':'semibold', 'borders.radius':'md'}, action);
  button.attr = {type:'submit'};
  list.push(button);
  const form = part('form', list, {'layout.display':'flex', 'flexgrid.direction': inline ? 'row' : 'col', 'flexgrid.gap': inline ? '2' : '4', 'sizing.maxw':'md', ...(!inline && {'spacing.p':'6', 'borders.width':'1', 'borders.color':'slate-200', 'borders.radius':'lg'})});
  let {n: host, parent} = find(sel) || {n: root};
  // form tidak boleh berada di dalam form lain
  const inForm = id => { for (let f = find(id); f; f = f.parent && find(f.parent.id)) if (f.n.type === 'form') return true; };
  while (!fits('form', host.type) || inForm(host.id)) ({n: host, parent} = find(parent.id));
  host.controls.push(form);
  host.closed = false;
  sel = form.id;
  render();
}
function formPop(body) {
  Object.entries(FORMS).forEach(([kind, [label]]) => {
    const b = btnIn(body, `${ic('dynamic_form')}<span>${label}</span>`, label, () => { pop.remove(); pop = null; addForm(kind); });
    b.className = 'tpl';
  });
}
