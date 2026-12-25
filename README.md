# Produksi Kopi Indonesia dan Dunia, 1961–2024

Dashboard web tentang peran Indonesia di antara negara penghasil kopi dunia. Dibuat dengan HTML, CSS, JavaScript, dan Chart.js.

- **Dashboard:** https://dashboard-produksi-kopi.vercel.app
- **Repository:** https://github.com/petraginting/dashboard-produksi-kopi
- **Nama / NIM:** `Petra Priadi Septino Pralim Ginting / 2311102273`

![Tampilan desktop](screenshots/desktop.png)

<img src="screenshots/mobile.png" alt="Tampilan smartphone" width="320">

## Tujuan

Dashboard ini menjawab tiga pertanyaan:

1. Bagaimana perubahan produksi kopi Indonesia sejak 1961?
2. Di mana posisi Indonesia dibanding negara penghasil kopi lain?
3. Seberapa besar porsi Indonesia dalam produksi kopi dunia?

## Dataset

| | |
|---|---|
| **Nama** | Coffee bean production |
| **Sumber asli** | Food and Agriculture Organization of the United Nations (2025), *Production: Crops and livestock products* |
| **Diakses melalui** | [Our World in Data](https://ourworldindata.org/grapher/coffee-bean-production), 24 Desember 2026 |
| **Periode** | 1961–2024, tahunan |
| **Isi** | Produksi biji kopi hijau (belum disangrai) per negara, dalam ton |
| **Kolom** | Entity, Code, Year, Green coffee - Production (tonnes) |
| **Lisensi** | [CC BY 4.0, dengan ketentuan tambahan dari FAO](https://www.fao.org/contact-us/terms/db-terms-of-use) |

Pengolahan data dilakukan oleh `scripts/siapkan_data.py`:

- Baris gabungan seperti "Asia" dan kelompok pendapatan dibuang agar tidak ikut peringkat negara.
- Data "Ethiopia (former)" sebelum 1993 disambungkan ke Etiopia.
- Total dunia memakai angka dari sumber. Pada 2024, jumlah data per negara 1,3% lebih rendah dari total tersebut. Selisihnya masuk ke "Negara lain" di pie chart.

## Visualisasi

### Line chart: tren produksi
Menampilkan produksi Indonesia per tahun beserta satu negara pembanding yang bisa dipilih. Produksi Indonesia naik 7,8 kali lipat, dari 103 ribu ton (1961) menjadi 808 ribu ton (2024). Vietnam melampaui Indonesia sejak 1999.

### Bar chart: 10 produsen terbesar
Membandingkan produksi antarnegara pada tahun yang dipilih, dengan Indonesia diberi warna merah. Pada 2024, Indonesia berada di peringkat 4 setelah Brasil, Vietnam, dan Kolombia.

### Pie chart: porsi produksi dunia
Menunjukkan porsi lima produsen terbesar pada 2024 dan gabungan negara lain. Pada 2024, lima negara itu menghasilkan 67,6% kopi dunia, dengan porsi Indonesia 7,2%.

Penggeser tahun mengubah angka ringkasan, bar chart, pie chart, dan tabel data.

## Kredit foto

Foto hero: [Green Bean Coffee](https://commons.wikimedia.org/wiki/File:Green_Bean_Coffee.jpg) oleh DeaPeaJay, lisensi [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0). Ukurannya diperkecil, lalu di halaman dipotong dan diberi lapisan warna cokelat.

## Menjalankan secara lokal

Buka `index.html` langsung di browser. Tidak perlu instalasi.

Untuk mengolah ulang data dari CSV:

```
python scripts/siapkan_data.py
```

## Struktur proyek

```
index.html                       halaman dashboard
css/style.css                    tampilan dan tata letak responsif
images/hero-kopi.jpg             foto latar hero
js/app.js                        chart dan interaksi
js/vendor/chart.umd.js           Chart.js 4.4.4 (lisensi MIT)
data/coffee-bean-production.csv  data asli
data/coffee-data.js              data hasil olahan
scripts/siapkan_data.py          skrip pengolahan data
screenshots/                     tangkapan layar
```
