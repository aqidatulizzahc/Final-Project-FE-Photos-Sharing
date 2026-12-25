# Mo Makan Apss

Front-end aplikasi web berbagi foto makanan berbasis **React + Vite (JavaScript)**, **Tailwind CSS v4**, **shadcn/ui (`@base-ui/react`)**, **Hugeicons**, **React Router**, **TanStack Query**, **Axios**, dan **Vitest**.

## Dokumen Proyek

- `AGENTS.md` — panduan kerja agent dan aturan proyek
- `PRD.md` — kebutuhan fitur dan aturan prefiks `mkn_`
- `TASKSLIST.md` — progres fase pengembangan
- `ARCHITECTURE.md` — aturan teknis dan API contract
- `DESIGN.md` — token desain, tipografi, dan tata letak
- `docs/API.md` — hasil verifikasi 29 endpoint backend
- `CHANGELOG.md` — riwayat perubahan

## Konfigurasi Environment

Salin `.env.example` menjadi `.env`, lalu isi nilai berikut:

```env
VITE_API_BASE_URL=
VITE_API_KEY=
```

Jangan pernah commit file `.env` atau file koleksi Postman.

## Perintah

```bash
npm install
npm run dev
npm run lint
npm run test
npm run build
```

Panduan deployment cPanel akan dilengkapi pada Fase 8.
