# Portofolio Ilham — Backend

REST API (Express 5) untuk portofolio. Data project di **Neon (Postgres)**, gambar di **Cloudinary**.

## Setup

```bash
npm install
cp .env.example .env   # lalu isi nilainya
npm run dev            # development (auto-reload)
npm start              # production
```

Tabel `projects` dibuat otomatis saat server pertama kali jalan.

## Environment (`.env`)

| Variable | Keterangan |
|---|---|
| `PORT` | Port server (default 3001) |
| `ADMIN_USER`, `ADMIN_PASSWORD` | Login admin |
| `JWT_SECRET` | String acak panjang untuk menandatangani token |
| `DATABASE_URL` | Connection string Neon (`...?sslmode=require`) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Kredensial Cloudinary |
| `CLOUDINARY_FOLDER` | Folder gambar (default `portfolio/projects`) |
| `CORS_ORIGINS` | Domain frontend, pisahkan dengan koma (kosong = `https://askara-studio-three.vercel.app`) |

## Endpoint

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| GET | `/api/health` | – | Cek server hidup |
| POST | `/api/login` | – | Body `{username, password}` → `{token}` |
| GET | `/api/projects` | – | Daftar project |
| POST | `/api/projects` | Bearer | `multipart/form-data`: name, category, description, url, tags (dipisah koma), sort_order, image |
| PUT | `/api/projects/:id` | Bearer | Sama seperti POST; `image` opsional (jika diisi, gambar lama dihapus) |
| DELETE | `/api/projects/:id` | Bearer | Hapus project beserta gambarnya |

Upload: png/jpg/webp/gif, maksimal 5 MB.

## Dengan frontend

Frontend ada di `../Portofolio-ilham`. Saat dev, Vite mem-proxy `/api` ke `localhost:3001`.
Untuk production, isi `VITE_API_URL` di frontend dengan URL backend ini dan `CORS_ORIGINS` di sini dengan domain frontend.
