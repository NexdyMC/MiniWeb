// DAFTAR ELEMEN. Satu blok = satu tag. Cukup ubah file ini untuk menambah tag.
//
// name      : nama tag HTML (wajib, tidak boleh dobel)
// title     : keterangan yang muncul saat disorot
// icon      : nama ikon Material Symbols (fonts.google.com/icons)
// grup      : harus sama persis dengan salah satu isi GRUP
// text      : teks awal
// style     : style awal, contoh {'spacing.p': '4'}
// container : true = boleh diisi elemen lain
// void      : true = tag tanpa penutup (br, hr, input)
// noText    : true = tidak punya kolom Teks
// parent    : hanya boleh di dalam tag ini, contoh ['ul','ol']
// palette   : false = tidak punya tombol di palet
// disable   : true = sembunyikan dari palet (desain lama tetap jalan)
// children  : isi otomatis saat elemen dibuat
// attribut  : {name, type: 'text' | 'chips' | 'flag' | 'file', options, value, disable}
//             id dan title sudah otomatis. class dibuat dari style.

const GRUP = ['Struktur', 'Teks', 'List & Tabel', 'Form', 'Media', 'Interaktif'];

const ELEMENT = [
  // ---------- Struktur ----------
  {
    name: 'div',
    title: 'kotak',
    icon: 'check_box_outline_blank',
    grup: 'Struktur',
    container: true,
    noText: true,
    style: {
      'spacing.p': '4'
    }
  },
  {
    name: 'header',
    title: 'kepala halaman',
    icon: 'web_asset',
    grup: 'Struktur',
    container: true,
    noText: true,
    style: {
      'spacing.p': '4'
    }
  },
  {
    name: 'nav',
    title: 'navigasi',
    icon: 'menu',
    grup: 'Struktur',
    container: true,
    noText: true,
    style: {
      'layout.display': 'flex',
      'flexgrid.gap': '4',
      'spacing.p': '4',
      'backgrounds.color': 'slate-900',
      'typography.color': 'white'
    }
  },
  {
    name: 'main',
    title: 'isi utama',
    icon: 'web',
    grup: 'Struktur',
    container: true,
    noText: true,
    style: {
      'spacing.p': '4'
    }
  },
  {
    name: 'section',
    title: 'bagian',
    icon: 'view_agenda',
    grup: 'Struktur',
    container: true,
    noText: true,
    style: {
      'spacing.p': '4'
    }
  },
  {
    name: 'article',
    title: 'artikel',
    icon: 'article',
    grup: 'Struktur',
    container: true,
    noText: true,
    style: {
      'spacing.p': '4'
    }
  },
  {
    name: 'aside',
    title: 'samping',
    icon: 'side_navigation',
    grup: 'Struktur',
    container: true,
    noText: true,
    style: {
      'spacing.p': '4'
    }
  },
  {
    name: 'footer',
    title: 'kaki halaman',
    icon: 'call_to_action',
    grup: 'Struktur',
    container: true,
    noText: true,
    style: {
      'spacing.p': '4'
    }
  },
  {
    name: 'hr',
    title: 'garis pemisah',
    icon: 'horizontal_rule',
    grup: 'Struktur',
    void: true,
    noText: true,
    style: {
      'spacing.my': '4',
      'borders.color': 'slate-300'
    }
  },
  // ---------- Teks ----------
  {
    name: 'h1',
    title: 'judul 1',
    icon: 'format_h1',
    grup: 'Teks',
    text: 'Judul',
    style: {
      'typography.size': '4xl',
      'typography.weight': 'bold'
    }
  },
  {
    name: 'h2',
    title: 'judul 2',
    icon: 'format_h2',
    grup: 'Teks',
    text: 'Judul H2',
    style: {
      'typography.size': '3xl',
      'typography.weight': 'bold'
    }
  },
  {
    name: 'h3',
    title: 'judul 3',
    icon: 'format_h3',
    grup: 'Teks',
    text: 'Judul H3',
    style: {
      'typography.size': '2xl',
      'typography.weight': 'bold'
    }
  },
  {
    name: 'h4',
    title: 'judul 4',
    icon: 'format_h4',
    grup: 'Teks',
    text: 'Judul H4',
    style: {
      'typography.size': 'xl',
      'typography.weight': 'semibold'
    }
  },
  {
    name: 'h5',
    title: 'judul 5',
    icon: 'format_h5',
    grup: 'Teks',
    text: 'Judul H5',
    style: {
      'typography.size': 'lg',
      'typography.weight': 'semibold'
    }
  },
  {
    name: 'h6',
    title: 'judul 6',
    icon: 'format_h6',
    grup: 'Teks',
    text: 'Judul H6',
    style: {
      'typography.size': 'base',
      'typography.weight': 'semibold'
    }
  },
  {
    name: 'p',
    title: 'paragraf',
    icon: 'format_paragraph',
    grup: 'Teks',
    text: 'Tulis paragraf di sini.'
  },
  {
    name: 'span',
    title: 'teks sebaris',
    icon: 'text_fields',
    grup: 'Teks',
    text: 'Teks span'
  },
  {
	name: 'i',
	title: 'italic',
	icon: 'format_italic',
	grup: 'Teks',
	text: 'Italic',
  },
  {
	name: 'b',
	title: 'bold',
	icon: 'format_bold',
	grup: 'Teks',
	text: 'Bold',
  },
  {
    name: 'a',
    title: 'link',
    icon: 'link',
    grup: 'Teks',
    text: 'Link',
    container: true,
    style: {
      'typography.color': 'blue-700'
    },
    attribut: [{
      name: 'target',
      type: 'chips',
      options: ['_self', '_blank']
    }]
  },
  {
    name: 'blockquote',
    title: 'kutipan',
    icon: 'format_quote',
    grup: 'Teks',
    container: true,
    text: 'Kutipan yang ingin ditonjolkan.',
    style: {
      'spacing.pl': '4',
      'spacing.py': '2',
      'borders.wl': '4',
      'borders.color': 'slate-300',
      'typography.italic': 'italic'
    }
  },
  // ---------- List & Tabel ----------
  {
    name: 'ul',
    title: 'list titik',
    icon: 'format_list_bulleted',
    grup: 'List & Tabel',
    noText: true
  },
  {
    name: 'ol',
    title: 'list nomor',
    icon: 'format_list_numbered',
    grup: 'List & Tabel',
    noText: true
  },
  {
    name: 'table',
    title: 'tabel',
    icon: 'table',
    grup: 'List & Tabel',
    noText: true
  },
  // ---------- Form ----------
  {
    name: 'form',
    title: 'formulir',
    icon: 'dynamic_form',
    grup: 'Form',
    container: true,
    noText: true,
    attribut: [{
        name: 'action',
        type: 'text'
      },
      {
        name: 'method',
        type: 'chips',
        options: ['get', 'post']
      }
    ]
  },
  {
    name: 'label',
    title: 'label input',
    icon: 'label',
    grup: 'Form',
    container: true,
    text: 'Label',
    style: {
      'layout.display': 'flex',
      'flexgrid.direction': 'col',
      'flexgrid.gap': '1'
    }
  },
  {
    name: 'input',
    title: 'kotak isian',
    icon: 'keyboard',
    grup: 'Form',
    void: true,
    noText: true,
    text: 'Ketik di sini',
    style: {
      'spacing.p': '2',
      'borders.width': '2',
      'borders.color': 'slate-300'
    },
    attribut: [{
        name: 'type',
        type: 'chips',
        options: ['text', 'email', 'password', 'number', 'date', 'search', 'checkbox', 'radio']
      },
      {
        name: 'name',
        type: 'text'
      },
      {
        name: 'required',
        type: 'flag'
      }
    ]
  },
  {
    name: 'textarea',
    title: 'isian panjang',
    icon: 'notes',
    grup: 'Form',
    noText: true,
    text: 'Tulis di sini',
    style: {
      'spacing.p': '2',
      'borders.width': '1',
      'borders.color': 'slate-300',
      'borders.radius': 'md'
    },
    attribut: [{
        name: 'name',
        type: 'text'
      },
      {
        name: 'rows',
        type: 'text'
      },
      {
        name: 'required',
        type: 'flag'
      }
    ]
  },
  {
    name: 'select',
    title: 'dropdown',
    icon: 'arrow_drop_down_circle',
    grup: 'Form',
    noText: true,
    style: {
      'spacing.p': '2',
      'borders.width': '1',
      'borders.color': 'slate-300',
      'borders.radius': 'md'
    },
    children: [{
        name: 'option',
        text: 'Pilihan 1'
      },
      {
        name: 'option',
        text: 'Pilihan 2'
      },
      {
        name: 'option',
        text: 'Pilihan 3'
      }
    ],
    attribut: [{
        name: 'name',
        type: 'text'
      },
      {
        name: 'required',
        type: 'flag'
      }
    ]
  },
  {
    name: 'button',
    title: 'tombol',
    icon: 'touch_app',
    grup: 'Form',
    text: 'Tombol',
    style: {
      'spacing.px': '4',
      'spacing.py': '2',
      'backgrounds.color': 'blue-500',
      'typography.color': 'white',
      'borders.radius': 'md'
    },
    attribut: [{
        name: 'type',
        type: 'chips',
        options: ['button', 'submit', 'reset']
      },
      {
        name: 'name',
        type: 'text'
      }
    ]
  },
  // ---------- Media ----------
  {
    name: 'img',
    title: 'gambar',
    icon: 'image',
    grup: 'Media',
    void: true,
    noText: true,
    style: {
      'sizing.w': '64'
    },
    attribut: [{
      name: 'alt',
      type: 'text'
    }]
  },
  {
    name: 'figure',
    title: 'gambar berketerangan',
    icon: 'imagesmode',
    grup: 'Media',
    container: true,
    noText: true,
    style: {
      'layout.display': 'flex',
      'flexgrid.direction': 'col',
      'flexgrid.gap': '2'
    },
    children: [{
        name: 'img',
        style: {
          'sizing.w': 'full'
        }
      },
      {
        name: 'figcaption',
        text: 'Keterangan gambar',
        style: {
          'typography.size': 'sm',
          'typography.color': 'slate-500'
        }
      }
    ]
  },
  {
    name: 'video',
    title: 'video',
    icon: 'movie',
    grup: 'Media',
    noText: true,
    style: {
      'sizing.w': 'full'
    },
    attribut: [{
        name: 'poster',
        type: 'file',
        options: 'image/*'
      },
      {
        name: 'controls',
        type: 'flag'
      },
      {
        name: 'autoplay',
        type: 'flag'
      },
      {
        name: 'loop',
        type: 'flag'
      },
      {
        name: 'muted',
        type: 'flag'
      },
      {
        name: 'playsinline',
        type: 'flag'
      },
      {
        name: 'preload',
        type: 'chips',
        options: ['auto', 'metadata', 'none']
      }
    ]
  },
  {
    name: 'audio',
    title: 'audio',
    icon: 'audiotrack',
    grup: 'Media',
    noText: true,
    attribut: [{
        name: 'controls',
        type: 'flag'
      },
      {
        name: 'autoplay',
        type: 'flag'
      },
      {
        name: 'loop',
        type: 'flag'
      },
      {
        name: 'muted',
        type: 'flag'
      },
      {
        name: 'preload',
        type: 'chips',
        options: ['auto', 'metadata', 'none']
      }
    ]
  },
  {
    name: 'iframe',
    title: 'halaman tertanam',
    icon: 'iframe',
    grup: 'Media',
    noText: true,
    style: {
      'sizing.w': 'full',
      'sizing.h': '64',
      'borders.width': '1',
      'borders.color': 'slate-300'
    },
    attribut: [{
        name: 'loading',
        type: 'chips',
        options: ['lazy', 'eager']
      },
      {
        name: 'allowfullscreen',
        type: 'flag'
      }
    ]
  },
  // ---------- Interaktif ----------
  {
    name: 'details',
    title: 'buka tutup',
    icon: 'expand_circle_down',
    grup: 'Interaktif',
    container: true,
    noText: true,
    style: {
      'spacing.p': '3',
      'borders.width': '1',
      'borders.color': 'slate-300',
      'borders.radius': 'md'
    },
    children: [{
        name: 'summary',
        text: 'Klik untuk melihat',
        style: {
          'typography.weight': 'semibold'
        }
      },
      {
        name: 'p',
        text: 'Isi yang disembunyikan.'
      }
    ],
    attribut: [{
      name: 'open',
      type: 'flag'
    }]
  },
  // ---------- anak elemen (tidak tampil di palet) ----------
  {
    name: 'option',
    title: 'option',
    icon: 'radio_button_unchecked',
    palette: false,
    parent: ['select'],
    attribut: [{
        name: 'value',
        type: 'text'
      },
      {
        name: 'selected',
        type: 'flag'
      }
    ]
  },
  {
    name: 'figcaption',
    title: 'figcaption',
    icon: 'subtitles',
    palette: false,
    parent: ['figure']
  },
  {
    name: 'summary',
    title: 'summary',
    icon: 'arrow_right',
    palette: false,
    parent: ['details']
  },
  {
    name: 'li',
    title: 'li',
    icon: 'segment',
    palette: false,
    container: true,
    parent: ['ul', 'ol']
  },
  {
    name: 'caption',
    title: 'caption',
    icon: 'subtitles',
    palette: false,
    container: true,
    parent: ['table']
  },
  {
    name: 'thead',
    title: 'thead',
    icon: 'table_rows',
    palette: false,
    noText: true,
    parent: ['table']
  },
  {
    name: 'tbody',
    title: 'tbody',
    icon: 'table_rows',
    palette: false,
    noText: true,
    parent: ['table']
  },
  {
    name: 'tfoot',
    title: 'tfoot',
    icon: 'table_rows',
    palette: false,
    noText: true,
    parent: ['table']
  },
  {
    name: 'tr',
    title: 'tr',
    icon: 'table_rows',
    palette: false,
    noText: true,
    parent: ['thead', 'tbody', 'tfoot']
  },
  {
    name: 'th',
    title: 'th',
    icon: 'title',
    palette: false,
    container: true,
    parent: ['tr']
  },
  {
    name: 'td',
    title: 'td',
    icon: 'check_box_outline_blank',
    palette: false,
    container: true,
    parent: ['tr']
  }
];


const EL = {}, SUB = {}, PARTS = {}, ATTRS = {}, KIDS = {};
const BOX = ['body'], NOTEXT = ['body'], VOID = [];
const asText = style => Object.fromEntries(Object.entries(style || {}).map(([k, v]) => [k, String(v)]));

ELEMENT.forEach(e => {
  if (EL[e.name] || SUB[e.name]) return console.warn('Elemen dobel di elements.js: ' + e.name);
  if (e.palette === false) SUB[e.name] = [e.icon, e.text || '', asText(e.style)];
  else EL[e.name] = [e.icon, e.text || '', asText(e.style)];
  if (e.container) BOX.push(e.name);
  if (e.noText || e.void) NOTEXT.push(e.name);
  if (e.void) VOID.push(e.name);
  if (e.parent) PARTS[e.name] = e.parent;
  if (e.children) KIDS[e.name] = e.children.map(c => [c.name, c.text || '', asText(c.style)]);
  const list = (e.attribut || []).filter(a => !a.disable && a.name !== 'class');
  if (list.length) ATTRS[e.name] = list.map(a => [a.name, a.type || 'text', a.options]);
});

// nilai awal atribut untuk elemen baru
const defaultAttr = name => Object.fromEntries((ELEMENT.find(e => e.name === name)?.attribut || [])
  .filter(a => !a.disable && a.name !== 'class' && a.value !== undefined && a.value !== '')
  .map(a => [a.name, a.type === 'flag' ? (a.value ? '1' : '') : String(a.value)]));
const attrsOf = type => [
  ['id', 'text'],
  ['title', 'text'], ...(ATTRS[type] || [])
];

// validasi elemen type berada di dalam parent
const fits = (type, parent) => PARTS[type] ? PARTS[type].includes(parent) : BOX.includes(parent);

// kategori palet
const CATS = Object.fromEntries(GRUP.map(g => [g, ELEMENT.filter(e => e.grup === g && e.palette !== false && !e.disable).map(e => e.name)]));
const HIDDEN = ELEMENT.filter(e => e.disable).map(e => e.name);
