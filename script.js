
const contoh = [
    ["Paket A", 25000, 8, 30, 4],
    ["Paket B", 35000, 15, 30, 4],
    ["Paket C", 50000, 25, 30, 5],
    ["Paket D", 30000, 12, 14, 4],
    ["Paket E", 45000, 20, 30, 3]
];

let hasil = [];

const el = id => document.getElementById(id);

// MENAMBAHKAN BARIS PAKET
function addRow(d) {
    const tr = document.createElement("tr");

    tr.innerHTML = `
        <td><input class="nm" value="${d[0]}"></td>
        <td><input class="pr" type="number" min="1" value="${d[1]}"></td>
        <td><input class="qt" type="number" min="0.01" step="0.01" value="${d[2]}"></td>
        <td><input class="dy" type="number" min="1" value="${d[3]}"></td>
        <td><input class="sg" type="number" min="1" max="5" value="${d[4]}"></td>
        <td><button class="btn-danger del">Hapus</button></td>
    `;

    tr.querySelector(".del").onclick = () => {
        tr.remove();
        hideResults();
    };

    el("rows").appendChild(tr);
}

// MEMBACA DATA PAKET
function getData() {
    return [...el("rows").rows].map((r, i) => [
        r.querySelector(".nm").value.trim() || "Alternatif " + (i + 1),
        ...["pr", "qt", "dy", "sg"].map(c =>
            Number(r.querySelector("." + c).value)
        )
    ]);
}

// MEMBACA BOBOT
function getWeights() {
    return [1, 2, 3, 4].map(i =>
        Number(el("w" + i).value)
    );
}

// MENGHITUNG TOTAL BOBOT
function updateTotal() {
    const t = getWeights().reduce((a, b) => a + b, 0);

    el("total").textContent = t + "%";

    el("total").style.color =
        t === 100 ? "#52745c" : "#a34c3e";
}

// MENYEMBUNYIKAN HASIL LAMA
function hideResults() {
    el("results").style.display = "none";
    hasil = [];
}

// FORMAT ANGKA
function formatNumber(n) {
    return n.toFixed(3);
}

// MENGUBAH BOBOT
[1, 2, 3, 4].forEach(i => {
    el("w" + i).oninput = () => {
        updateTotal();
        hideResults();
    };
});

// JIKA DATA DIUBAH
el("rows").oninput = hideResults;

// TAMBAH PAKET
el("add").onclick = () => {
    addRow(["Paket Baru", 30000, 10, 30, 3]);
    hideResults();
};

// RESET DATA
el("reset").onclick = () => {
    el("rows").innerHTML = "";

    contoh.forEach(addRow);

    [35, 30, 20, 15].forEach((v, i) => {
        el("w" + (i + 1)).value = v;
    });

    updateTotal();
    hideResults();
};

// PERHITUNGAN METODE SAW
el("calc").onclick = () => {
    const d = getData();
    const w = getWeights();

    if (d.length < 2) {
        alert("Masukkan minimal 2 paket internet.");
        return;
    }

    if (
        w.some(x => !Number.isFinite(x) || x < 0) ||
        w.reduce((a, b) => a + b, 0) !== 100
    ) {
        alert("Total bobot harus tepat 100%.");
        return;
    }

    for (let i = 0; i < d.length; i++) {
        const p = d[i];

        if (
            ![p[1], p[2], p[3], p[4]].every(Number.isFinite) ||
            p[1] <= 0 ||
            p[2] <= 0 ||
            p[3] <= 0 ||
            !Number.isInteger(p[4]) ||
            p[4] < 1 ||
            p[4] > 5
        ) {
            alert(
                "Periksa data " + p[0] +
                ". Harga, kuota, masa aktif harus lebih dari 0 " +
                "dan jaringan harus bilangan bulat 1–5."
            );
            return;
        }
    }

    // MENCARI NILAI MINIMUM DAN MAKSIMUM
    const minHarga = Math.min(...d.map(x => x[1]));
    const maxKuota = Math.max(...d.map(x => x[2]));
    const maxMasaAktif = Math.max(...d.map(x => x[3]));
    const maxJaringan = Math.max(...d.map(x => x[4]));

    // NORMALISASI DAN PERHITUNGAN NILAI AKHIR
    hasil = d.map(p => {
        const normalisasi = [
            minHarga / p[1],
            p[2] / maxKuota,
            p[3] / maxMasaAktif,
            p[4] / maxJaringan
        ];

        const nilai = normalisasi.reduce(
            (total, n, i) => total + n * w[i] / 100,
            0
        );

        return {
            p,
            normalisasi,
            nilai
        };
    });

    // MENGURUTKAN NILAI TERBESAR
    hasil.sort((a, b) => b.nilai - a.nilai);

    // MENAMPILKAN REKOMENDASI
    el("winner").textContent = hasil[0].p[0];
    el("score").textContent = formatNumber(hasil[0].nilai);
    el("count").textContent = d.length;

    // MENAMPILKAN PERANGKINGAN
    el("ranking").innerHTML = hasil.map((r, i) => `
        <tr>
            <td class="rank">${i + 1}</td>
            <td>${escapeHTML(r.p[0])}</td>
            <td>${formatNumber(r.nilai)}</td>
            <td>
                <div class="bar">
                    <span style="width:${Math.max(0, Math.min(100, r.nilai * 100))}%"></span>
                </div>
            </td>
        </tr>
    `).join("");

    // MENAMPILKAN MATRIKS NORMALISASI
    el("normal").innerHTML = hasil.map(r => `
        <tr>
            <td>${escapeHTML(r.p[0])}</td>
            ${r.normalisasi.map(n =>
                `<td>${formatNumber(n)}</td>`
            ).join("")}
        </tr>
    `).join("");

    // KETERANGAN HASIL
    el("explain").textContent =
        hasil[0].p[0] +
        " memperoleh nilai tertinggi sebesar " +
        formatNumber(hasil[0].nilai) +
        ". Paket tersebut menjadi rekomendasi berdasarkan " +
        "bobot dan data yang dimasukkan.";

    el("results").style.display = "block";

    el("results").scrollIntoView({
        behavior: "smooth"
    });
};

// MENCEGAH TEKS NAMA PAKET DIBACA SEBAGAI HTML
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// DOWNLOAD HASIL CSV
el("csv").onclick = () => {
    if (!hasil.length) return;

    const rows = [[
        "Peringkat",
        "Nama Paket",
        "Harga",
        "Kuota GB",
        "Masa Aktif",
        "Jaringan",
        "Normalisasi C1",
        "Normalisasi C2",
        "Normalisasi C3",
        "Normalisasi C4",
        "Nilai Akhir"
    ]];

    hasil.forEach((r, i) => {
        rows.push([
            i + 1,
            ...r.p,
            ...r.normalisasi.map(formatNumber),
            formatNumber(r.nilai)
        ]);
    });

    const csv = rows.map(row =>
        row.map(value =>
            '"' + String(value).replace(/"/g, '""') + '"'
        ).join(",")
    ).join("\r\n");

    const url = URL.createObjectURL(
        new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8"
        })
    );

    const a = document.createElement("a");
    a.href = url;
    a.download = "hasil-saw-paket-internet.csv";
    a.click();

    URL.revokeObjectURL(url);
};

// MENAMPILKAN DATA AWAL
contoh.forEach(addRow);
updateTotal();
