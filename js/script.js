const NOMOR_WA = "6282199525461";

const kolomMenu = document.getElementById("daftar-menu").children;
const inputCari = document.getElementById("cari");
const pilihKategori = document.getElementById("kategori");
const menuKosong = document.getElementById("menu-kosong");

const isiKeranjang = document.getElementById("isi-keranjang");
const totalHarga = document.getElementById("total-harga");
const jumlahKeranjang = document.getElementById("jumlah-keranjang");
const btnPesan = document.getElementById("btn-pesan");
const btnKosongkan = document.getElementById("btn-kosongkan");

const btnTema = document.getElementById("btn-tema");

let keranjang = [];

function formatRupiah(angka) {
  return "Rp " + angka.toLocaleString("id-ID");
}

function ambilAngka(teks) {
  return parseInt(teks.replace(/\D/g, ""), 10);
}

function hitungTotal() {
  let total = 0;
  keranjang.forEach(function (item) {
    total += item.harga * item.jumlah;
  });
  return total;
}

function terapkanFilter() {
  const kataCari = inputCari.value.toLowerCase().trim();
  const kategoriDipilih = pilihKategori.value;
  let jumlahTampil = 0;

  for (const kolom of kolomMenu) {
    const nama = kolom.querySelector(".card-title").textContent.toLowerCase();
    const elemenKategori = kolom.querySelector("small");
    const kategori = elemenKategori ? elemenKategori.textContent.toLowerCase().trim() : "";

    const cocokNama = nama.includes(kataCari);
    const cocokKategori = kategoriDipilih === "semua" || kategori === kategoriDipilih;
    const tampil = cocokNama && cocokKategori;

    kolom.classList.toggle("d-none", !tampil);
    if (tampil) {
      jumlahTampil++;
    }
  }

  menuKosong.classList.toggle("d-none", jumlahTampil > 0);
}

inputCari.addEventListener("input", terapkanFilter);
pilihKategori.addEventListener("change", terapkanFilter);

for (const kolom of kolomMenu) {
  const nama = kolom.querySelector(".card-title").textContent.trim();
  const harga = ambilAngka(kolom.querySelector(".harga").textContent);

  const tombol = document.createElement("button");
  tombol.type = "button";
  tombol.className = "btn btn-warning ms-1 mt-1";
  tombol.textContent = "+ Keranjang";
  tombol.addEventListener("click", function () {
    tambahKeKeranjang(nama, harga);
  });

  kolom.querySelector(".card-body").appendChild(tombol);
}

function tambahKeKeranjang(nama, harga) {
  const sudahAda = keranjang.find(function (item) {
    return item.nama === nama;
  });

  if (sudahAda) {
    sudahAda.jumlah++;
  } else {
    keranjang.push({ nama: nama, harga: harga, jumlah: 1 });
  }
  tampilkanKeranjang();
}

function tampilkanKeranjang() {
  isiKeranjang.innerHTML = "";

  if (keranjang.length === 0) {
    isiKeranjang.innerHTML = '<li class="list-group-item text-muted">Keranjang masih kosong.</li>';
  }

  let jumlahBarang = 0;
  keranjang.forEach(function (item, index) {
    jumlahBarang += item.jumlah;

    const li = document.createElement("li");
    li.className = "list-group-item d-flex justify-content-between align-items-center";
    li.innerHTML =
      "<div>" +
      '<div class="fw-semibold">' + item.nama + "</div>" +
      '<small class="text-muted">' + formatRupiah(item.harga) + " x " + item.jumlah +
      " = " + formatRupiah(item.harga * item.jumlah) + "</small>" +
      "</div>" +
      '<div class="btn-group btn-group-sm">' +
      '<button type="button" class="btn btn-outline-secondary" data-aksi="kurang" data-index="' + index + '">-</button>' +
      '<button type="button" class="btn btn-outline-secondary" data-aksi="tambah" data-index="' + index + '">+</button>' +
      '<button type="button" class="btn btn-outline-danger" data-aksi="hapus" data-index="' + index + '">x</button>' +
      "</div>";
    isiKeranjang.appendChild(li);
  });

  totalHarga.textContent = formatRupiah(hitungTotal());
  jumlahKeranjang.textContent = jumlahBarang;
}

isiKeranjang.addEventListener("click", function (e) {
  const tombol = e.target.closest("button");
  if (!tombol) {
    return;
  }
  const index = Number(tombol.dataset.index);
  const aksi = tombol.dataset.aksi;

  if (aksi === "tambah") {
    keranjang[index].jumlah++;
  } else if (aksi === "kurang") {
    keranjang[index].jumlah--;
    if (keranjang[index].jumlah <= 0) {
      keranjang.splice(index, 1);
    }
  } else if (aksi === "hapus") {
    keranjang.splice(index, 1);
  }
  tampilkanKeranjang();
});

btnKosongkan.addEventListener("click", function () {
  keranjang = [];
  tampilkanKeranjang();
});

btnPesan.addEventListener("click", function () {
  if (keranjang.length === 0) {
    alert("Keranjang masih kosong. Pilih menu dulu ya!");
    return;
  }

  let teks = "Halo, saya mau pesan:\n";
  keranjang.forEach(function (item) {
    teks += "- " + item.nama + " x" + item.jumlah + " = " + formatRupiah(item.harga * item.jumlah) + "\n";
  });
  teks += "\nTotal: " + formatRupiah(hitungTotal());
  teks += "\n\nAlamat antar (Manokwari): ";

  window.open("https://wa.me/" + NOMOR_WA + "?text=" + encodeURIComponent(teks), "_blank");
});

function setTema(tema) {
  document.documentElement.setAttribute("data-bs-theme", tema);
  btnTema.textContent = tema === "dark" ? "☀️ Terang" : "🌙 Gelap";
  try {
    localStorage.setItem("tema", tema);
  } catch (e) {}
}

btnTema.addEventListener("click", function () {
  const sekarang = document.documentElement.getAttribute("data-bs-theme");
  setTema(sekarang === "dark" ? "light" : "dark");
});

let temaTersimpan = "light";
try {
  temaTersimpan = localStorage.getItem("tema") || "light";
} catch (e) {}
setTema(temaTersimpan);

tampilkanKeranjang();