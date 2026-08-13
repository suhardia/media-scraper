# Wire Cari — Pemantau Media Online Indonesia

Web app untuk mencari berita dari media online berbahasa Indonesia berdasarkan
kata kunci dan rentang tanggal, dibangun dengan Next.js dan siap deploy ke Vercel.

## Cara kerja

Alih-alih scrape HTML tiap situs media satu per satu (rapuh — struktur halaman
sering berubah, dan berisiko diblokir), aplikasi ini mengambil data dari
**Google News RSS**, yang mengagregasi hampir semua media online Indonesia dan
mendukung filter tanggal via query `after:`/`before:`. Setiap pencarian
menghasilkan: judul, sumber media, tanggal terbit, cuplikan, dan tautan ke
artikel asli.

## Menjalankan secara lokal

```bash
npm install
npm run dev
```

Buka http://localhost:3000

## Deploy ke Vercel

1. Push folder ini ke repo GitHub (atau GitLab/Bitbucket).
2. Buka https://vercel.com/new, import repo tersebut.
3. Vercel otomatis mendeteksi Next.js — tidak perlu konfigurasi tambahan.
4. Klik Deploy.

Atau lewat CLI:

```bash
npm i -g vercel
vercel
```

## Struktur

- `app/page.js` — form pencarian (kata kunci + rentang tanggal) dan tampilan hasil.
- `app/api/scrape/route.js` — API route (serverless function) yang mengambil dan
  mem-parsing RSS Google News.
- `app/globals.css` — styling.

## Menyesuaikan sumber

Kalau Anda ingin membatasi hasil ke media tertentu saja (mis. hanya Kompas dan
Tempo), tambahkan `site:kompas.com OR site:tempo.co` ke variabel `query` di
`app/api/scrape/route.js` sebelum di-encode ke URL RSS.

## Batasan yang perlu diketahui

- Google News RSS biasanya membatasi jumlah hasil per query (sekitar 100 item),
  jadi untuk kata kunci yang sangat umum, gunakan rentang tanggal yang lebih
  sempit agar hasil lebih relevan dan lengkap.
- Tautan hasil pencarian mengarah ke redirect Google News, yang otomatis
  meneruskan ke artikel asli saat diklik.
- Ini menggunakan endpoint publik Google News tanpa API key — kalau volume
  permintaan sangat tinggi, pertimbangkan menambah caching (mis. Vercel KV)
  agar tidak memanggil ulang query yang sama berkali-kali.
