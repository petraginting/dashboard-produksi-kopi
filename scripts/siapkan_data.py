"""Mengubah CSV asli menjadi data/coffee-data.js yang dibaca dashboard.

Jalankan dari folder mana pun:  python scripts/siapkan_data.py
"""
import csv
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "data"
SUMBER = DATA / "coffee-bean-production.csv"
HASIL = DATA / "coffee-data.js"

NAMA_ID = {
    "Brazil": "Brasil",
    "Colombia": "Kolombia",
    "Ethiopia": "Etiopia",
    "Mexico": "Meksiko",
    "Cote d'Ivoire": "Pantai Gading",
    "Cameroon": "Kamerun",
    "Central African Republic": "Rep. Afrika Tengah",
    "Costa Rica": "Kosta Rika",
    "Democratic Republic of Congo": "RD Kongo",
    "Ecuador": "Ekuador",
    "Madagascar": "Madagaskar",
    "Philippines": "Filipina",
}

negara, dunia = {}, {}
with SUMBER.open(encoding="utf-8-sig", newline="") as f:
    for baris in csv.DictReader(f):
        nilai = baris["Green coffee - Production (tonnes)"]
        if not nilai:
            continue
        nama, kode, tahun = baris["Entity"], baris["Code"], int(baris["Year"])
        if nama == "World":
            dunia[tahun] = round(float(nilai))
            continue
        # Data Etiopia sebelum 1993 dicatat sebagai "Ethiopia (former)".
        if nama == "Ethiopia (former)":
            if tahun >= 1993:
                continue
            nama = "Ethiopia"
        # Kode ISO3 = negara. Selain itu adalah gabungan (Asia, kelompok pendapatan, dst).
        elif len(kode) != 3:
            continue
        negara.setdefault(NAMA_ID.get(nama, nama), {})[tahun] = round(float(nilai))

tahun_list = sorted(dunia)
hasil = {
    "tahun": tahun_list,
    "dunia": [dunia[t] for t in tahun_list],
    # null = tidak ada data pada tahun tersebut
    "negara": {n: [d.get(t) for t in tahun_list] for n, d in sorted(negara.items())},
}
HASIL.write_text(
    "// Dibuat otomatis oleh scripts/siapkan_data.py. Satuan: ton.\n"
    "const DATA_KOPI = " + json.dumps(hasil, ensure_ascii=False, separators=(",", ":")) + ";\n",
    encoding="utf-8",
)

print(f"{len(negara)} negara, {tahun_list[0]}-{tahun_list[-1]} -> {HASIL.name}")
for t in tahun_list:
    selisih = sum(d.get(t, 0) for d in negara.values()) / dunia[t] - 1
    if abs(selisih) > 0.002:
        print(f"  {t}: jumlah negara berbeda {selisih:+.1%} dari total dunia")
