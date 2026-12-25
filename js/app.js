/* Dashboard produksi kopi. Data berasal dari data/coffee-data.js (DATA_KOPI). */

// Setiap negara punya warna tetap di semua chart.
const WARNA = {
  Brasil: "#1d8a4e",
  Vietnam: "#e0a100",
  Kolombia: "#2f6fd0",
  Indonesia: "#cf2f3f",
  Etiopia: "#8a63d2",
  "Negara lain": "#c2b8ae",
};
const WARNA_BAR_LAIN = "#b59c86";
const NEGARA_PIE = ["Brasil", "Vietnam", "Kolombia", "Indonesia", "Etiopia"];
const TINTA = "#2a1d15";
const TINTA_2 = "#6a5a4e";
const GARIS = "#ece5dd";

const elemen = (id) => document.getElementById(id);
const angka = (n, desimal = 0) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
const persen = (n) => `${angka(n, 1)}%`;
const singkat = (ton) => {
  if (ton >= 1e6) return `${angka(ton / 1e6, 2)} juta`;
  if (ton >= 1e3) return `${angka(ton / 1e3)} ribu`;
  return angka(ton);
};

const indeksTahun = (tahun) => DATA_KOPI.tahun.indexOf(tahun);
const produksi = (negara, tahun) => DATA_KOPI.negara[negara][indeksTahun(tahun)];
const produksiDunia = (tahun) => DATA_KOPI.dunia[indeksTahun(tahun)];
const peringkat = (tahun) =>
  Object.keys(DATA_KOPI.negara)
    .map((negara) => ({ negara, ton: produksi(negara, tahun) }))
    .filter((d) => d.ton > 0)
    .sort((a, b) => b.ton - a.ton);

/* ---------- Pengaturan umum Chart.js ---------- */
Chart.defaults.font.family = 'system-ui, -apple-system, "Segoe UI", sans-serif';
Chart.defaults.font.size = 13;
Chart.defaults.color = TINTA_2;
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.backgroundColor = TINTA;
if (matchMedia("(prefers-reduced-motion: reduce)").matches) Chart.defaults.animation = false;

const judulSumbu = (text) => ({ display: true, text, color: TINTA_2 });

/* Menulis nilai di ujung setiap batang. */
const labelBar = {
  id: "labelBar",
  afterDatasetsDraw(chart) {
    const { ctx, data } = chart;
    ctx.save();
    ctx.fillStyle = TINTA;
    ctx.font = `600 13px ${Chart.defaults.font.family}`;
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((batang, i) => {
      ctx.fillText(singkat(data.datasets[0].data[i]), batang.x + 6, batang.y);
    });
    ctx.restore();
  },
};

/* Menulis persentase di dalam irisan yang cukup besar. */
const labelPie = {
  id: "labelPie",
  afterDatasetsDraw(chart) {
    const { ctx, data } = chart;
    const nilai = data.datasets[0].data;
    const total = nilai.reduce((a, b) => a + b, 0);
    ctx.save();
    ctx.font = `600 13px ${Chart.defaults.font.family}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((irisan, i) => {
      const porsi = (nilai[i] / total) * 100;
      if (porsi < 7) return;
      const { x, y, startAngle, endAngle, outerRadius } = irisan;
      const sudut = (startAngle + endAngle) / 2;
      ctx.fillStyle = ["Vietnam", "Negara lain"].includes(data.labels[i]) ? TINTA : "#fff";
      ctx.fillText(
        `${angka(porsi)}%`,
        x + Math.cos(sudut) * outerRadius * 0.72,
        y + Math.sin(sudut) * outerRadius * 0.72
      );
    });
    ctx.restore();
  },
};

/* ---------- Line chart ---------- */
const chartLine = new Chart(elemen("chart-line"), {
  type: "line",
  data: { labels: DATA_KOPI.tahun, datasets: [] },
  options: {
    interaction: { mode: "index", intersect: false },
    scales: {
      x: {
        title: judulSumbu("Tahun"),
        grid: { display: false },
        ticks: { maxRotation: 0, autoSkipPadding: 18 },
      },
      y: {
        title: judulSumbu("Produksi (ton)"),
        beginAtZero: true,
        grid: { color: GARIS },
        border: { display: false },
        ticks: { maxTicksLimit: 6, callback: (v) => (v >= 1e6 ? `${angka(v / 1e6, 1)} juta` : singkat(v)) },
      },
    },
    plugins: {
      legend: { align: "start", labels: { usePointStyle: true, pointStyle: "line", color: TINTA } },
      tooltip: { callbacks: { label: (c) => ` ${c.dataset.label}: ${angka(c.raw)} ton` } },
    },
  },
});

function gambarLine(pembanding) {
  const seri = pembanding ? ["Indonesia", pembanding] : ["Indonesia"];
  chartLine.data.datasets = seri.map((negara) => ({
    label: negara,
    data: DATA_KOPI.negara[negara],
    borderColor: WARNA[negara],
    backgroundColor: WARNA[negara],
    borderWidth: negara === "Indonesia" ? 3 : 2,
    pointRadius: 0,
    pointHoverRadius: 5,
  }));
  chartLine.update();

  const awal = DATA_KOPI.tahun[0];
  const akhir = DATA_KOPI.tahun.at(-1);
  const kelipatan = produksi("Indonesia", akhir) / produksi("Indonesia", awal);
  let teks = `Produksi Indonesia naik ${angka(kelipatan, 1)} kali lipat, dari ${singkat(produksi("Indonesia", awal))} ton menjadi ${singkat(produksi("Indonesia", akhir))} ton.`;
  if (pembanding) {
    const selisih = DATA_KOPI.tahun.map((t) => produksi(pembanding, t) - produksi("Indonesia", t));
    // Tahun pertama sejak pembanding selalu berada di atas Indonesia sampai data terakhir.
    let i = selisih.length;
    while (i > 0 && selisih[i - 1] > 0) i--;
    const rasio = produksi(pembanding, akhir) / produksi("Indonesia", akhir);
    if (i === 0) {
      teks += ` ${pembanding} selalu berada di atas Indonesia, dan pada ${akhir} produksinya ${angka(rasio, 1)} kali produksi Indonesia.`;
    } else if (i < selisih.length && selisih.slice(0, i).some((s) => s > 0)) {
      // Posisi keduanya pernah bergantian, jadi "melampaui sejak" akan menyesatkan.
      teks += ` Posisi keduanya sempat bergantian. Pada ${akhir}, produksi ${pembanding} ${angka(rasio, 2)} kali produksi Indonesia.`;
    } else if (i < selisih.length) {
      teks += ` ${pembanding} melampaui Indonesia sejak ${DATA_KOPI.tahun[i]}, dan pada ${akhir} produksinya ${angka(rasio, 2)} kali produksi Indonesia.`;
    } else {
      teks += ` Pada ${akhir}, produksi ${pembanding} setara ${angka(rasio * 100)}% produksi Indonesia.`;
    }
  }
  elemen("judul-line").textContent =
    `Tren produksi kopi ${seri.join(" dan ")}, ${awal}–${akhir}`;
  elemen("wawasan-line").textContent = teks;
}

/* ---------- Bar chart ---------- */
const chartBar = new Chart(elemen("chart-bar"), {
  type: "bar",
  data: { labels: [], datasets: [{ label: "Produksi", data: [], borderRadius: 4, maxBarThickness: 24 }] },
  options: {
    indexAxis: "y",
    layout: { padding: { right: 72 } },
    scales: {
      x: {
        title: judulSumbu("Produksi (juta ton)"),
        beginAtZero: true,
        grid: { color: GARIS },
        border: { display: false },
        ticks: { maxTicksLimit: 5, callback: (v) => angka(v / 1e6, 1) },
      },
      y: {
        title: judulSumbu("Negara"),
        grid: { display: false },
        ticks: {
          autoSkip: false,
          color: TINTA,
          // Di layar sempit, nama panjang dipecah dua baris agar tidak terpotong.
          callback(nilai) {
            const nama = this.getLabelForValue(nilai);
            const spasi = nama.lastIndexOf(" ");
            return this.chart.width < 420 && nama.length > 13 && spasi > 0
              ? [nama.slice(0, spasi), nama.slice(spasi + 1)]
              : nama;
          },
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: { callbacks: { label: (c) => ` ${angka(c.raw)} ton` } },
    },
  },
  plugins: [labelBar],
});

function gambarBar(tahun, daftar) {
  const teratas = daftar.slice(0, 10);
  const posisi = daftar.findIndex((d) => d.negara === "Indonesia");
  chartBar.data.labels = teratas.map((d) => d.negara);
  chartBar.data.datasets[0].data = teratas.map((d) => d.ton);
  chartBar.data.datasets[0].backgroundColor = teratas.map((d) =>
    d.negara === "Indonesia" ? WARNA.Indonesia : WARNA_BAR_LAIN
  );
  chartBar.update();

  const pertama = daftar[0];
  elemen("judul-bar").textContent = `10 negara penghasil kopi terbesar, ${tahun}`;
  elemen("wawasan-bar").textContent =
    `Indonesia berada di peringkat ${posisi + 1}. Produksi ${pertama.negara}, yang teratas, ` +
    `${angka(pertama.ton / daftar[posisi].ton, 1)} kali produksi Indonesia.`;
}

/* ---------- Pie chart ---------- */
const chartPie = new Chart(elemen("chart-pie"), {
  type: "pie",
  data: {
    labels: [...NEGARA_PIE, "Negara lain"],
    datasets: [{
      data: [],
      backgroundColor: [...NEGARA_PIE, "Negara lain"].map((n) => WARNA[n]),
      borderColor: "#fff",
      borderWidth: 2,
    }],
  },
  options: {
    plugins: {
      legend: { display: false }, // legenda HTML di bawah chart memuat nama dan nilai
      tooltip: {
        callbacks: {
          label: (c) => {
            const total = c.dataset.data.reduce((a, b) => a + b, 0);
            return ` ${angka(c.raw)} ton (${persen((c.raw / total) * 100)})`;
          },
        },
      },
    },
  },
  plugins: [labelPie],
});

function gambarPie(tahun) {
  const total = produksiDunia(tahun);
  const nilai = NEGARA_PIE.map((n) => produksi(n, tahun) ?? 0);
  const lima = nilai.reduce((a, b) => a + b, 0);
  nilai.push(total - lima);
  chartPie.data.datasets[0].data = nilai;
  chartPie.update();

  elemen("legenda-pie").replaceChildren(
    ...chartPie.data.labels.map((nama, i) => {
      const li = document.createElement("li");
      const warna = document.createElement("i");
      const porsi = document.createElement("b");
      warna.style.background = WARNA[nama];
      porsi.textContent = persen((nilai[i] / total) * 100);
      li.append(warna, nama, porsi);
      return li;
    })
  );
  elemen("judul-pie").textContent = `Porsi produksi kopi dunia, ${tahun}`;
  elemen("wawasan-pie").textContent =
    `Lima negara ini, produsen terbesar pada ${DATA_KOPI.tahun.at(-1)}, menghasilkan ${persen((lima / total) * 100)} ` +
    `dari ${singkat(total)} ton kopi dunia.`;
}

/* ---------- Ringkasan dan tabel ---------- */
function isiRingkasan(tahun, daftar) {
  const ton = produksi("Indonesia", tahun);
  const sebelum = tahun - 10;
  const adaSebelum = indeksTahun(sebelum) >= 0;
  elemen("kpi-produksi").textContent = `${singkat(ton)} ton`;
  elemen("kpi-peringkat").textContent =
    `${daftar.findIndex((d) => d.negara === "Indonesia") + 1} dari ${daftar.length} negara`;
  elemen("kpi-porsi").textContent = persen((ton / produksiDunia(tahun)) * 100);
  elemen("kpi-ubah-label").textContent = adaSebelum ? `Perubahan sejak ${sebelum}` : "Perubahan 10 tahun";
  if (adaSebelum) {
    const ubah = (ton / produksi("Indonesia", sebelum) - 1) * 100;
    elemen("kpi-ubah").textContent = `${ubah >= 0 ? "+" : "−"}${persen(Math.abs(ubah))}`;
  } else {
    elemen("kpi-ubah").textContent = "Belum ada data";
  }
}

function isiTabel(tahun, daftar) {
  elemen("judul-tabel").textContent = `Produksi biji kopi hijau per negara, ${tahun}`;
  elemen("isi-tabel").replaceChildren(
    ...daftar.map((d, i) => {
      const tr = document.createElement("tr");
      if (d.negara === "Indonesia") tr.className = "indonesia";
      [i + 1, d.negara, angka(d.ton), `${angka((d.ton / produksiDunia(tahun)) * 100, 2)}%`].forEach((isi) => {
        tr.insertCell().textContent = isi;
      });
      return tr;
    })
  );
}

/* ---------- Interaksi ---------- */
function perbaruiTahun() {
  const tahun = Number(elemen("tahun").value);
  const daftar = peringkat(tahun);
  elemen("tahun-teks").textContent = tahun;
  isiRingkasan(tahun, daftar);
  gambarBar(tahun, daftar);
  gambarPie(tahun);
  isiTabel(tahun, daftar);
}

elemen("tahun").addEventListener("input", perbaruiTahun);
elemen("pembanding").addEventListener("change", (e) => gambarLine(e.target.value));

gambarLine(elemen("pembanding").value);
perbaruiTahun();
