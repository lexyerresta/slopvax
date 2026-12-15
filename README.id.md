# SLOPVAX

[English](README.md)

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
Tentukan sendiri (MIT disarankan bila ingin dipakai luas).
