# Pecel Lele Arshaka

Aplikasi kasir premium untuk usaha restoran **Pecel Lele Arshaka** - Phase 1 (aktif) & Phase 2 (dalam pengembangan).

## Tujuan Project

Aplikasi kasir modern dan premium yang dirancang untuk pemilik usaha yang juga bertugas sebagai kasir. Aplikasi dapat digunakan melalui HP, tablet, dan laptop, serta disiapkan untuk pengembangan menjadi PWA yang mendukung transaksi offline dan sinkronisasi data antardevice pada fase berikutnya.

## Status Fase Pengembangan

### ✅ Phase 1 - Fondasi Aplikasi (Sudah Seluruh Fitur)
Semua fitur dasar aplikasi sudah selesai dan teruji build production-nya. Aplikasi dapat digunakan langsung untuk operasi harian.

### 🚧 Phase 2 - Fitur Lanjutan (Dalam Pengembangan)
Fitur-fitur ini sedang dikembangkan atau perlu integrasi backend untuk produksi.

## Teknologi yang Digunakan

- **Vite** - Build tool dan development server
- **TypeScript** - Bahasa pemrograman dengan type safety
- **HTML5** - Markup semantik
- **CSS Modular** - CSS yang dipisahkan berdasarkan tanggung jawab
- **CSS Custom Properties / Design Tokens** - Sistem tema yang dapat dipelihara
- **PWA Manifest** - Metadata untuk instalasi sebagai aplikasi
- **Service Worker** - Caching aset statis untuk dukungan offline dasar
- **IndexedDB** - Penyimpanan transaksi lokal di browser

## Persyaratan

- Node.js (versi 18 atau lebih baru)
- npm atau yarn

## Cara Instalasi Dependency

```bash
npm install
```

## Cara Menjalankan Development Server

```bash
npm run dev
```

Aplikasi akan tersedia di `http://localhost:5173`.

## Cara Melakukan Production Build

```bash
npm run build
```

Hasil build akan berada di folder `dist/`.

## Cara Melihat Hasil Build Secara Lokal

```bash
npm run preview
```

## Struktur Folder Utama

```
pecel-lele-arshaka/
├── index.html              # Entry point aplikasi
├── package.json            # Konfigurasi npm dan dependency
├── tsconfig.json           # Konfigurasi TypeScript
├── vite.config.ts          # Konfigurasi Vite
├── README.md               # Dokumentasi project
├── public/                 # Aset statis
│   ├── manifest.json       # Manifest PWA
│   ├── sw.js               # Service worker
│   ├── favicon.svg         # Ikon favicon
│   └── icons/              # Ikon PWA dalam berbagai ukuran
├── src/                    # Kode sumber
│   ├── main.ts             # Entry point aplikasi
│   ├── types.ts            # Definisi tipe TypeScript
│   ├── theme.ts            # Sistem manajemen tema
│   ├── storage.ts          # Utilitas penyimpanan lokal
│   ├── router.ts           # Router navigasi halaman
│   ├── components/         # Komponen UI yang dapat digunakan kembali
│   │   ├── Navigation.ts
│   │   ├── ThemeSelector.ts
│   │   └── OnlineStatus.ts
│   ├── pages/              # Halaman aplikasi
│   │   ├── Dashboard.ts
│   │   ├── Kasir.ts
│   │   ├── RiwayatTransaksi.ts
│   │   ├── Menu.ts
│   │   ├── Stok.ts
│   │   ├── Pengeluaran.ts
│   │   ├── Laporan.ts
│   │   └── Pengaturan.ts
│   └── styles/             # Stylesheet modular
│       ├── design-tokens.css   # Design tokens dasar
│       ├── themes.css          # Definisi keempat tema
│       ├── layout.css          # Tata letak aplikasi
│       ├── components.css      # Gaya komponen UI
│       └── pages.css           # Gaya halaman spesifik
└── dist/                   # Hasil production build
```

## ✅ Fitur yang Sudah Tersedia (Phase 1 - Sudah Dibangun & Berfungsi)

1. **Navigasi dasar** - 8 halaman dengan navigasi sidebar (desktop) dan bottom navigation (mobile)
   - Dashboard, Kasir, Riwayat Transaksi, Menu, Stok, Pengeluaran, Laporan, Laporan Penjualan, Shift, Pengaturan

2. **Sistem tema** - 4 tema yang dapat dipilih dengan perubahan langsung tanpa reload
   - Midnight Ember (default), Obsidian Gold, Ivory Espresso, Emerald Luxe
   - Preferensi tema disimpan di localStorage

3. **Desain responsif** - Tampilan yang optimal di HP, tablet, dan laptop
   - Sidebar navigasi untuk desktop, bottom navigation untuk mobile

4. **Indikator status koneksi** - Menampilkan status online/offline browser

5. **PWA manifest** - Siap untuk diinstal sebagai aplikasi di perangkat mobile
   - Manifest dan icons siap untuk install di Android/iOS

6. **Service worker** - Caching aset statis dasar
   - Mencache HTML, CSS, JS, dan favicon untuk performa loading ulang

7. **Sistem transaksi kasir** - Alur lengkap dari keranjang hingga invoice
   - Penambahan menu ke keranjang, pilihan jenis pesanan (dine-in/takeaway/online)
   - Pembayaran tunai ( dengan kembalian), QRIS, Transfer Bank
   - Cetak invoice struk (window.print)
   - Penyimpanan transaksi ke IndexedDB lokal

8. **Manajemen menu** - CRUD menu lengkap dengan persistensi localStorage
   - Tambah, edit, nonaktifkan/hapus menu
   - Harga dan ketersediaan stok
   - Data menyimpan ke localStorage, tidak hilang setelah reload

9. **Stok barang** - Penyesuaian stok dengan riwayat log
   - Tambah/kurangi/atur stok menu
   - Riwayat perubahan stok beserta alasan dan pengguna

10. **Pencatatan pengeluaran** - Catat pengeluaran operasional
    - Kategori: Bahan Baku, Bumbu, Gas, Listrik, Air, Gaji, Transportasi, Perawatan, Lain-lain
    - Riwayat pengeluaran dengan total

11. **Riwayat transaksi dan laporan** - Lihat dan analisis data penjualan
    - Riwayat lengkap dengan filter invoice dan tanggal (zone Jakarta)
    - Laporan harian: total transaksi, penjualan tunai/non-tunai
    - Laporan penjualan perbulan: breakdown per metode pembayaran (cash/QRIS/transfer)
    - Ringkasan total transaksi, pendapatan, dan distribusi metode

12. **Shift Kasir** - Buka dan tutup shift harian
    - Catat modal awal kas
    - Riwayat transaksi per shift
    - Hitung selisih kas (kas actual - kas expected)

## 🚧 Fitur Phase 2 - Tersisa untuk Dikembangkan

1. **Database Supabase dan autentikasi**
   - Integrasi dengan backend Supabase untuk akun pengguna multi-device
   - Migrasi data dari localStorage ke cloud
   - Role-based access control (admin/kasir)

2. **Sinkronisasi data antarperangkat**
   - Export/import data JSON untuk backup/manual sync
   - Konflik resolusi saat sinkronisasi multi-device
   - Data akan sinkronisasi ketika browser terhubung internet

3. **Dukungan transaksi offline penuh**
   - Antrean transaksi saat offline, otomatis disimpan ke IndexedDB
   - Sync otomatis saat koneksi kembali
   - Fungsi kasir tetap berjalan tanpa internet

4. **Integrasi printer struk**
   - Format HTML khusus struk cetak
   - Support printer thermal receipt printer
   - Preview struk sebelum print

5. **Fitur tambahan Phase 2+**
   - Pengguna multi-role dengan Supabase auth
   - Backup dan restore data ke cloud
   - Notifikasi saat stok rendah
   - Laporan keuangan lengkap dengan grafik

## Cara Mengganti Tema

1. Buka halaman **Pengaturan**
2. Pergi ke bagian **Tampilan & Tema**
3. Klik salah satu dari empat kartu tema:
   - **Midnight Ember** (default) - Charcoal gelap dengan aksen oranye
   - **Obsidian Gold** - Hitam pekat dengan aksen emas champagne
   - **Ivory Espresso** - Krem hangat dengan cokelat espresso
   - **Emerald Luxe** - Hijau zamrud gelap dengan aksen emas
4. Perubahan tema akan langsung diterapkan tanpa perlu memuat ulang halaman
5. Preferensi tema akan disimpan di localStorage dan tetap aktif setelah reload

## Lisensi

Internal - Pecel Lele Arshaka