# Brief spot-the-difference — 15 Des 2026 (disiapkan pagi, sebelum build 11.10 WIB)

Bounty: best-spot-the-difference-game-20261215-0400, $100, 50 tempat berbayar, TANPA fee (terverifikasi dari requirements pagi ini).
Tutup: 16 Des 11.00 WIB. Blind rounds: 15 Des 17.00, 23.00, 16 Des 05.00, final 11.00 WIB.
Entri yang dihitung: yang terakhir terkirim. Jadi strategi V2: v1 masuk sebelum 17.00, iterasi tiap round.

## Kenapa genre ini beda dari tiga game kemarin
Threadbell 49,5% → Lantern Tide 49,39% → Bannerfall 58,47%: screenshot-first menaikkan ribuan peringkat tapi belum tembus cutoff berbayar (~71%+).
Di spot-the-difference, screenshot cover ADALAH gameplay-nya: dua scene berdampingan. Keunggulan yang bisa diambil:
cover harus langsung terbaca di ukuran kecil (cek 768x480): dua panel besar, kontras tinggi, lingkaran penanda perbedaan yang sudah ditemukan terlihat jelas, HUD besar (sisa perbedaan, timer, skor), judul pitch ~14 kata — bukan judul satu kata.

## Bar desain v1
- Scene digambar prosedural (canvas/SVG), bukan aset tempel: minimal 6 scene berbeda tema (pasar, pelabuhan, hutan, kota malam, dapur, taman) supaya screenshot ke-2/3/4 benar-benar adegan berbeda, bukan variasi cover.
- Perbedaan per level: 5–7, campuran jenis (hilang, warna berubah, berpindah, bertambah) dan ukuran — sebagian besar cukup besar untuk terlihat di thumbnail, 1–2 kecil untuk tantangan.
- Sistem dalam: level berjenjang + peta level, timer, hint terbatas, penalti klik salah, skor + bintang, mode harian (seed tanggal), streak.
- 4 screenshot 1280x720: cover (dua panel + lingkaran ditemukan + HUD), peta level, scene tema lain di tengah permainan, layar menang/bintang.
- Tes logika: generator perbedaan deterministik per seed, klik benar/salah, hint, timer habis, progres level. Playtest 0 error.

## Jadwal hari ini
- 11.10 build lokal mulai (sudah terjadwal).
- Target v1 siap repo+push+submit sore, sebelum blind round 17.00 — butuh tap persetujuan Seven di chat live (push tidak bisa pre-approve).
- Skor round 17.00 → v2 sebelum 23.00; round 23.00 → v3 sebelum 05.00 bila perlu; final 11.00 besok.
- Kalau Seven tidak aktif saat keputusan menunggu: laporkan ke Ruang Sapa agar Mu mengingatkan (instruksi Seven 14 Des).
