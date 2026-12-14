# Kenalan sama Planet

Game edukasi untuk anak 5–8 tahun: kenalan dengan 8 planet + Matahari, lalu main tiga permainan.
Web statis, vanilla HTML/CSS/JS, tanpa framework, tanpa backend, tanpa akun.

**Pembuat:** [Feri Setyo Efendi](https://portofolioku-feri.vercel.app/) · **Dukung:** [Traktir kopi di Teer](https://teer.id/ferisetyoe)

![Desktop](design/shot-desktop.png)
![Mobile](design/shot-mobile.png)

## Jalankan

```bash
npm start        # http://localhost:4173
npm run check    # cek data 9 kartu + 23 klip audio
```

Audio diambil lewat `fetch`, jadi buka lewat server, bukan `file://`.

## Isi

- **Jelajah** — 9 kartu teman (Matahari + 8 planet): nama, gambar, fakta ≤8 kata, warna, urutan dari Matahari, jumlah bulan. Geser kartu atau pakai `←`/`→`; Astro membacakan faktanya.
- **Planet mana?** — Astro menyebut nama planet, anak memilih 1 dari 4 gambar.
- **Urutkan dari Matahari** — geser 4 planet ke urutan benar, ada tombol versi mudah (3 planet). Bisa juga ketuk planet lalu ketuk kotak (ramah keyboard & sentuh).
- **Kenali warna & cincin** — pertanyaan ciri: cincin, merah, terbesar, terpanas, dan seterusnya.
- **Umpan balik** — benar: bintang bertambah + pujian + bintang terbang ke penghitung. Salah: kartu bergoyang + ✕, tidak dipudarkan, boleh coba lagi.
- **Progres** — planet yang dikenal + bintang disimpan di `localStorage` (`kenalan-planet-v1`).
- **Animasi** — maskot bernapas, berkedip, mulutnya bergerak saat bicara; bintang berkelip dan orbit lambat di latar. Semua mati pada `prefers-reduced-motion`.

## Audio

Default-nya **Web Speech API** (`id-ID`). Kalau klip tersedia di `assets/audio/`, klip itu yang diputar
dan Web Speech jadi cadangan — jadi klip bisa diganti tanpa mengubah kode.

| Berkas | Isi |
| --- | --- |
| `assets/audio/p-*.mp3` | nama planet |
| `assets/audio/f-*.mp3` | fakta planet |
| `assets/audio/{welcome,retry,good1,good2,good3}.mp3` | sapaan, coba lagi, pujian |

Klip dibuat dengan `python tools/make-audio.py` (edge-tts, suara `id-ID-GadisNeural`). Tidak ada audio
sebelum interaksi pertama: suara baru aktif setelah ketukan atau tombol pertama.

## Berkas

| Berkas | Isi |
| --- | --- |
| `index.html` | struktur, maskot SVG, kerangka panel permainan |
| `styles.css` | tema, planet per warna, layout responsif, animasi |
| `game.js` | data planet, jelajah, tiga permainan, audio, progres |
| `check.js` | verifikasi data 8 planet + berkas audio (`npm run check`) |
| `serve.js` | server statis tanpa dependensi (port 4173) |
| `design/kenalan-planet.fig` | desain FigCraft (frame desktop 1280 & mobile 390) |
| `design/shot-*.png` | screenshot desktop & mobile |
| `tools/make-audio.py` | pembuat klip audio |

## Catatan

- Desain dibuat di FigCraft, diekspor ke `design/kenalan-planet.fig`; belum diimpor ke Figma.
- Font memakai font sistem membulat (`ui-rounded`, `Comic Sans MS`, `Segoe UI`) supaya tetap tanpa jaringan.
- Jumlah bulan mengikuti data 2025 (Jupiter 95, Saturnus 274, Uranus 28, Neptunus 16).
