// Seret elemen dari palet ke kanvas, atau pindahkan elemen yang sudah ada di kanvas
let drag = null, dragClick = false;
const TEMPLATES = {
  form: ['Template form', 'dynamic_form', () => formPop],
  table: ['Template tabel', 'table', () => tablePop],
  ul: ['Template ul', 'format_list_bulleted', () => listPop('ul')],
  ol: ['Template ol', 'format_list_numbered', () => listPop('ol')]
};
// form tidak boleh berada di dalam form
function insideForm(id) {
  for (let f = find(id); f; f = f.parent && find(f.parent.id)) if (f.n.type === 'form') return true;
  return false;
}
const allowed = (type, host) => fits(type, host.type) && !(type === 'form' && insideForm(host.id))
  && !(drag.node && find(host.id, drag.node));

function startPending(e, data, x, y) {
  if (e.button !== 0) return;
  drag = {...data, x, y, active: false, drop: null, ghost: null, chip: null};
}
function activate() {
  drag.active = true;
  drag.chip = document.createElement('div');
  drag.chip.id = 'dragchip';
  drag.chip.innerHTML = `${ic((EL[drag.type] || SUB[drag.type])[0])}<span>${drag.type}</span>`;
  document.body.appendChild(drag.chip);
  document.body.classList.add('dragging');
  // dari palet: iframe dibuat tembus supaya gerakan mouse tetap terbaca
  if (!drag.node) frame.style.pointerEvents = 'none';
}
// bayangan elemen di dalam website
function buildGhost() {
  const d = doc();
  let g;
  if (drag.node) g = d.querySelector(`[data-id="${drag.node.id}"]`).cloneNode(true);
  else if (TEMPLATES[drag.type]) {
    g = d.createElement('div');
    g.textContent = drag.type;
    g.style.cssText = 'padding:16px;border:2px dashed #0ea5e9;text-align:center';
  } else {
    const [, text, style] = EL[drag.type];
    const kids = (KIDS[drag.type] || []).map(([type, t = '', st = {}]) => ({type, id: -2, text: t, style: {default: st}, controls: []}));
    const tmp = d.createElement('template');
    tmp.innerHTML = html({type: drag.type, id: -1, text, style: {default: {...style}}, controls: kids, attr: defaultAttr(drag.type)}, true);
    g = tmp.content.firstElementChild;
  }
  [g, ...g.querySelectorAll('*')].forEach(x => { x.removeAttribute('data-id'); x.classList.remove('sel'); });
  g.setAttribute('data-ghost', '');
  g.style.opacity = '.55';
  g.style.outline = '2px dashed #0ea5e9';
  g.style.pointerEvents = 'none';
  return g;
}
const domOf = id => id === root.id ? doc().body : doc().querySelector(`[data-id="${id}"]`);
// tentukan induk dan urutan berdasarkan posisi mouse (koordinat di dalam iframe)
function locate(x, y) {
  const hit = doc().elementFromPoint(x, y);
  if (!hit) return null;
  if (hit.closest('[data-ghost]')) return drag.drop;
  const el = hit.closest('[data-id]');
  let {n: target, parent} = find(el ? +el.dataset.id : root.id) || {n: root};
  if (drag.node && find(target.id, drag.node)) return null;
  const horizontal = box => {
    const s = doc().defaultView.getComputedStyle(box);
    return s.display.includes('grid') || (s.display.includes('flex') && s.flexDirection.startsWith('row'));
  };
  const box = domOf(target.id);
  let edge = false;
  if (parent && box) {
    const r = box.getBoundingClientRect(), row = horizontal(domOf(parent.id));
    const size = row ? r.width : r.height, pos = row ? x - r.left : y - r.top;
    edge = pos < Math.min(12, size / 4) || pos > size - Math.min(12, size / 4);
  }
  // masuk ke dalam target
  if (allowed(drag.type, target) && !edge) {
    const row = horizontal(box);
    const list = target.controls.filter(c => c !== drag.node);
    const at = list.findIndex(c => {
      const k = domOf(c.id);
      if (!k) return false;
      const r = k.getBoundingClientRect();
      return row ? y < r.bottom && x < r.left + r.width / 2 : y < r.top + r.height / 2;
    });
    return {host: target, index: at < 0 ? list.length : at};
  }
  // di sebelah target; naik terus sampai ketemu induk yang boleh
  while (parent && !allowed(drag.type, parent)) ({n: target, parent} = find(parent.id));
  if (!parent) return null;
  const r = domOf(target.id).getBoundingClientRect(), row = horizontal(domOf(parent.id));
  const after = row ? x > r.left + r.width / 2 : y > r.top + r.height / 2;
  const list = parent.controls.filter(c => c !== drag.node);
  const i = list.indexOf(target);
  return {host: parent, index: i < 0 ? parent.controls.indexOf(drag.node) : i + (after ? 1 : 0)};
}
function showGhost(drop) {
  const same = drop && drag.drop && drop.host === drag.drop.host && drop.index === drag.drop.index;
  drag.drop = drop;
  if (same) return;
  if (!drop) { drag.ghost?.remove(); return; }
  drag.ghost = drag.ghost || buildGhost();
  drag.ghost.remove();
  const next = drop.host.controls.filter(c => c !== drag.node)[drop.index];
  const parent = domOf(drop.host.id);
  if (drag.node) domOf(drag.node.id).style.display = 'none';
  parent.insertBefore(drag.ghost, next ? domOf(next.id) : null);
}
// x, y = koordinat di jendela editor
function moveDrag(x, y) {
  if (!drag) return;
  if (!drag.active) {
    if (Math.hypot(x - drag.x, y - drag.y) < 5) return;
    activate();
  }
  drag.chip.style.left = x + 12 + 'px';
  drag.chip.style.top = y + 12 + 'px';
  const r = frame.getBoundingClientRect(), z = r.width / frame.offsetWidth;
  // di atas panel tidak dihitung sebagai kanvas
  const over = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom && $('#area').contains(document.elementFromPoint(x, y));
  showGhost(over ? locate((x - r.left) / z, (y - r.top) / z) : null);
  drag.chip.classList.toggle('bad', !drag.drop);
}
function place(node, {host, index}) {
  const from = find(node.id);
  if (from?.parent) from.parent.controls.splice(from.parent.controls.indexOf(node), 1);
  host.controls.splice(index, 0, node);
  host.closed = false;
  sel = node.id;
  render();
}
// setelah template dipilih, hasilnya dipindah ke tempat jatuh
function openTemplate(type, drop) {
  const [title, icon, make] = TEMPLATES[type];
  openPop(title, icon, body => {
    make()(body);
    body.querySelectorAll('.tpl').forEach(b => {
      const choose = b.onclick;
      b.onclick = () => {
        const host = find(drop.host.id);
        sel = host ? host.n.id : root.id;
        choose();
        if (host) place(find(sel).n, {host: host.n, index: Math.min(drop.index, host.n.controls.length - 1)});
      };
    });
  });
}
function endDrag(cancel) {
  if (!drag) return;
  const d = drag;
  drag = null;
  if (!d.active) return;
  d.chip.remove();
  d.ghost?.remove();
  document.body.classList.remove('dragging');
  frame.style.pointerEvents = '';
  // cegah "klik" ikut terbaca setelah menyeret
  dragClick = true;
  setTimeout(() => dragClick = false, 50);
  if (cancel || !d.drop) return paint();
  if (d.node) { snap(); return place(d.node, d.drop); }
  if (TEMPLATES[d.type]) { paint(); return openTemplate(d.type, d.drop); }
  snap();
  place(makeElement(d.type), d.drop);
}
const blockClick = e => { if (dragClick) { e.preventDefault(); e.stopImmediatePropagation(); } };
const cancelKey = e => { if (drag?.active && e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); endDrag(true); } };

addEventListener('pointermove', e => moveDrag(e.clientX, e.clientY));
addEventListener('pointerup', () => endDrag(false));
addEventListener('pointercancel', () => endDrag(true));
addEventListener('keydown', cancelKey, true);
addEventListener('click', blockClick, true);
$('#palette').addEventListener('pointerdown', e => {
  const type = e.target.closest('button')?.querySelector('small')?.dataset.type;
  if (type && view.edit) { e.preventDefault(); startPending(e, {type}, e.clientX, e.clientY); }
});
// dipanggil saat kanvas dimuat
function bindCanvasDrag(d) {
  const outer = e => {
    const r = frame.getBoundingClientRect(), z = r.width / frame.offsetWidth;
    return [r.left + e.clientX * z, r.top + e.clientY * z];
  };
  d.addEventListener('pointerdown', e => {
    const el = view.edit && e.target.closest('[data-id]');
    const found = el && find(+el.dataset.id);
    if (!found?.parent) return;
    e.preventDefault();
    startPending(e, {type: found.n.type, node: found.n}, ...outer(e));
  });
  d.addEventListener('dragstart', e => { if (view.edit) e.preventDefault(); });
  d.addEventListener('pointermove', e => moveDrag(...outer(e)));
  d.addEventListener('pointerup', () => endDrag(false));
  d.addEventListener('keydown', cancelKey, true);
  d.addEventListener('click', blockClick, true);
}
