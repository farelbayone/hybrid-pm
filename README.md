# Hybrid PM – Dashboard Portfolio Proyek (fullstack, Vercel)

Frontend statis (`index.html`) + serverless API (`/api`) + login GitHub + database Upstash Redis. Tanpa dependensi npm.

## Deploy
1. Push folder ini ke repo GitHub.
2. **GitHub OAuth App**: GitHub → Settings → Developer settings → OAuth Apps → New.
   - Homepage URL: `https://NAMA-APP.vercel.app`
   - Callback URL: `https://NAMA-APP.vercel.app/api/auth?a=callback`
   - Simpan Client ID dan buat Client Secret.
3. Vercel → Add New Project → import repo (Framework: Other).
4. Tab **Storage** (atau Marketplace) → tambahkan **Upstash Redis** dan hubungkan ke project. Variabel `KV_REST_API_URL` dan `KV_REST_API_TOKEN` terisi otomatis.
5. Settings → Environment Variables:
   - `GITHUB_ID`, `GITHUB_SECRET`
   - `SESSION_SECRET` (string acak panjang, mis. `openssl rand -hex 32`)
   - `ALLOWED_USERS` (opsional, username GitHub dipisah koma; kosong = semua akun GitHub boleh masuk)
6. Redeploy. Buka situs, klik "Masuk dengan GitHub".

Catatan: tiap akun GitHub punya workspace data sendiri.

## Fitur
Dashboard (KPI, kurva S, budget vs aktual, beban tim, milestone terdekat, filter per proyek) · Proyek (CRUD, progres manual atau otomatis dari task, ekspor CSV) · Gantt/Roadmap dengan milestone · Kanban · Milestone · Risiko · Ekspor/impor JSON · Kosongkan data · Indikator simpan.

## Belum ada
Kalender, halaman Fase dan Panduan, pencarian/pengurutan tabel, riwayat progres untuk kurva S yang akurat.
