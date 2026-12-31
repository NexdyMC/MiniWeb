// Pintasan keyboard. Satu baris = satu pintasan, silakan ubah atau tambah di SHORTCUT.
//
// key    : huruf kecil, contoh 'd', 'ctrl+d', 'ctrl+shift+z', 'delete', 'escape', 'arrowup'
// title  : keterangan
// action : fungsi yang dijalankan
// always : true = tetap jalan saat sedang mengetik di kolom input
// view   : true = tetap jalan di mode Preview

let clipboard = null;

function copyElement() {
  const r = find(sel);
  if (r && r.parent) clipboard = JSON.stringify(r.n);
}
function pasteElement() {
  if (!clipboard) return;
  const c = JSON.parse(clipboard);
  let {n: host, parent} = find(sel) || {n: root};
  let after = null;
  // elemen sumber masih terpilih = tempel di sebelahnya, bukan di dalamnya
  const inForm = id => { for (let f = find(id); f; f = f.parent && find(f.parent.id)) if (f.n.type === 'form') return true; };
  while (parent && (host.id === c.id || !fits(c.type, host.type) || (c.type === 'form' && inForm(host.id)))) {
    after = host;
    ({n: host, parent} = find(parent.id));
  }
  if (!fits(c.type, host.type)) return;
  snap();
  (function renew(n) { n.id = root.next++; delete n.attr?.id; n.controls.forEach(renew); })(c);
  host.controls.splice(after ? host.controls.indexOf(after) + 1 : host.controls.length, 0, c);
  host.closed = false;
  sel = c.id;
  render();
}
// geser urutan di antara saudaranya
function moveElement(step) {
  const r = find(sel);
  if (!r || !r.parent) return;
  const list = r.parent.controls, i = list.indexOf(r.n), j = i + step;
  if (j < 0 || j >= list.length) return;
  snap();
  list.splice(i, 1);
  list.splice(j, 0, r.n);
  render();
}
// tutup popup dulu, kalau tidak ada: pilih elemen induk
function escapeSelection() {
  if (pop) { pop.remove(); pop = null; return; }
  const r = find(sel);
  if (r && r.parent) { sel = r.parent.id; render(); }
}
const setMode = edit => { view.edit = edit; render(); };

const SHORTCUT = [
  {key: 'ctrl+z', title: 'undo', action: () => undo()},
  {key: 'ctrl+y', title: 'redo', action: () => redo()},
  {key: 'ctrl+shift+z', title: 'redo', action: () => redo()},
  {key: 'ctrl+c', title: 'salin elemen', action: copyElement},
  {key: 'ctrl+v', title: 'tempel elemen', action: pasteElement},
  {key: 'ctrl+d', title: 'duplikat', action: () => duplicate()},
  {key: 'delete', title: 'hapus', action: () => remove()},
  {key: 'escape', title: 'tutup popup / pilih induk', action: escapeSelection},
  {key: 'arrowup', title: 'geser ke atas', action: () => moveElement(-1)},
  {key: 'arrowdown', title: 'geser ke bawah', action: () => moveElement(1)},
  {key: 'ctrl+s', title: 'simpan JSON', action: () => saveJSON(), always: true, view: true},
  {key: 'ctrl+e', title: 'export HTML', action: () => exportHTML(), always: true, view: true},
  {key: 'tab', title: 'sembunyikan panel', action: () => togglePanels(), view: true},
  {key: 'v', title: 'mode select', action: () => setMode(true), view: true},
  {key: 'p', title: 'mode preview', action: () => setMode(false), view: true}
];

// dipakai oleh jendela editor dan kanvas (iframe)
function handleKey(e) {
  const combo = [(e.ctrlKey || e.metaKey) && 'ctrl', e.shiftKey && 'shift', e.key.toLowerCase()].filter(Boolean).join('+');
  const s = SHORTCUT.find(x => x.key === combo);
  if (!s || e.altKey || document.querySelector('#settings[open]')) return;
  const t = e.target;
  if (!s.always && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.isContentEditable)) return;
  if (!s.view && !view.edit) return;
  // teks yang sedang diblok tetap bisa disalin seperti biasa
  if (combo === 'ctrl+c' && String(getSelection())) return;
  e.preventDefault();
  s.action();
}
addEventListener('keydown', handleKey);
