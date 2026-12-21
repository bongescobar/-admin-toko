# Admin Toko — Website Pembukuan Penjualan

Website pembukuan toko gas, Aqua/Vit galon, air dus, dan produk lainnya. Tampilan dibuat sederhana seperti buku pembukuan digital.

## Fitur pada versi awal

- Login satu admin melalui Supabase Auth.
- Dashboard penjualan, keuntungan, utang, transaksi, dan stok.
- Pembukuan Warung dan Delivery terpisah.
- Input transaksi: isi saja, tukar isi, dan kosong saja.
- Harga jual dapat diubah saat transaksi; harga khusus pelanggan dapat disimpan.
- Harga modal disimpan sebagai snapshot saat transaksi agar laporan lama tidak berubah.
- Stok isi/kosong diperbarui saat transaksi; penghapusan transaksi mengembalikan stok.
- Permintaan pelanggan dengan checkbox sudah/belum dikirim.
- Pembelian stok, pencatatan utang dan pembayaran sebagian, pengeluaran.
- Rekap periode dan ekspor CSV yang dapat dibuka dengan Excel.
- Backup data dalam JSON.

## 1. Siapkan Supabase

1. Buat project di https://supabase.com/.
2. Buka **SQL Editor**, buat query baru, lalu jalankan seluruh isi `supabase-schema.sql`.
3. Buka **Authentication → Providers → Email**, aktifkan Email.
4. Buka **Authentication → Users → Add user**, buat satu akun admin menggunakan email dan password kamu.
5. Setelah akun admin dibuat, matikan **Allow new users to sign up / Enable sign ups** pada pengaturan Authentication agar orang lain tidak bisa membuat akun sendiri.
6. Buka **Project Settings → API** (atau API Keys). Salin Project URL dan `anon` / publishable key.
7. Buka `app.js`, ganti dua nilai berikut:

```js
const SUPABASE_URL = 'GANTI_DENGAN_SUPABASE_PROJECT_URL';
const SUPABASE_ANON_KEY = 'GANTI_DENGAN_SUPABASE_ANON_KEY';
```

Jangan pernah memasukkan `service_role` key ke website.

## 2. Uji website di komputer

Karena JavaScript menggunakan module, jalankan melalui server lokal (bukan membuka `index.html` langsung). Cara mudah:

- Jika memakai VS Code, pasang ekstensi **Live Server**, lalu klik kanan `index.html` → **Open with Live Server**.
- Atau jalankan `python -m http.server 8000` dari folder proyek, lalu buka `http://localhost:8000`.

Login dengan akun admin yang dibuat di Supabase.

## 3. Upload ke GitHub Pages

1. Buat repository GitHub baru, misalnya `admin-toko`.
2. Upload semua file dan folder proyek ini ke repository: `index.html`, `style.css`, `app.js`, `supabase-schema.sql`, dan `README.md`.
3. Di repository buka **Settings → Pages**.
4. Pada **Build and deployment**, pilih **Deploy from a branch**.
5. Pilih branch `main` dan folder `/ (root)`, lalu tekan **Save**.
6. Tunggu proses selesai. Website akan tersedia di alamat `https://USERNAME.github.io/admin-toko/`.

## Catatan penting

- Supabase menyimpan dan menyinkronkan data lintas perangkat. GitHub Pages hanya meng-host file website.
- RLS di skema membatasi setiap baris data untuk user yang sedang login. Gunakan hanya satu akun admin dan nonaktifkan pendaftaran publik.
- Jangan membagikan email/password admin. Jika memungkinkan aktifkan MFA di Supabase.
- Versi awal ini menganggap pembelian stok menambah **stok isi**. Untuk produk yang tidak memiliki stok kosong, biarkan stok kosong bernilai 0.
- Harga modal transaksi disimpan sebagai snapshot; perubahan harga modal produk hanya berlaku untuk transaksi baru.
- Penghapusan transaksi bersifat permanen. Pastikan konfirmasi sebelum menghapus.
- Ekspor CSV menggunakan pemisah titik koma dan UTF-8 agar mudah dibuka di Excel Indonesia. Backup JSON adalah salinan data, bukan mekanisme restore otomatis.
- Supabase free tier memiliki batas penggunaan dan kuota; cek dashboard Supabase untuk pemakaian project.

## Batasan versi awal yang perlu diketahui

- Riwayat pembayaran utang disimpan pada tabel `debt_payments`; tampilan daftar riwayat pembayaran terpisah belum dibuat di antarmuka awal.
- Rekap laporan memakai transaksi yang tanggalnya berada dalam periode dipilih; saldo utang berjalan ditampilkan pada menu Utang.
- Menu permintaan hanya mencatat nama, daftar barang, tanggal, dan checkbox terkirim; tidak mengurangi stok atau menambah omzet.
- Transaksi dapat diedit selama belum memiliki riwayat pembayaran utang; transaksi yang memiliki pembayaran utang harus dihapus dan dicatat ulang agar histori pelunasan tidak rusak.
