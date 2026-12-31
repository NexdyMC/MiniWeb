// Pohon layer, drag and drop
function move(id, targetId, where) {
  const a = find(id), t = find(targetId);
  if (!a || !a.parent || !t || find(targetId, a.n)) return;
  // tolak seretan yang merusak struktur tabel
  const dest = where === 'inside' || !t.parent ? t.n : t.parent;
  if (!fits(a.n.type, dest.type)) return;
  snap();
  a.parent.controls.splice(a.parent.controls.indexOf(a.n), 1);
  if (where === 'inside' || !t.parent) t.n.controls.push(a.n);
  else t.parent.controls.splice(t.parent.controls.indexOf(t.n) + (where === 'after'), 0, a.n);
  render();
}
function layers() {
  const box = $('#layers');
  box.innerHTML = '';
  (function walk(n, trail) {
    const d = document.createElement('div'), has = n.controls.length;
    const guides = trail.map((more, i) => `<s class="${i === trail.length - 1 ? (more ? 'tee' : 'end') : (more ? 'v' : '')}"></s>`).join('');
    const caret = has ? ic(n.closed ? 'chevron_right' : 'expand_more', 'tog') : '<i></i>';
    d.innerHTML = `${guides}${caret}${ic(n.type === 'body' ? 'globe' : (EL[n.type] || SUB[n.type])[0], 'ico')}${n.type}<small>${esc((n.text || '').slice(0, 18))}</small>`;
    d.className = n.id === sel ? 'on' : '';
    d.draggable = n.id !== 0;
    const zone = e => {
      const r = d.getBoundingClientRect(), y = (e.clientY - r.top) / r.height;
      return (BOX.includes(n.type) || ['td','th','tr','thead','tbody','tfoot','ul','ol','li','select'].includes(n.type)) && y > .25 && y < .75 ? 'inside' : y < .5 ? 'before' : 'after';
    };
    const clean = () => d.classList.remove('inside', 'before', 'after');
    d.onclick = e => { if (e.target.classList.contains('tog')) n.closed = !n.closed; else sel = n.id; render(); };
    d.ondragstart = e => e.dataTransfer.setData('text', n.id);
    d.ondragover = e => { e.preventDefault(); clean(); d.classList.add(zone(e)); };
    d.ondragleave = clean;
    d.ondrop = e => { e.preventDefault(); clean(); const id = +e.dataTransfer.getData('text'); if (id !== n.id) move(id, n.id, zone(e)); };
    box.appendChild(d);
    if (!n.closed) n.controls.forEach((c, i) => walk(c, [...trail, i < n.controls.length - 1]));
  })(root, []);
  const count = {};
  (function tally(n) { count[n.type] = (count[n.type] || 0) + 1; n.controls.forEach(tally); })(root);
  document.querySelectorAll('#palette small').forEach(el => el.textContent = count[el.dataset.type] || 0);
}
