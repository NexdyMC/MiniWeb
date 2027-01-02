# MiniWeb: lanjutan proyek

Kamu (Claude) melanjutkan proyek ini dari percakapan lain. Baca file ini dan folder `miniweb/` (`index.html`) sebelum menjawab. folder `miniweb/` (`index.html`) adalah sumber kebenaran.

## Apa itu MiniWeb
Editor tampilan website (desktop dulu) mirip Figma, untuk programmer yang lebih suka mendesain daripada ngoding. Input: desain. Output: file HTML jadi dengan Tailwind.

## Cara kerja yang saya mau
- Bahasa Indonesia santai. Saya memanggil kamu "ai".
- Diskusikan rancangan dulu. Koding setelah saya bilang "saya setuju". Bug boleh langsung diperbaiki.
- Perubahan dikirim sebagai file lengkap.
- Kalau usul saya keliru secara teknis, bilang terus terang dan beri alternatif.
- Jawaban ringkas supaya hemat limit.
- UI memakai ikon, jangan emoji atau simbol teks.

## Arsitektur
- Vanilla JS, dipecah: `index.html`, `css/style.css`, `js/*.js` (script biasa, bukan modul; urutan di `index.html` penting, kode yang langsung jalan ada di `main.js`). Tailwind v4.1.13 CDN (`@tailwindcss/browser`), ikon Material Symbols.
- Layout JSON `{type,id,text,src,href,attr,style,controls[]}`, akar `body`.
- `style[kondisi]["grup.nama"]`; kondisi: default, hover, dark, max-lg, max-md.
- Awalan class di `PROPS` / `PRE`. Kanvas berupa iframe; mode select dan Preview.
- Penyimpanan: localStorage `miniweb2`; IndexedDB `miniweb-fonts` (font, gambar) dan `miniweb-media` (akses file video/audio).
- `BOXES` + `pack()`: border width dan radius per sisi/sudut.
- `CARDS`: daftar efek/transisi/transform yang ditambah lewat tombol `+`.
- `ATTRS`: atribut HTML per tag. `html(n, edit, live)`: live menukar path file dengan blob.

## Sudah dikerjakan
- Navbar, toolbar layar/tema/state/zoom, palet Element, Layers drag and drop.
- Panel kanan 2 tab: **Style** dan **Atribut**.
- Style: layout flex/grid, margin/padding, sizing, typography + upload font, warna (solid, gradient, gambar), Borders (matrix border dan radius, preset maksimal 5 kolom, style, outline), Effects, Transitions & Animation, Transforms.
- Elemen: div, nav, h1, p, button, input, img, a, video, audio.
- Video/audio: tag asli; file lokal ditulis `media/nama` (file ditaruh sendiri di folder `media` di sebelah hasil export); editor mengingat akses file (Chrome/Edge).
- Export HTML, simpan/buka JSON.
- V0.15: `preview.html` di tab terpisah, diperbarui realtime lewat `postMessage` (js/previewlink.js). `buildHTML()` dipakai export dan preview.
- V0.14: Spacing, Backgrounds, Borders ditulis di `<template id="tpl-...">` index.html (`data-prop`, `data-value`, `data-color`, `data-matrix`, `data-off`), diikat oleh js/htmlpanel.js. Grup lain menyusul.
- V0.13: panel mengambang, kanvas bisa digeser dan di-zoom, tinggi mengikuti isi (js/canvas.js, fungsi `size()` pindah ke sana).
- V0.12: import HTML (+CSS) di js/import-html.js; `root.css` untuk CSS bawaan file, `n.raw` untuk atribut asli, urutan class export tetap (`CLASS_ORDER`).
- V0.11: CDN tambahan (`root.cdn`, menu Library / CDN) dan class tambahan per elemen (`n.cls`, tab Atribut).
- V0.10: popup Pengaturan. Markup di `index.html` (`data-page`, `data-setting`, `data-do`), fungsi di js/settings.js, tersimpan di localStorage `miniweb-settings`.
- Navbar tegak di kiri; tombol navbar dan toolbar ditulis di `index.html` (`data-action`, `data-view`), fungsinya di `ACTIONS` (main.js).
- V0.9: drag and drop dari palet dan antar elemen di kanvas dengan bayangan pratinjau (js/dragdrop.js).
- Pintasan keyboard di `SHORTCUT` (js/shortcut.js), termasuk redo, salin/tempel.
- Semua elemen ada di `ELEMENT` (js/elements.js), satu blok per tag; `EL`, `SUB`, `BOX`, `PARTS`, `ATTRS`, `KIDS`, `CATS` dibuat otomatis. Menambah tag cukup di `ELEMENT`.
- `span`, `blockquote`, `hr`, `select`, `figure`, `details`, `iframe` (`KIDS` di elements.js untuk isi awal; `option`, `figcaption`, `summary` di `SUB`).
- Palet Element per kategori (`CATS`), ringkas dan bisa dilipat. Tag baru: tambah di `EL` dan `CATS` (plus `BOX`/`PARTS` kalau wadah).
- Heading `h2`-`h6` dan semantik `header`, `main`, `section`, `article`, `aside`, `footer` (`nav` sudah ada).
- Form: `form`, `label`, `textarea` + 5 template (biasa, login, daftar, kontak, pencarian). Belum: `select`/`option`.
- List: `ul`/`ol`/`li` lewat template popup (sederhana, bertingkat, menu, tanpa tanda), alat tambah/hapus item, gaya dan posisi tanda.
- Table: 3 template lewat popup, tag table/caption/thead/tbody/tfoot/tr/th/td (`SUB`, `PARTS`, `fits()`), alat baris, kolom, garis, padding, zebra. Belum: colspan/rowspan.
- Tema editor terang sempat dicoba lalu dihapus (tidak cocok); editor tetap gelap.
- Tema export: `root.theme` (light bawaan, dark, system) dan `root.themeToggle`, diatur di tab Atribut saat `body` terpilih. Export membawa `@custom-variant dark`.
- Palet Element 2 kolom; label slider "opacity".
- Belum diuji klik: tema export dan palet 2 kolom.

## Belum dikerjakan / diketahui
- Elemen yang diberi outline tidak mendapat sorotan seleksi di kanvas (disengaja).
- Grup Tailwind lain: Filters, Tables, Interactivity, Accessibility.
- Video sebagai background; elemen list, tabel, dan lain-lain.

## Status pengujian
Diuji klik di browser otomatis tanpa Tailwind dan ikon (CDN tidak termuat), jadi tampilan hasil class di kanvas belum diverifikasi AI. Video `.mp4` asli dan "ingat file setelah reload" belum diuji AI. Saya bilang versi terakhir berjalan sesuai.

## Versi
Format: `V<release>.<fitur>`
- Setiap ada fitur baru, kecil atau besar, angka fitur naik 1 (V0.8 ke V0.9, lalu V0.10, bukan V1.0).
- Perbaikan bug tidak menaikkan versi.
- Angka release naik hanya kalau saya yang menyatakan rilis.
- Setiap versi naik, perbarui baris versi di bawah dan sebutkan di jawaban.

MiniWeb - V0.15
By Nexdy Experiment
