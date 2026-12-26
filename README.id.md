# SLOPVAX

[English](README.md)

**Template website yang nggak kelihatan buatan AI**, plus skill Claude Code dan scanner-nya.

<img src="site/shots/perigee.webp" width="49%" alt="perigee template" />
<img src="site/shots/roda.webp" width="49%" alt="roda template" />
<img src="site/shots/tinta.webp" width="49%" alt="tinta template" />
<img src="site/shots/janji.webp" width="49%" alt="janji template" />

## Template

Masing-masing satu file HTML, tanpa build. Coba langsung di [slopvax.nodezio.com](https://slopvax.nodezio.com/?lang=id).

| Template | Untuk | Fitur khas |
|---|---|---|
| [**Goraikō**](https://slopvax.nodezio.com/templates/goraiko/) | Panduan perjalanan | Langit makin terang dan ketinggian naik seiring kamu scroll. |
| [**Perigee**](https://slopvax.nodezio.com/templates/perigee/) | Perusahaan antariksa | Atur orbit di globe 3D dan lihat kapan satelitnya lewat di atas kotamu. |
| [**Sill**](https://slopvax.nodezio.com/templates/sill/) | Toko tanaman | Geser tanaman di ruangan dan lihat apakah dia betah di situ. |
| [**Runout**](https://slopvax.nodezio.com/templates/runout/) | Band dan album | Piringan hitam yang bisa diputar, ditarik mundur, dan digesek. |
| [**Roda**](https://slopvax.nodezio.com/templates/roda/) | Rakit produk | Rakit sepeda sendiri. Warna, setang, dan aksesori langsung mengubah gambar dan harganya. |
| [**Selasar**](https://slopvax.nodezio.com/templates/selasar/) | Vila dan homestay | Pilih kamar dan tanggal, lihat totalnya, tanya lewat WhatsApp. |
| [**Janji**](https://slopvax.nodezio.com/templates/janji/) | Undangan nikah | Pintu batik terbuka ke foto pengantin. Ada nama tamu, hitung mundur, kalender, dan RSVP WhatsApp. |
| [**Seduh**](https://slopvax.nodezio.com/templates/seduh/) | Toko kopi | Timer seduh yang bilang kapan menuang dan seberapa banyak. |
| [**Tinta**](https://slopvax.nodezio.com/templates/tinta/) | Studio kreatif | Tinta hidup yang berputar mengikuti kursor dan berubah di tiap proyek. |
| [**Lereng**](https://slopvax.nodezio.com/templates/lereng/) | Lomba lari gunung | Geser pelari di rutenya dan lihat jam berapa kamu sampai. |
| [**Kotak**](https://slopvax.nodezio.com/templates/kotak/) | Halaman produk | Drum machine yang beneran bisa dimainkan, beat-nya bisa dibagikan. |
| [**Overlap**](https://slopvax.nodezio.com/templates/overlap/) | Perencana rapat | Geser satu jam di banyak zona waktu, lalu salin undangannya. |
| [**Cukur**](https://slopvax.nodezio.com/templates/cukur/) | Barbershop | Pilih potongan, tukang cukur, dan jam, lalu pesan lewat WhatsApp. |
| [**Warung**](https://slopvax.nodezio.com/templates/warung/) | Menu warung makan | Tamu pesan dari meja, pesanannya terkirim ke WhatsApp. |
| [**Lowlight**](https://slopvax.nodezio.com/templates/lowlight/) | Portofolio foto | Satu strip foto menyamping. Bisa di-scroll, digeser, atau pakai keyboard. |
| [**Margin**](https://slopvax.nodezio.com/templates/margin/) | CV | Sorot satu keahlian, lalu cetak rapi dalam satu halaman. |
| [**Tanah**](https://slopvax.nodezio.com/templates/tanah/) | Toko online | Ada filter, batas stok, dan keranjang yang tetap ada saat kamu kembali. |
| [**Meja**](https://slopvax.nodezio.com/templates/meja/) | Portofolio pribadi | Meja penuh foto yang bisa digeser, dibalik, dan dilihat pakai kaca pembesar. |
| [**Tailrace**](https://slopvax.nodezio.com/templates/tailrace/) | Alat developer | Konsol log live yang memfilter sambil kamu mengetik. |
| [**Nada Malam**](https://slopvax.nodezio.com/templates/nada/) | Festival musik | Jadwal yang menyimpan pilihanmu dan memberi tahu kalau bentrok. |
| [**Receh**](https://slopvax.nodezio.com/templates/receh/) | Landing page aplikasi | HP di halamannya beneran bisa membagi tagihan, koinnya menumpuk per orang. |
| [**Sajen**](https://slopvax.nodezio.com/templates/sajen/) | Restoran | Sorot menu untuk lihat piringnya, lalu tulis email reservasi. |
| [**Batu**](https://slopvax.nodezio.com/templates/batu/) | Studio arsitektur | Tiap rumah bisa dilihat sebagai foto, denah, atau potongan. |
| [**Loka**](https://slopvax.nodezio.com/templates/loka/) | Dashboard | Pesanan, penjualan, dan stok toko kecil. Semua tombolnya jalan. |

```bash
npx github:lexyerresta/slopvax templates            # daftar template
npx github:lexyerresta/slopvax new kotak my-site    # membuat my-site/index.html
```

Sebelum online: ganti teks, foto, dan semua alamat `example.com`.

## Skill dan scanner

**Vaksin untuk AI slop.** Mesin genom desain yang membuat UI kebal terhadap hasil generik.
Bukan sekadar daftar larangan — Slopvax menumbuhkan *genom* desain dari dunia produkmu
sendiri, memaksa setiap keputusan visual diturunkan dari genom itu, lalu sebuah
scanner otomatis mengukur seberapa "hidup" hasilnya.

> *Slop itu bukan jelek. Slop itu bisa ditukar.*
> Ganti nama produknya dengan kompetitor — kalau halamannya masih masuk akal, itu slop.

## Kenapa beda

| | Daftar larangan biasa | **Slopvax** |
|---|---|---|
| Teori | "jangan pakai X" | AI regresi ke rata-rata → obatnya **pewarisan** dari genom |
| Arah desain | tanya user / pakai file desain | **Anchor × Tension**: benda fisik + benda yang bertentangan |
| Format arah | dokumen teks | `slopvax.genome.json` — **dibaca & ditegakkan mesin** |
| Deteksi | checklist manual | scanner otomatis 45 pengecekan + metrik entropi + drift genom |
| Skor | lulus/gagal | **4 Vitals** (Truth, Specificity, Craft, Pulse) 0–100 + verdict |
| Audiens | umum | 6 profil host (orang awam, desainer grafis, UI/UX, FE, BE, programmer) |
| Mode | satu alur | FORGE · GRAFT · AUTOPSY · TRANSPLANT · VACCINE |
| Anti-slop yang jadi klise | tidak dibahas | **Immune system**: slop orde-2 (krem+serif+grain, acid terminal, dll.) |
| Bahasa | Inggris | copy slop **EN + Bahasa Indonesia** |
| Ikon | sekilas | aturan khusus menggambar & menyajikan ikon |

## Isi

```
skills/slopvax/
├─ SKILL.md                  # inti: teori, mode, siklus SEED→GROW→EXPRESS→SCAN→VITALS
├─ references/
│  ├─ genome.md              # cara menumbuhkan genom (anchor, tension, traits, mark, tokens)
│  ├─ pathogens.md           # atlas patogen: ID, kelas, vital, silsilah, half-life, obat
│  ├─ organs.md              # per permukaan & 6 profil audiens
│  ├─ copy.md                # copywriting anti-slop EN + ID
│  ├─ icons.md               # slop dalam 24 piksel
│  └─ immune.md              # slop orde-2, protokol pengecualian, kebijakan kedaluwarsa
├─ templates/
│  ├─ slopvax.genome.json      # contoh genom (situs ikon)
│  └─ GENOME.md              # rasional 10 baris
├─ scripts/slopvax.mjs         # scanner, 0 dependency, Node ≥ 18
└─ examples/
   ├─ slop/index.html        # landing page AI khas → 16/100 SLOP
   └─ alive/index.html       # halaman dari genom    → 100/100 ALIVE
```

## Pakai

**Sebagai skill Claude Code:** salin folder `skills/slopvax/` ke `~/.claude/skills/slopvax/`
(atau `.claude/skills/slopvax/` di proyek). Claude otomatis memakainya untuk kerja UI.

**Scanner:**
```bash
node skills/slopvax/scripts/slopvax.mjs init                          # buat slopvax.genome.json + GENOME.md
node skills/slopvax/scripts/slopvax.mjs scan src                      # laporan
node skills/slopvax/scripts/slopvax.mjs scan src --genome slopvax.genome.json --gate 80   # untuk CI
node skills/slopvax/scripts/slopvax.mjs scan src --json               # output mesin
node skills/slopvax/scripts/slopvax.mjs sequence src                  # ekstrak genom dari kode lama
```
Abaikan satu baris: `<!-- slopvax-ignore ORN-04 -->` (atau `/* */`, `//`).

## Lisensi
MIT
