# MiniWeb Element JSON Documentation

> **Namespace:** `element`  
> **Sumber Data:** [`data/elements.json`](data/elements.json)  
> **Versi Referensi:** MiniWeb V0.15

Dokumentasi ini menjelaskan skema JSON untuk mendefinisikan elemen HTML pada **MiniWeb**. Strukturnya terinspirasi dari **Minecraft Bedrock JSON UI** yang bersifat *data-driven* — setiap komponen didefinisikan secara deklaratif menggunakan `namespace`, properti identitas, `style`, `attribut`, dan hierarki `children`.

---

## Struktur Dasar File

Setiap definisi elemen berada di dalam array `element` pada root objek dengan `namespace` bernilai `"element"`.

```json
{
    "namespace": "element",
    "element": [
        {
            "name": "div",
            "title": "kotak",
            "icon": "check_box_outline_blank",
            "grup": "Struktur",
            "container": true,
            "noText": true,
            "style": {
                "spacing.p": "4"
            }
        }
    ]
}
```

---

## Referensi Properti Elemen

Berikut adalah seluruh *key* yang didukung di dalam objek elemen:

| Key | Tipe | Wajib | Default | Deskripsi |
| :--- | :--- | :---: | :---: | :--- |
| `name` | `string` | Ya | — | Nama tag HTML asli (misal: `"div"`, `"h1"`, `"img"`, `"td"`). |
| `title` | `string` | Ya | — | Nama tampilan ramah pengguna di palet Element (misal: `"kotak"`, `"judul 1"`). |
| `icon` | `string` | Ya | — | Nama ikon **Material Symbols** (misal: `"web_asset"`, `"format_h1"`). |
| `grup` | `string` | Tidak* | — | Kategori di palet Element: `"Struktur"`, `"Teks"`, `"List & Tabel"`, `"Form"`, `"Media"`, `"Interaktif"`. *(Tidak dipakai jika `palette: false`)* |
| `container` | `boolean` | Tidak | `false` | Jika `true`, elemen dapat menampung elemen anak lain (drag & drop ke dalamnya). |
| `void` | `boolean` | Tidak | `false` | Penanda tag HTML *self-closing* tanpa tag penutup (misal: `hr`, `input`, `img`). |
| `noText` | `boolean` | Tidak | `false` | Jika `true`, elemen tidak memiliki konten teks langsung (pada `input`/`textarea`, `text` dipakai sebagai placeholder). |
| `text` | `string` | Tidak | `""` | Teks bawaan saat elemen pertama kali ditambahkan ke kanvas. |
| `style` | `object` | Tidak | `{}` | Daftar class Tailwind default dengan format `"grup.properti": "nilai"`. |
| `children` | `array` | Tidak | `[]` | Struktur elemen anak bawaan yang otomatis dibuat saat elemen ditaruh ke kanvas. |
| `attribut` | `array` | Tidak | `[]` | Daftar atribut HTML yang dapat diedit oleh pengguna di tab **Atribut**. |
| `palette` | `boolean` | Tidak | `true` | Set `false` untuk menyembunyikan elemen dari palet (khusus sub-elemen seperti `li`, `td`, `option`). |
| `parent` | `array` | Tidak | `[]` | Daftar tag `name` induk yang diizinkan menampung sub-elemen ini (contoh: `["ul", "ol"]`). |

---

## Sub-Skema: `style`

Properti `style` memetakan gaya visual ke utilitas **Tailwind CSS** menggunakan pola `grup.nama`.

```json
"style": {
    "layout.display": "flex",
    "flexgrid.direction": "col",
    "flexgrid.gap": "2",
    "spacing.p": "4",
    "backgrounds.color": "slate-900",
    "typography.color": "white",
    "borders.width": "1",
    "borders.color": "slate-300",
    "borders.radius": "md"
}
```

### Grup Style yang Tersedia
- **`layout.*`**: `display` (`"flex"`)
- **`flexgrid.*`**: `direction` (`"col"`), `gap` (`"1"`, `"2"`, `"4"`)
- **`spacing.*`**: `p`, `px`, `py`, `pl`, `my`
- **`sizing.*`**: `w` (`"64"`, `"full"`), `h` (`"64"`)
- **`backgrounds.*`**: `color` (contoh: `"slate-900"`, `"blue-500"`)
- **`typography.*`**: `size` (`"sm"`, `"base"`, `"lg"`, `"xl"`, `"2xl"`, `"3xl"`, `"4xl"`), `weight` (`"semibold"`, `"bold"`), `color`, `italic` (`"italic"`)
- **`borders.*`**: `width`, `wl` (border kiri), `color`, `radius` (`"md"`)

---

## Sub-Skema: `attribut`

Digunakan untuk memunculkan kontrol input di tab **Atribut** pada panel kanan.

```json
"attribut": [
    {
        "name": "target",
        "type": "chips",
        "options": ["_self", "_blank"]
    }
]
```

| Field | Tipe | Deskripsi |
| :--- | :--- | :--- |
| `name` | `string` | Nama atribut HTML (misal: `href`, `alt`, `type`, `required`, `controls`, `open`). |
| `type` | `string` | Jenis kontrol UI di panel kanan (lihat tabel tipe di bawah). |
| `options` | `array \| string` | Opsi pilihan untuk `"chips"` (array string) atau filter MIME untuk `"file"` (misal: `"image/*"`). |

### Tipe Kontrol Atribut (`type`)
| Type | Tampilan UI | Keterangan |
| :--- | :--- | :--- |
| `"text"` | Input teks | Untuk nilai bebas seperti `name`, `alt`, `action`, `rows`, `value`. |
| `"chips"` | Pilihan tombol (pill) | Memilih satu nilai dari `options` (misal: `["get", "post"]`). |
| `"flag"` | Toggle / Switch | Atribut boolean HTML tanpa nilai (misal: `required`, `controls`, `autoplay`, `open`). |
| `"file"` | Pemilih file | Mengunggah file lokal dengan filter `options` (misal: `"image/*"`). |

---

## Sub-Skema: `children` & `parent` (Hierarki)

Di MiniWeb, elemen bisa dibuat sebagai **komponen komposit** (seperti `figure` atau `details`) atau sebagai **sub-elemen terikat** (seperti `li` di dalam `ul`/`ol`).

### 1. Elemen Komposit (`children`)
Saat pengguna men-drag `details` ke kanvas, `summary` dan `p` otomatis dibuat di dalamnya:
```json
{
    "name": "details",
    "title": "buka tutup",
    "icon": "expand_circle_down",
    "grup": "Interaktif",
    "container": true,
    "noText": true,
    "children": [
        {
            "name": "summary",
            "text": "Klik untuk melihat",
            "style": { "typography.weight": "semibold" }
        },
        {
            "name": "p",
            "text": "Isi yang disembunyikan."
        }
    ],
    "attribut": [
        { "name": "open", "type": "flag" }
    ]
}
```

### 2. Sub-Elemen Terikat (`palette: false` + `parent`)
Sub-elemen tidak muncul di palet kiri, tetapi validasi penempatannya dibatasi oleh `parent`:
```json
{
    "name": "li",
    "title": "li",
    "icon": "segment",
    "palette": false,
    "container": true,
    "parent": ["ul", "ol"]
}
```

---

## Contoh Unik (Siap Tambah ke `elements.json`)

Berikut beberapa contoh elemen unik yang bisa langsung kamu salin ke dalam array `"element"` di `data/elements.json`:

### 1. Blok Kode Programmer (`pre` + `code`)
Membuat blok kode gelap otomatis lengkap dengan elemen anak `code` di dalamnya — cocok untuk dokumentasi atau blog teknis.

```json
{
    "name": "pre",
    "title": "blok kode",
    "icon": "terminal",
    "grup": "Teks",
    "container": true,
    "noText": true,
    "style": {
        "spacing.p": "4",
        "backgrounds.color": "slate-900",
        "typography.color": "slate-100",
        "borders.radius": "md"
    },
    "children": [
        {
            "name": "code",
            "text": "console.log('Halo MiniWeb!');",
            "style": {
                "typography.size": "sm"
            }
        }
    ]
}
```

### 2. Modal Dialog Modern (`dialog`)
Elemen popup/modal bawaan HTML5 dengan kontrol tombol buka/tutup (`open`) langsung dari tab Atribut.

```json
{
    "name": "dialog",
    "title": "jendela modal",
    "icon": "picture_in_picture",
    "grup": "Interaktif",
    "container": true,
    "noText": true,
    "style": {
        "spacing.p": "6",
        "backgrounds.color": "white",
        "borders.width": "1",
        "borders.color": "slate-300",
        "borders.radius": "md"
    },
    "children": [
        {
            "name": "h3",
            "text": "Judul Modal",
            "style": {
                "typography.size": "xl",
                "typography.weight": "bold"
            }
        },
        {
            "name": "p",
            "text": "Pesan penting muncul di sini."
        }
    ],
    "attribut": [
        {
            "name": "open",
            "type": "flag"
        }
    ]
}
```

### 3. Progress Bar (`progress`)
Elemen indikator progres bawaan HTML yang unik karena bisa langsung diatur nilai `value` dan `max`-nya lewat tab Atribut.

```json
{
    "name": "progress",
    "title": "bilah progres",
    "icon": "percent",
    "grup": "Form",
    "noText": true,
    "style": {
        "sizing.w": "full"
    },
    "attribut": [
        {
            "name": "value",
            "type": "text"
        },
        {
            "name": "max",
            "type": "text"
        }
    ]
}
```

### 4. Sub-Elemen `code` (Tersembunyi dari Palet / Inline)
Jika ingin `code` bisa dipakai berdiri sendiri atau sebagai anak dari `pre` dan `p`:

```json
{
    "name": "code",
    "title": "kode sebaris",
    "icon": "code",
    "grup": "Teks",
    "container": false,
    "text": "npm run dev",
    "style": {
        "spacing.px": "2",
        "spacing.py": "1",
        "backgrounds.color": "slate-100",
        "typography.size": "sm",
        "borders.radius": "md"
    }
}
```

---

## Ringkasan Kategori Saat Ini

Total **47 elemen** terdaftar di [`data/elements.json`](data/elements.json):

| Grup (`grup`) | Jumlah | Elemen |
| :--- | :---: | :--- |
| **Struktur** | 9 | `div`, `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`, `hr` |
| **Teks** | 12 | `h1`, `h2`, `h3`, `h4`, `h5`, `h6`, `p`, `span`, `i`, `b`, `a`, `blockquote` |
| **List & Tabel** | 3 | `ul`, `ol`, `table` |
| **Form** | 6 | `form`, `label`, `input`, `textarea`, `select`, `button` |
| **Media** | 5 | `img`, `figure`, `video`, `audio`, `iframe` |
| **Interaktif** | 1 | `details` |
| *(Tanpa grup / `palette: false`)* | 11 | `option`, `figcaption`, `summary`, `li`, `caption`, `thead`, `tbody`, `tfoot`, `tr`, `th`, `td` |
