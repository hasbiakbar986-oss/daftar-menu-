
// ===================================
// 1. DATA MENU
// ===================================

const menu = [
    { id: 1, nama: "Choco Sundae", kategori: "Ice Cream", harga: 15000 },
    { id: 2, nama: "Strawberry Sundae", kategori: "Ice Cream", harga: 15000 },
    { id: 3, nama: "Mango Sundae", kategori: "Ice Cream", harga: 18000 },
    { id: 4, nama: "Oreo Sundae", kategori: "Ice Cream", harga: 18000 },
    { id: 5, nama: "Chocolate Milk Tea", kategori: "Minuman", harga: 12000 },
    { id: 6, nama: "Oolong Milk Tea", kategori: "Minuman", harga: 13000 },
    { id: 7, nama: "Matcha Milk Tea", kategori: "Minuman", harga: 15000 },
    { id: 8, nama: "Brown Sugar Milk Tea", kategori: "Minuman", harga: 16000 }
];

// ===================================
// 2. PENYIMPANAN DATA
// ===================================

let keranjang = [];

let riwayat = JSON.parse(
    localStorage.getItem("riwayatPesanan")
) || [];

let nomorAntrean = Number(
    localStorage.getItem("nomorAntrean")
) || 1;


// ===================================
// 3. FORMAT RUPIAH
// ===================================

function rupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka);
}


// ===================================
// 4. NAVIGASI HALAMAN
// ===================================

const tombolNavigasi = document.querySelectorAll(".nav-btn");

tombolNavigasi.forEach(tombol => {
    tombol.addEventListener("click", function () {
        pindahHalaman(this.dataset.page);
    });
});

function pindahHalaman(halaman) {

    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-btn").forEach(btn => {
        btn.classList.remove("active");
    });

    document.getElementById(halaman).classList.add("active");

    document.querySelector(
        `[data-page="${halaman}"]`
    ).classList.add("active");

    if (halaman === "dashboard") {
        tampilkanDashboard();
    }

    if (halaman === "menu") {
        tampilkanMenu();
    }

    if (halaman === "riwayat") {
        tampilkanRiwayat();
    }

    if (halaman === "transaksi") {
        tampilkanMenuTransaksi();
    }
}


// ===================================
// 5. MENAMPILKAN DAFTAR MENU
// ===================================

function tampilkanMenu() {

    const tempatMenu = document.getElementById("daftarMenu");

    tempatMenu.innerHTML = menu.map(item => `
        <div class="menu-card">
            <h3>${item.nama}</h3>
            <p>${item.kategori}</p>
            <strong>${rupiah(item.harga)}</strong>
        </div>
    `).join("");
}

function tampilkanMenuTransaksi(keyword = "") {

    const tempatMenu = document.getElementById("menuTransaksi");

    const hasil = menu.filter(item =>
        item.nama.toLowerCase().includes(keyword.toLowerCase())
    );

    if (hasil.length === 0) {
        tempatMenu.innerHTML = "<p>Menu tidak ditemukan.</p>";
        return;
    }

    tempatMenu.innerHTML = hasil.map(item => `
        <div class="menu-card">
            <h3>${item.nama}</h3>
            <p>${item.kategori}</p>
            <strong>${rupiah(item.harga)}</strong>

            <button onclick="tambahMenu(${item.id})">
                + Tambah
            </button>
        </div>
    `).join("");
}

// Pencarian menu
document.getElementById("cariMenu").addEventListener("input", function () {
    tampilkanMenuTransaksi(this.value);
});


// ===================================
// 6. MENAMBAHKAN MENU KE KERANJANG
// ===================================

function tambahMenu(id) {

    const item = menu.find(menu => menu.id === id);

    const sudahAda = keranjang.find(
        produk => produk.id === id
    );

    if (sudahAda) {
        sudahAda.jumlah++;
    } else {
        keranjang.push({
            id: item.id,
            nama: item.nama,
            harga: item.harga,
            jumlah: 1
        });
    }

    tampilkanKeranjang();
}


// ===================================
// 7. MENAMPILKAN KERANJANG
// ===================================

function tampilkanKeranjang() {

    const tempatKeranjang = document.getElementById("keranjang");

    if (keranjang.length === 0) {
        tempatKeranjang.innerHTML =
            '<p class="empty">Belum ada pesanan.</p>';
    } else {

        tempatKeranjang.innerHTML = keranjang.map(item => `
            <div class="cart-item">

                <div>
                    <strong>${item.nama}</strong>
                    <br>
                    <small>${rupiah(item.harga)}</small>
                </div>

                <div class="quantity">
                    <button onclick="ubahJumlah(${item.id}, -1)">-</button>

                    <span>${item.jumlah}</span>

                    <button onclick="ubahJumlah(${item.id}, 1)">+</button>
                </div>

                <strong>${rupiah(item.harga * item.jumlah)}</strong>

                <button onclick="hapusMenu(${item.id})"
                    class="delete-btn">X</button>

            </div>
        `).join("");
    }

    hitungTotal();
}


// ===================================
// 8. MENGUBAH JUMLAH MENU
// ===================================

function ubahJumlah(id, perubahan) {

    const item = keranjang.find(
        produk => produk.id === id
    );

    if (!item) return;

    item.jumlah += perubahan;

    if (item.jumlah <= 0) {
        keranjang = keranjang.filter(
            produk => produk.id !== id
        );
    }

    tampilkanKeranjang();
}


// ===================================
// 9. MENGHAPUS MENU
// ===================================

function hapusMenu(id) {

    keranjang = keranjang.filter(
        item => item.id !== id
    );

    tampilkanKeranjang();
}


// ===================================
// 10. MENGHITUNG TOTAL HARGA
// ===================================

function hitungTotal() {

    let total = keranjang.reduce(
        (jumlah, item) => jumlah + (item.harga * item.jumlah),
        0
    );

    document.getElementById("subtotal").textContent = rupiah(total);

    document.getElementById("totalHarga").textContent = rupiah(total);

    hitungKembalian();
}


// ===================================
// 11. MENGHITUNG KEMBALIAN
// ===================================

document.getElementById("uangBayar").addEventListener(
    "input",
    hitungKembalian
);

function hitungKembalian() {

    const total = keranjang.reduce(
        (jumlah, item) => jumlah + (item.harga * item.jumlah),
        0
    );

    const bayar = Number(
        document.getElementById("uangBayar").value
    ) || 0;

    const kembalian = Math.max(0, bayar - total);

    document.getElementById("kembalian").textContent =
        rupiah(kembalian);
}


// ===================================
// 12. METODE PEMBAYARAN
// ===================================

document.getElementById("metodePembayaran").addEventListener(
    "change",
    function () {

        const bagianTunai = document.getElementById("bagianTunai");

        if (this.value === "Tunai") {
            bagianTunai.style.display = "block";
        } else {
            bagianTunai.style.display = "none";
        }

        hitungKembalian();
    }
);


// ===================================
// 13. KOSONGKAN KERANJANG
// ===================================

function kosongkanKeranjang() {

    keranjang = [];

    document.getElementById("uangBayar").value = "";
    document.getElementById("namaPelanggan").value = "";

    tampilkanKeranjang();
}


// ===================================
// 14. PROSES PEMBAYARAN
// ===================================

document.getElementById("btnBayar").addEventListener(
    "click",
    prosesPembayaran
);

function prosesPembayaran() {

    if (keranjang.length === 0) {
        alert("Silakan pilih menu terlebih dahulu!");
        return;
    }

    const total = keranjang.reduce(
        (jumlah, item) => jumlah + (item.harga * item.jumlah),
        0
    );

    const metode = document.getElementById(
        "metodePembayaran"
    ).value;

    const bayar = metode === "Tunai"
        ? Number(document.getElementById("uangBayar").value)
        : total;

    if (metode === "Tunai" && (!Number.isFinite(bayar) || bayar < total)) {
        alert("Uang pembayaran belum mencukupi!");
        return;
    }

    const kembalian = bayar - total;

    const nama = document.getElementById(
        "namaPelanggan"
    ).value.trim() || "Pelanggan";

    const transaksi = {
        antrean: nomorAntrean,
        nama: nama,
        menu: keranjang.map(item => ({ ...item })),
        total: total,
        bayar: bayar,
        kembalian: kembalian,
        metode: metode,
        tanggal: new Date().toLocaleString("id-ID")
    };

    // Simpan transaksi
    riwayat.unshift(transaksi);

    localStorage.setItem(
        "riwayatPesanan",
        JSON.stringify(riwayat)
    );

    // Naikkan nomor antrean
    nomorAntrean++;

    localStorage.setItem(
        "nomorAntrean",
        nomorAntrean
    );

    // Tampilkan struk
    tampilkanStruk(transaksi);

    kosongkanKeranjang();
    tampilkanDashboard();
    tampilkanRiwayat();
}


// ===================================
// 15. MENAMPILKAN STRUK PEMBAYARAN
// ===================================

function tampilkanStruk(data) {

    const isi = document.getElementById("isiStruk");

    isi.innerHTML = `
        <hr>

        <h3>Nomor Antrean: #${String(data.antrean).padStart(3, "0")}</h3>

        <p>Nama: ${data.nama}</p>
        <p>Tanggal: ${data.tanggal}</p>

        <hr>

        ${data.menu.map(item => `
            <p>
                ${item.nama} x ${item.jumlah}
                <br>
                ${rupiah(item.harga * item.jumlah)}
            </p>
        `).join("")}

        <hr>

        <p>Total: <strong>${rupiah(data.total)}</strong></p>
        <p>Metode: ${data.metode}</p>
        <p>Bayar: ${rupiah(data.bayar)}</p>
        <p>Kembalian: ${rupiah(data.kembalian)}</p>

        <hr>

        <h3>Terima Kasih!</h3>
    `;

    document.getElementById("modalStruk").style.display = "flex";
}

function tutupStruk() {
    document.getElementById("modalStruk").style.display = "none";
}


// ===================================
// 16. RIWAYAT PEMESANAN
// ===================================

function tampilkanRiwayat() {

    const tabel = document.getElementById("tabelRiwayat");

    document.getElementById("jumlahRiwayat").textContent =
        riwayat.length + " Transaksi";

    if (riwayat.length === 0) {
        tabel.innerHTML = `
            <tr>
                <td colspan="7">Belum ada riwayat pemesanan.</td>
            </tr>
        `;
        return;
    }

    tabel.innerHTML = riwayat.map((item, index) => `

        <tr>
            <td>#${String(item.antrean).padStart(3, "0")}</td>

            <td>${item.nama}</td>

            <td>
                ${item.menu.map(m =>
                    `${m.nama} (${m.jumlah})`
                ).join(", ")}
            </td>

            <td>${rupiah(item.total)}</td>

            <td>${item.metode}</td>

            <td>${item.tanggal}</td>

            <td>
                <button class="detail-btn"
                    onclick="lihatDetail(${index})">
                    Detail
                </button>

                <button class="delete-btn"
                    onclick="hapusRiwayat(${index})">
                    Hapus
                </button>
            </td>
        </tr>

    `).join("");
}


// ===================================
// 17. DETAIL TRANSAKSI
// ===================================

function lihatDetail(index) {

    const data = riwayat[index];

    if (!data) return;

    tampilkanStruk(data);
}


// ===================================
// 18. HAPUS RIWAYAT
// ===================================

function hapusRiwayat(index) {

    if (confirm("Yakin ingin menghapus transaksi ini?")) {

        riwayat.splice(index, 1);

        localStorage.setItem(
            "riwayatPesanan",
            JSON.stringify(riwayat)
        );

        tampilkanRiwayat();
        tampilkanDashboard();
    }
}


// ===================================
// 19. DASHBOARD
// ===================================

function tampilkanDashboard() {

    const pendapatan = riwayat.reduce(
        (total, item) => total + item.total,
        0
    );

    document.getElementById("totalPesanan").textContent =
        riwayat.length;

    document.getElementById("totalPendapatan").textContent =
        rupiah(pendapatan);

    document.getElementById("pesananTerakhir").textContent =
        riwayat.length > 0
            ? "#" + String(riwayat[0].antrean).padStart(3, "0")
            : "-";
}


// ===================================
// 20. MENJALANKAN WEB
// ===================================

tampilkanMenu();
tampilkanMenuTransaksi();
tampilkanKeranjang();
tampilkanDashboard();
tampilkanRiwayat();
