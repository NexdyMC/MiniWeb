// Helper, data JSON, undo, kondisi style, aksi dasar
const $ = s => document.querySelector(s);
const MAP = {'arrow-pointer':'arrow_selector_tool', play:'play_arrow', 'border-none':'border_clear', 'rotate-left':'undo', copy:'content_copy', trash:'delete', 'file-arrow-down':'save', 'folder-open':'folder_open', 'file-export':'ios_share', desktop:'desktop_windows', 'tablet-screen-button':'tablet', 'mobile-screen':'smartphone', sun:'light_mode', moon:'dark_mode', 'hand-pointer':'touch_app', 'magnifying-glass-minus':'zoom_out', expand:'fit_screen', 'magnifying-glass-plus':'zoom_in', square:'check_box_outline_blank', bars:'menu', heading:'title', paragraph:'format_paragraph', globe:'public', 'i-cursor':'text_fields', xmark:'close', 'arrow-up':'arrow_upward', 'arrow-down':'arrow_downward', 'arrow-left':'arrow_back', 'arrow-right':'arrow_forward', ban:'block', sliders:'tune', 'arrows-up-down':'swap_vert', 'arrows-left-right':'swap_horiz', 'ruler-horizontal':'width', maximize:'fit_width', 'ruler-vertical':'height', 'text-height':'format_size', bold:'format_bold', 'align-left':'format_align_left', font:'format_color_text', 'fill-drip':'format_color_fill', 'border-top-left':'border_style', 'vector-square':'rounded_corner', clone:'filter_none', droplet:'opacity'};
const ic = (n, cls = '') => `<i class="ms ${cls}">${MAP[n] || n}</i>`;
// ---- CDN tambahan, disimpan bersama desain di root.cdn: {url, type: 'css'|'js', on}
const validUrl = u => /^https:\/\/[^\s"'<>]+$/.test(u);
const cdnList = type => (root.cdn || []).filter(c => c.on && validUrl(c.url) && (!type || c.type === type));
const cdnTag = c => c.type === 'css' ? `<link rel="stylesheet" href="${c.url}">` : `<script src="${c.url}"><\/script>`;
const cdnKey = () => cdnList().map(cdnTag).join('');
let frameCdn = '';
// pengaturan pengguna (popup Pengaturan)
let prefs = {};
try { prefs = JSON.parse(localStorage.getItem('miniweb-settings')) || {}; } catch(e) {}
const TW = /^https:\/\/[^\s"'<>]+$/.test(prefs.tw || '') ? prefs.tw : 'https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.1.13';
const opt = s => s.split(' ');
const fresh = () => ({type:'body', id:0, next:1, style:{default:{'spacing.p':'4'}}, controls:[]});
let root = fresh(), sel = 0, hist = [], future = [], closed = {};
let view = {screen:'', theme:'', state:'', edit:true, lines:true, zoom:0};
try { root = JSON.parse(localStorage.getItem('miniweb2')) || root; } catch(e) {}

function find(id, n = root, parent = null) {
  if (n.id === id) return {n, parent};
  for (const c of n.controls) { const r = find(id, c, n); if (r) return r; }
}
const node = () => (find(sel) || {n:root}).n;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const snap = () => { future = []; hist.push(JSON.stringify(root)); if (hist.length > 50) hist.shift(); };
const key = () => [view.screen, view.theme, view.state].filter(Boolean).join(':') || 'default';

// Gaya yang terlihat pada kondisi yang sedang dipilih
function effective(n) {
  const on = ['default', view.screen, view.theme, n.id === sel ? view.state : ''];
  if (view.screen === 'max-md') on.push('max-lg');
  const out = {};
  Object.keys(n.style)
    .filter(k => k.split(':').every(p => on.includes(p)))
    .sort((a, b) => (a === 'default' ? 0 : a.split(':').length) - (b === 'default' ? 0 : b.split(':').length))
    .forEach(k => {
      const layer = n.style[k];
      ['p','m'].forEach(t => SIDES.forEach(d => {
        if (sideOf(layer, t, d) === undefined) return;
        const old = Object.fromEntries(SIDES.map(x => [x, sideOf(out, t, x)]));
        old[d] = sideOf(layer, t, d);
        ['', 'x', 'y', ...SIDES].forEach(x => delete out['spacing.' + t + x]);
        SIDES.forEach(x => { if (old[x] !== undefined) out['spacing.' + t + x] = old[x]; });
      }));
      Object.values(BOXES).forEach(x => {
        const list = Object.keys(x.keys);
        if (!list.some(p => partOf(layer, x, p) !== undefined)) return;
        const next = pack(x, Object.fromEntries(list.map(p => [p, partOf(layer, x, p) ?? partOf(out, x, p)])));
        Object.entries(next).forEach(([id, v]) => { if (v) out[id] = v; else delete out[id]; });
      });
      Object.entries(layer).forEach(([id, v]) => { if (!id.startsWith('spacing.') && !BOXKEYS.includes(id)) out[id] = v; });
    });
  return out;
}
function btn(host, icon, title, fn, on) {
  const b = document.createElement('button');
  b.innerHTML = `${ic(icon)}`;
  b.title = title;
  if (on) b.className = 'on';
  b.onclick = fn;
  host.appendChild(b);
}
function remove() {
  const r = find(sel);
  if (!r || !r.parent) return;
  snap(); r.parent.controls.splice(r.parent.controls.indexOf(r.n), 1); sel = r.parent.id; render();
}
function duplicate() {
  const r = find(sel);
  if (!r || !r.parent) return;
  snap();
  const c = JSON.parse(JSON.stringify(r.n));
  (function renew(n) { n.id = root.next++; delete n.attr?.id; n.controls.forEach(renew); })(c);
  r.parent.controls.splice(r.parent.controls.indexOf(r.n) + 1, 0, c);
  sel = c.id; render();
}
function travel(from, to) {
  if (!from.length) return;
  to.push(JSON.stringify(root));
  root = JSON.parse(from.pop());
  sel = 0;
  render();
}
function undo() { travel(hist, future); }
function redo() { travel(future, hist); }
function setProp(changes) {
  snap();
  const n = node(), k = key();
  n.style[k] = n.style[k] || {};
  Object.entries(changes).forEach(([id, v]) => { if (v) n.style[k][id] = v; else delete n.style[k][id]; });
  if (!Object.keys(n.style[k]).length) delete n.style[k];
  render();
}
