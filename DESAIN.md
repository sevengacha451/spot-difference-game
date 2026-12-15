# DESAIN — WHAT CHANGED AT DAWN

Judul entri (pitch): **WHAT CHANGED AT DAWN v2 — spot-the-difference detective: 12 richly painted scenes, 84 story clues, blink-compare, zoom loupe, combo chains, daily case**

## Bar kompetisi (riset 15 Des 2026, 11:10 WIB)
131 submisi dalam 10 menit pertama; judul terkuat 24–29 kata pitch penuh
(12 scenes / 144 differences / blink-compare / zoom lens / combo / daily+endless).
Kata jenuh: twin, lantern, market, harbor — dihindari. Mekanik blink/loupe/combo/
daily sudah diklaim banyak kompetitor, jadi pembeda harus TERLIHAT di screenshot,
bukan sekadar disebut di judul.

## Pembeda utama: perbedaan = petunjuk cerita
Setiap scene adalah satu "kasus" misteri kecil. Tiap perbedaan yang ditemukan
adalah petunjuk (clue): cincin penanda tebal muncul di kedua panel, benang
putus-putus menghubungkan kedua cincin (seperti papan detektif), dan pita clue
di bawah layar membuka baris cerita kasus itu. Menyelesaikan 7 petunjuk =
memecahkan kasus: layar selesai menampilkan bintang + cerita utuh terbaca.
12 kasus × 7 petunjuk = 84 story clues.

## Konten
- 12 scene prosedural canvas, tema benar-benar beda: waterfront fajar, plaza
  siang, hutan pinus, kota malam neon, dapur, taman bunga, pantai, stasiun,
  jalan toko roti, perpustakaan, peternakan, desa salju.
- 7 perbedaan per scene, 8 jenis: hilang (missing), warna berubah (color),
  berpindah (moved), bertambah (added), ukuran berubah (resized), terbalik
  (flipped), angka/teks berubah (text), pola berubah (pattern).
- Perbedaan adil & terbaca: mayoritas besar/jelas di thumbnail, maks 1–2 kecil
  per scene; dua panel identik selain 7 perbedaan itu.

## Sistem
- Peta 12 kasus: unlock berjenjang, bintang 1–3 per kasus, total bintang.
- Timer per kasus (150 dtk, turun di kasus akhir), 3 hint (lingkaran berdenyut),
  penalti klik salah (−5 dtk, combo putus, tanda X merah sesaat, −25 skor).
- Combo chain: temukan beruntun dalam 8 dtk → pengali skor naik sampai ×3,
  terlihat besar di HUD. Skor, streak hari, progres localStorage.
- Daily case: seed dari tanggal (kasus sama untuk semua orang hari itu).
- Endless: scene acak ber-seed berurutan, skor kumulatif, +waktu tiap petunjuk.
- Pause (P/Esc), restart (R), hint (H), tahan SPACE = blink-compare (panel
  kanan berkedip menampilkan versi kiri), zoom loupe mengikuti mouse,
  panah/Enter navigasi peta. Suara WebAudio setelah interaksi pertama.

## Screenshot-first (canvas 1280×720)
Cover = gameplay: dua panel besar memenuhi layar, 3 perbedaan ditemukan
(cincin tebal terang + benang penghubung), HUD besar (counter "4 LEFT", timer,
skor, combo), pita clue di bawah. Font HUD ≥28px. Dicek diperkecil 768×480:
panel, cincin, counter harus tetap terbaca — perbesar elemen, bukan tambah
detail kecil. Screenshot lain: peta 12 kasus + bintang; kota malam di tengah
permainan + loupe terlihat; layar kasus selesai + bintang + cerita utuh.
Mode `?shot=cover|map|city|win` deterministik (seed tetap, timer diam).

## v2 (15 Des 2026, sesudah round 1: 2.168/9.926, 58,6%)
Kritik dingin v1: cover terbaca + cincin jelas, tapi scene renggang/flat
dibanding klaim "12 painted scenes"; map scene 8-12 terkunci/redup terbaca
hanya 7; screenshot solved tertutup modal. V2: lapisan tekstur terlukis
deterministik per backdrop (kilau air + tiang dermaga + siluet layar jauh,
punggungan pinus + rumput + bunga, grid trotoar + marka jalan + neon,
motif wallpaper + panel wainscot + karpet bermotif, gundukan salju +
jejak kaki), bayangan kontak tiap elemen, vignette lembut — identik di
kedua panel, bukan perbedaan palsu. Staging map: 12 kasus menyala semua,
jarak nama/bintang dibetulkan. Screenshot 4 diganti gameplay interior
dapur padat dengan cincin hint aktif. Judul pitch v2 menyebut "richly
painted" sesuai yang terlihat.
