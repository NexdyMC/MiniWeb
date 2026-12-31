// Panel Atribut, file video/audio
// ---- file lokal: yang diexport path "media/nama", editor mengingat aksesnya di IndexedDB
let mdb = null, media = {}, locked = {};
const mstore = () => mdb.transaction('h', 'readwrite').objectStore('h');
async function loadHandle(path, handle, ask) {
  try {
    const mode = {mode:'read'};
    if (await handle[ask ? 'requestPermission' : 'queryPermission'](mode) !== 'granted') { locked[path] = handle; return; }
    media[path] = URL.createObjectURL(await handle.getFile());
    delete locked[path];
  } catch(e) { locked[path] = handle; }
}
function chooseFile(accept, done) {
  const use = (file, handle) => {
    const path = 'media/' + encodeURIComponent(file.name);
    media[path] = URL.createObjectURL(file);
    delete locked[path];
    if (handle && mdb) mstore().put(handle, path);
    done(path);
  };
  if (window.showOpenFilePicker) {
    showOpenFilePicker().then(async ([h]) => use(await h.getFile(), h)).catch(() => {});
    return;
  }
  const i = document.createElement('input');
  i.type = 'file'; i.accept = accept;
  i.onchange = () => use(i.files[0]);
  i.click();
}
function attrHTML(n) {
  return attrsOf(n.type).map(([a, kind]) => {
    const v = n.attr?.[a];
    if (!v) return '';
    if (kind === 'flag') return ' ' + a;
    return ` ${a}="${esc(v)}"`;
  }).join('');
}
function setAttr(changes) {
  snap();
  const n = node();
  n.attr = n.attr || {};
  Object.entries(changes).forEach(([a, v]) => { if (v) n.attr[a] = v; else delete n.attr[a]; });
  render();
}
function themeBox(box) {
  el(box, 'h5', '', 'Tema awal website');
  const bar = el(box, 'div', 'seg');
  [['light','light_mode','Terang'], ['dark','dark_mode','Gelap'], ['system','contrast','Ikut OS']].forEach(([v, icon, title]) =>
    btnIn(bar, ic(icon), title, () => { snap(); root.theme = v; render(); }, (root.theme || 'light') === v));
  el(box, 'h5', '', 'Tombol ganti tema di website');
  const sw = el(box, 'div', 'seg');
  btnIn(sw, ic(root.themeToggle ? 'toggle_on' : 'toggle_off'), root.themeToggle ? 'Aktif' : 'Mati', () => { snap(); root.themeToggle = !root.themeToggle; render(); }, root.themeToggle);
}
function attrBox(box) {
  if (node().type === 'body') themeBox(box);
  const n = node(), host = el(box, 'div', 'attrs');
  el(host, 'h5', '', esc('<' + n.type + '>'));
  // kotak ketik: tersimpan langsung; untuk file ada tombol pilih
  const field = (label, obj, prop, accept) => {
    el(host, 'h5', '', label);
    const line = el(host, 'div', 'seg'), i = el(line, 'input');
    i.value = obj()[prop] || '';
    i.title = label;
    i.onfocus = snap;
    i.oninput = () => {
      obj()[prop] = i.value;
      if (prop === 'id') i.classList.toggle('bad', !!i.value && JSON.stringify(root).split(`"id":${JSON.stringify(i.value)}`).length > 2);
      save(); paint();
    };
    if (!accept) return;
    btnIn(line, ic('folder_open'), 'Pilih file', () => chooseFile(accept, path => { snap(); obj()[prop] = path; render(); }));
    const handle = locked[obj()[prop]], path = obj()[prop];
    if (handle) btnIn(host, 'Izinkan akses file', 'Izinkan', () => loadHandle(path, handle, true).then(render)).className = 'allow';
  };
  const self = () => node(), attr = () => (node().attr = node().attr || {});
  if (!NOTEXT.includes(n.type)) field('Teks', self, 'text');
  if (['input','textarea'].includes(n.type)) field('placeholder', self, 'text');
  if (['img','video','audio'].includes(n.type)) field('src (link atau file)', self, 'src', n.type === 'img' ? 'image/*' : n.type + '/*');
  field('class', self, 'cls');
  if (n.type === 'iframe') field('src (alamat halaman)', self, 'src');
  if (n.type === 'a') field('href', self, 'href');
  let flags;
  attrsOf(n.type).forEach(([a, kind, extra]) => {
    if (kind === 'text') field(a, attr, a);
    if (kind === 'file') field(a, attr, a, extra);
    if (kind === 'chips') {
      el(host, 'h5', '', a);
      const row = el(host, 'div', 'chips');
      extra.forEach(v => btnIn(row, v, a + ' ' + v, () => setAttr({[a]: n.attr?.[a] === v ? '' : v}), n.attr?.[a] === v));
    }
    if (kind === 'flag') {
      if (!flags) flags = el(host, 'div', 'chips');
      const on = !!n.attr?.[a];
      // autoplay hanya jalan kalau muted
      btnIn(flags, a, a, () => setAttr({[a]: on ? '' : '1', ...(a === 'autoplay' && !on ? {muted:'1'} : {}), ...(a === 'muted' && on ? {autoplay:''} : {})}), on);
    }
  });
}
