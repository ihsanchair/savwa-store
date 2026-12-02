# Deploy savwa.store ke Cloudflare

Jalankan dari komputer kamu (butuh Node 20+). Semua perintah di folder proyek ini.

## 1. Pasang dependensi dan login Cloudflare
```
npm install
npx cf auth login
```

## 2. Build dengan nomor WhatsApp pesanan
Ganti nomor (format 62..., tanpa +):
```
NEXT_PUBLIC_WA_NUMBER=62812xxxxxxx npm run build:vinext
```

## 3. Siapkan password admin (jangan di-commit)
Buat file `secrets.env` berisi (minimal 8 karakter, pakai yang panjang):
```
ADMIN_PASSWORD=isi-password-panjang-di-sini
```

## 4. Deploy (database D1 `savwa-db` dibuat otomatis)
```
npx cf deploy --prebuilt --secrets-file secrets.env
```

## 5. Isi database (sekali saja)
```
npx cf d1 list                       # salin ID database savwa-db
npx cf d1 migrations apply <ID-DB>   # menjalankan migrations/0001 dan 0002
```
Setelah itu buka alamat workers.dev yang ditampilkan:
- `/` etalase toko
- `/admin` dashboard (login pakai ADMIN_PASSWORD)

## 6. Pasang domain savwa.store
1. Cloudflare dashboard → Add a site → `savwa.store` (paket Free).
2. Di tempat membeli domain, ganti nameserver ke dua nameserver yang diberikan Cloudflare.
3. Setelah zone aktif: Workers & Pages → `savwa-store` → Settings → Domains & Routes → Add → Custom domain → `savwa.store`.

## Catatan
- Harga modal ada di `migrations/0002_seed_products.sql` dan database. Jangan buat repo ini publik.
- Mengubah nomor WhatsApp atau kode etalase: build ulang (langkah 2) lalu `npx cf deploy --prebuilt --secrets-file secrets.env`.
- Mengganti password admin: ubah `secrets.env`, deploy ulang (semua sesi login lama otomatis keluar).
