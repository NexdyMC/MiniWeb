// Toolbar, palet, shortcut, mulai aplikasi
// tombol ditulis di index.html; di sini hanya fungsinya
const ACTIONS = {
  select: () => { view.edit = true; render(); },
  preview: () => { view.edit = false; render(); },
  lines: () => { view.lines = !view.lines; render(); },
  undo: () => undo(), duplicate: () => duplicate(), delete: () => remove(),
  save: () => saveJSON(), open: () => openJSON(), export: () => exportHTML(), settings: () => openSettings(),
  zoomOut: () => zoom(-.1), zoomFit, panels: () => togglePanels(), popout: () => openPreview(), zoomIn: () => zoom(.1)
};
document.querySelectorAll('body > header button, body > footer button').forEach(b => b.onclick = () => {
  if (!b.dataset.view) return ACTIONS[b.dataset.action]?.();
  const [k, v] = b.dataset.view.split(':');
  view[k] = v;
  render();
});
// tandai tombol yang sedang aktif
function bars() {
  const on = {select: view.edit, preview: !view.edit, lines: view.lines};
  document.querySelectorAll('[data-action]').forEach(b => b.classList.toggle('on', !!on[b.dataset.action]));
  document.querySelectorAll('[data-view]').forEach(b => {
    const [k, v] = b.dataset.view.split(':');
    b.classList.toggle('on', view[k] === v);
  });
}
const save = () => { try { localStorage.setItem('miniweb2', JSON.stringify(root)); } catch(e) {} };
function render() { save(); bars(); size(); paint(); layers(); props(); drawPop(); }

// elemen baru beserta atribut dan isi awalnya
function makeElement(type) {
  const [, text, style] = EL[type];
  const c = {type, id: root.next++, text, style: {default: {...style}}, controls: [], ...(['video','audio'].includes(type) && {attr: {controls:'1'}})};
  const attr = defaultAttr(type);
  if (Object.keys(attr).length) c.attr = attr;
  c.controls = (KIDS[type] || []).map(([tag, t = '', st = {}]) => part(tag, [], {...st}, t));
  return c;
}
Object.entries(EL).forEach(([type, [icon]]) => btn($('#palette'), icon, type, () => {
  if (type === 'form') return openPop('Template form', 'dynamic_form', formPop);
  if (type === 'table') return openPop('Template tabel', 'table', tablePop);
  if (isList(type)) return openPop('Template ' + type, EL[type][0], listPop(type));
  snap();
  let {n: host, parent} = find(sel) || {n: root};
  while (!fits(type, host.type)) ({n: host, parent} = find(parent.id));
  const c = makeElement(type);
  host.controls.push(c);
  host.closed = false;
  sel = c.id;
  render();
}));
Object.keys(EL).forEach((type, i) => $('#palette').children[i].insertAdjacentHTML('beforeend', `<span>${type}</span><small data-type="${type}"></small>`));
(function groupPalette() {
  const box = $('#palette'), items = {};
  [...box.children].forEach(b => items[b.title] = b);
  const listed = Object.values(CATS).flat(), rest = Object.keys(EL).filter(t => !listed.includes(t) && !HIDDEN.includes(t));
  HIDDEN.forEach(t => items[t]?.remove());
  Object.entries(rest.length ? {...CATS, Lainnya: rest} : CATS).forEach(([name, types]) => {
    const group = document.createElement('details');
    group.open = true;
    group.innerHTML = `<summary>${name}</summary><div></div>`;
    types.forEach(t => items[t] && group.lastChild.appendChild(items[t]));
    box.appendChild(group);
    types.forEach(t => items[t] && (items[t].title = ELEMENT.find(e => e.name === t).title || t));
  });
})();
onresize = size;

// ---- mulai aplikasi
try {
  const open = indexedDB.open('miniweb-media', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('h');
  open.onsuccess = () => {
    mdb = open.result;
    const found = [];
    mstore().openCursor().onsuccess = e => {
      const c = e.target.result;
      if (c) { found.push([c.key, c.value]); c.continue(); }
      else Promise.all(found.map(f => loadHandle(...f))).then(render);
    };
  };
} catch(e) {}
frame.onload = () => {
  bindCanvasDrag(doc());
  bindCanvasPan(doc());
  doc().addEventListener('click', e => {
    if (!view.edit) { if (e.target.closest('a')) e.preventDefault(); return; }
    e.preventDefault();
    const t = e.target.closest('[data-id]');
    sel = t ? +t.dataset.id : 0;
    render();
  }, true);
  // mode select: dropdown tidak ikut terbuka
  doc().addEventListener('mousedown', e => { if (view.edit && e.target.closest('select')) e.preventDefault(); }, true);
  // pintasan tetap jalan saat fokus ada di kanvas
  doc().addEventListener('keydown', handleKey);
  // preview tidak boleh pindah halaman saat form dikirim
  doc().addEventListener('submit', e => e.preventDefault(), true);
  paint();
};
function loadFrame() {
frameCdn = cdnKey();
frame.srcdoc = `<!DOCTYPE html><html><head><script src="${TW}"><\/script><style id="fonts"></style><style id="css" type="text/tailwindcss">@custom-variant dark (&:where(.dark, .dark *));</style><style>::-webkit-scrollbar{width:6px;height:6px}::-webkit-scrollbar-thumb{background:#9994;border-radius:99px}body{min-height:100vh}.lines [data-id]:not([class*="outline-"]){outline:1px dashed #94a3b8;outline-offset:-1px}@layer base{video{background:#e2e8f0}}.lines div:empty{min-height:48px}.lines td:empty,.lines th:empty{height:32px}.edit .sel:not([class*="outline-"]){outline:2px solid #0d8ce8!important}</style>${frameCdn}</head><body></body></html>`;
}
loadFrame();

try {
  const open = indexedDB.open('miniweb-fonts', 1);
  open.onupgradeneeded = () => open.result.createObjectStore('f');
  open.onsuccess = () => {
    db = open.result;
    store().openCursor().onsuccess = e => {
      const c = e.target.result;
      if (c) { fonts[c.key] = c.value; c.continue(); } else fontsChanged();
    };
  };
} catch(e) {}
// cegah browser membuka file yang dijatuhkan di luar kotak upload
['dragover','drop'].forEach(t => addEventListener(t, e => { if (e.dataTransfer.types.includes('Files')) e.preventDefault(); }));

ensureTags(root);
render();
