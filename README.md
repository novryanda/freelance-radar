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

DB ditulis pipeline lokal (`C:\Users\User5\Projects\freelance-radar\`: `scrape.py`), cron 07:00 WIB. Aplikasi ini hanya membaca `jobs`, `runs`, `kv`.

Analisis AI bersifat **on-demand**: halaman detail lowongan punya tombol "Generate analisis AI" yang memanggil `GET /api/ai/<id>` (serverless → 9Router `combos-harbor-deepseek`, env `NINEROUTER_KEY`). Analisis lama yang tersimpan di DB (`ai_json`) tetap ditampilkan langsung.

## Deploy

Produksi: [Vercel](https://vercel.com) project `freelance-radar` (repo `novryanda/freelance-radar`, branch `main`, auto-deploy tiap push), domain **https://freelance.novryanda.cv**.

Data: snapshot `data/freelance.db` di-bundle ke repo (`outputFileTracingIncludes`), diperbarui pipeline harian `sync_vercel.py` (backup SQLite → commit → push). `Dockerfile` standalone tetap ada untuk self-host opsional (env `FREELANCE_DB`).
