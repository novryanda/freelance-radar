# Freelance Radar — Next.js

Radar lowongan freelance & remote (tech) dari 9 sumber (termasuk Glints & Projects.co.id untuk Indonesia), dianalisis AI.
Rewrite Next.js dari dashboard statis v4 — data tetap dari pipeline Python (`scrape.py` → SQLite), aplikasi ini **read-only** terhadap database.

## Stack

- **Next.js 16** (App Router, Turbopack, `output: "standalone"`)
- **TypeScript** strict
- **Tailwind CSS v4** + design tokens sendiri (paper `#f7f5f0`, brand `#17805b`, amber budget)
- **SQLite** via `node:sqlite` (built-in Node ≥ 22.13 — tanpa native dependency)
- Font: Plus Jakarta Sans + JetBrains Mono (next/font)

## Arsitektur

```
app/
  page.tsx            # daftar + filter server-side (?cat&kind&sort&src&q&stale&p&per)
  job/[id]/page.tsx   # halaman detail (share link)
  @modal/(.)job/[id]  # modal intercepting route (klik dari daftar → modal, direct → halaman)
lib/
  db.ts               # koneksi SQLite read-only singleton
  jobs.ts             # query: listJobs/getJob/getMeta (filter, sort, pager, stats)
  cats.ts             # katalog kategori + sumber + sort
  format.ts           # money/age/desc formatter + sanitasi bid_avg
components/           # JobRow, JobDetail, FilterToolbar, Pagination, SearchBox, ReadMore, ModalShell…
```

- Semua filter & pagination = URL search params → render server-side (bukan fetch client).
- `desc` dipecah jadi paragraf/bullet (`fmtDesc`), URL diberi zero-width space.
- `bid_avg` ngawur dari sumber dibuang (`cleanAvgFor`: > 2× budget_max).

## Menjalankan

```bash
npm install
# env: lokasi database pipeline
copy .env.example .env.local   # isi FREELANCE_DB
npm run dev        # development
npm run build && npm run start  # production
```

## Data

DB ditulis oleh pipeline lama (`C:\Users\User5\Projects\freelance-radar\`: `scrape.py` + `ai_explain.py`), cron 07:00 WIB. Aplikasi ini hanya membaca `jobs`, `runs`, `kv`.

## Deploy

`Dockerfile` (multi-stage, standalone) + volume `/data` berisi `freelance.db`.
Di Dokploy: app Node → mount volume `freelance-data:/data`, env `FREELANCE_DB=/data/freelance.db`, `PORT=3000`, domain `freelance.novryanda.cv`.
Sync DB dari laptop: jalankan pipeline → `scp freelance.db` → `docker cp` ke container/volume.
