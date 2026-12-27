# Dashboard Kinerja Penjualan Superstore

Dashboard ini membantu pengguna membandingkan penjualan antarkategori, menemukan periode dengan penjualan tertinggi, dan melihat kontribusi setiap segmen pelanggan di Amerika Serikat selama 2015–2018.

**Deployment Vercel** — [Buka dashboard](https://superstore-sales-dashboard-five.vercel.app/)

## Sumber dan cakupan data

[Superstore Sales Dataset oleh Rohit Sahoo di Kaggle](https://www.kaggle.com/datasets/rohitsahoo/sales-forecasting) menyediakan berkas `train.csv` berisi 9.800 baris produk dan 18 kolom. Tanggal pesanan berkisar dari 3 Januari 2015 hingga 30 Desember 2018. Satu pesanan dapat mencakup beberapa baris produk.

Dashboard memakai delapan kolom sumber. `Order Date` menentukan periode dan `Region` menentukan wilayah. `Category`, `Sub-Category` dan `Segment` mengelompokkan penjualan. `Sales` menyatakan nilai penjualan dalam dolar AS. `Order ID` dan `Customer ID` menentukan pesanan dan pelanggan unik.

## Visualisasi Chart.js

| Grafik | Pengolahan dan interpretasi |
| --- | --- |
| Batang horizontal | Menjumlahkan Sales berdasarkan Category dan mengurutkannya dari nilai tertinggi. Panjang batang membandingkan Technology, Furniture, dan Office Supplies. |
| Garis | Menjumlahkan Sales berdasarkan bulan pesanan. Pilih Triwulan untuk menggabungkan setiap tiga bulan berurutan. Titik tertinggi menunjukkan periode puncak. |
| Lingkaran | Membagi penjualan Consumer, Corporate, dan Home Office dengan total penjualan yang lolos filter. Persentase menunjukkan kontribusi nilai penjualan. |

## Cara menggunakan

1. Pilih tahun dan wilayah. Seluruh ringkasan, grafik, peringkat, dan tabel mengikuti filter ini. Tombol panah melingkar mengembalikan pengaturan awal.
2. Pilih **Bulanan** atau **Triwulan** untuk mengubah interval grafik garis. Arahkan kursor atau ketuk grafik untuk melihat angka yang lebih presisi.
3. Pilih **Lihat semua** untuk melihat 17 subkategori menurut nilai penjualan atau **Lihat tabel bulanan** untuk memeriksa perhitungan per bulan.
4. **Ekspor CSV** mengunduh ringkasan bulanan sesuai filter, termasuk saat grafik garis ditampilkan per triwulan.

## Cara menghitung dan memeriksa hasil

- Total penjualan adalah jumlah Sales dari seluruh baris yang lolos filter. Penjumlahan memakai bilangan bulat dalam satuan 1/10.000 USD untuk mempertahankan empat tempat desimal sumber.
- Pesanan dan pelanggan dihitung menggunakan ID unik dalam periode yang dipilih. Seorang pelanggan dapat berbelanja di lebih dari satu bulan, sehingga jumlah pelanggan bulanan tidak dapat langsung dijumlahkan menjadi pelanggan tahunan.
- Rata-rata per pesanan adalah total penjualan dibagi jumlah pesanan unik. Angka kartu dibulatkan untuk tampilan. Grafik kecil di kartu menunjukkan 12 bulan terakhir dalam periode terpilih.
- Tanpa filter, total penjualan sebesar US$2.261.536,78 dari 4.922 pesanan dan 793 pelanggan. Rata-rata per pesanan sebesar US$459,48.
- Pada 2018 di wilayah West, totalnya US$248.130,93 dari 530 pesanan dan 393 pelanggan.
- Kategori Technology memimpin dengan US$827.455,87 pada seluruh periode. Segmen Consumer menyumbang 50,8% dari total penjualan. Dataset tidak menyediakan laba atau kuantitas produk.

## Menjalankan proyek

Ekstrak seluruh berkas ke satu folder lalu buka `index.html` di browser modern. Alternatifnya, gunakan Live Server di VS Code. Tidak ada proses instalasi atau build. Semua pustaka dan font yang diperlukan disertakan.

| File | Peran |
| --- | --- |
| index.html | Struktur halaman, kontrol, dialog, dan tiga canvas |
| style.css | Tata letak responsif, warna, dan tipografi |
| data.js | Data olahan dari CSV Kaggle |
| script.js | Filter, perhitungan, grafik, tabel, dan ekspor |
| siapkan-data.html | Alat opsional untuk menghasilkan kembali data.js dari CSV asli |
| chart.umd.js | Chart.js 4.4.9 |
| papaparse.min.js | Papa Parse 5.5.3 untuk membaca CSV pada alat pengolahan |
| jakarta.woff2 | Font Plus Jakarta Sans |

## Membuat ulang data

Unduh dataset melalui tautan Kaggle di atas dan ekstrak `train.csv`. Buka `siapkan-data.html`, pilih CSV asli, lalu simpan `data.js` hasil unduhan di folder proyek. Muat ulang dashboard. Alat ini disiapkan untuk versi dengan 9.800 baris pada 2015–2018. Pemrosesan berlangsung di browser. ID asli diganti nomor urut konsisten, sementara nama dan alamat pelanggan tidak disertakan. CSV mentah tidak diperlukan dalam repositori.

## Deployment

Unggah isi folder ke GitHub dengan `index.html` di direktori utama. Impor repositori ke Vercel, pilih preset **Other**, gunakan direktori utama sebagai Root Directory dan biarkan Build Command kosong. Gunakan domain produksi pada bagian Deployment Vercel di atas.

## Referensi dan lisensi

- [Chart.js](https://www.chartjs.org/) — [MIT](LICENSE-Chartjs.md)
- [Papa Parse](https://www.papaparse.com/) — [MIT](LICENSE-PapaParse.txt)
- [Plus Jakarta Sans](https://fonts.google.com/specimen/Plus+Jakarta+Sans) — [SIL OFL](LICENSE-Jakarta.txt)
