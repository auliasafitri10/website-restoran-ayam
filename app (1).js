/* ===== DATA (array of object) ===== */
const MENU = [
  {id:1,nama:"Ayam Goreng Crispy",kat:"ayam",harga:18000,emoji:"🍗",desk:"Tepung renyah, daging juicy."},
  {id:2,nama:"Ayam Bakar Madu",kat:"ayam",harga:22000,emoji:"🔥",desk:"Dibakar dengan olesan madu manis."},
  {id:3,nama:"Ayam Geprek",kat:"ayam",harga:20000,emoji:"🌶️",desk:"Crispy digeprek sambal bawang pedas."},
  {id:4,nama:"Ayam Penyet",kat:"ayam",harga:21000,emoji:"🍛",desk:"Ayam goreng penyet, sambal terasi."},
  {id:5,nama:"Ayam Rica-Rica",kat:"ayam",harga:23000,emoji:"🥘",desk:"Bumbu rica-rica khas Manado."},
  {id:6,nama:"Paket Hemat 1",kat:"paket",harga:25000,emoji:"🍱",desk:"Ayam goreng + nasi + es teh."},
  {id:7,nama:"Paket Geprek Komplit",kat:"paket",harga:30000,emoji:"🥡",desk:"Ayam geprek + nasi + kentang + es jeruk."},
  {id:8,nama:"Paket Keluarga",kat:"paket",harga:85000,emoji:"👨‍👩‍👧‍👦",desk:"4 ayam, 4 nasi, 4 es teh.",tag:"Terlaris"},
  {id:9,nama:"Es Teh Manis",kat:"minum",harga:5000,emoji:"🧊",desk:"Teh dingin segar."},
  {id:10,nama:"Es Jeruk",kat:"minum",harga:7000,emoji:"🍊",desk:"Jeruk peras asli."},
  {id:11,nama:"Lemon Tea",kat:"minum",harga:9000,emoji:"🍋",desk:"Perpaduan teh dan lemon."},
  {id:12,nama:"Nasi Putih",kat:"lain",harga:5000,emoji:"🍚",desk:"Nasi hangat pulen."},
  {id:13,nama:"Kentang Goreng",kat:"lain",harga:12000,emoji:"🍟",desk:"Garing dengan bumbu tabur."},
  {id:14,nama:"Sambal Extra",kat:"lain",harga:3000,emoji:"🫙",desk:"Sambal bawang tambahan."}
];
const PROMO = {AYAM10:0.10, GEPREK5:0.05};   // object kode promo
const STATUS = ["Diproses","Siap","Selesai"];

/* ===== HELPER ===== */
const rp = n => "Rp " + n.toLocaleString("id-ID");
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const getCart = () => load("cart", {});

function updateBadge() {
  let total = 0;
  const c = getCart();
  for (const id in c) total += c[id];
  $("#badge").text(total);
}
function toast(msg) { $("#toast").stop(true, true).text(msg).fadeIn(150).delay(1400).fadeOut(300); } // jQuery

function addToCart(id) {
  const c = getCart();
  c[id] = (c[id] || 0) + 1;
  save("cart", c);
  updateBadge();
  toast(MENU.find(m => m.id === id).nama + " ditambahkan");
}

/* ===== HALAMAN MENU (fitur 1: daftar menu, 2: filter & cari [jQuery], 3: tambah pesanan) ===== */
function initMenu() {
  const grid = document.getElementById("grid");
  let html = "";
  for (const m of MENU) {
    html += `<article class="card" data-kat="${m.kat}" data-nama="${m.nama.toLowerCase()}">
      <span class="emo" aria-hidden="true">${m.emoji}</span>
      ${m.tag ? `<span class="tag">${m.tag}</span>` : ""}
      <h3>${m.nama}</h3><p>${m.desk}</p>
      <span class="harga">${rp(m.harga)}</span>
      <button class="btn" data-add="${m.id}">Tambah ke pesanan</button></article>`;
  }
  grid.innerHTML = html;
  grid.addEventListener("click", e => {
    const b = e.target.closest("[data-add]");
    if (b) addToCart(Number(b.dataset.add));
  });

  let kat = "semua", q = "";
  function filter() {            // jQuery
    $(".card").each(function () {
      const cocok = (kat === "semua" || $(this).data("kat") === kat) && String($(this).data("nama")).includes(q);
      $(this).toggle(cocok);
    });
    $("#kosong").toggle($(".card:visible").length === 0);
  }
  $("#kategori button").on("click", function () {
    $("#kategori button").removeClass("aktif");
    $(this).addClass("aktif");
    kat = $(this).data("kat");
    filter();
  });
  $("#cari").on("input", function () { q = this.value.trim().toLowerCase(); filter(); });
}

/* ===== HALAMAN PESANAN (fitur 4: kelola pesanan, 5: hitung total, promo, validasi form) ===== */
function initPesanan() {
  const daftar = document.getElementById("daftar");
  let promo = "";

  function hitung() {
    const c = getCart(), items = [];
    let sub = 0;
    for (const id in c) {
      const m = MENU.find(x => x.id == id);
      if (m) { items.push({...m, qty:c[id]}); sub += m.harga * c[id]; }
    }
    const diskon = Math.round(sub * (PROMO[promo] || 0));
    const pajak = Math.round((sub - diskon) * 0.1);
    return {items, sub, diskon, pajak, total: sub - diskon + pajak};
  }
  function render() {
    const h = hitung();
    if (h.items.length === 0) {
      daftar.innerHTML = '<li class="kosong">Belum ada pesanan. <a href="index.html">Pilih menu dulu</a>.</li>';
    } else {
      daftar.innerHTML = h.items.map(i => `<li class="row">
        <span>${i.emoji} <b>${i.nama}</b><br><small>${rp(i.harga)}</small></span>
        <span class="qty"><button data-aksi="kurang" data-id="${i.id}" aria-label="Kurangi">−</button><b>${i.qty}</b><button data-aksi="tambah" data-id="${i.id}" aria-label="Tambah">+</button></span>
        <span>${rp(i.harga * i.qty)}</span>
        <button class="x" data-aksi="hapus" data-id="${i.id}" aria-label="Hapus ${i.nama}">✕</button></li>`).join("");
    }
    document.getElementById("sub").textContent = rp(h.sub);
    document.getElementById("diskon").textContent = "- " + rp(h.diskon);
    document.getElementById("pajak").textContent = rp(h.pajak);
    document.getElementById("total").textContent = rp(h.total);
    updateBadge();
  }
  daftar.addEventListener("click", e => {
    const b = e.target.closest("[data-aksi]");
    if (!b) return;
    const c = getCart(), id = b.dataset.id;
    if (b.dataset.aksi === "tambah") c[id]++;
    else if (b.dataset.aksi === "kurang") { c[id]--; if (c[id] <= 0) delete c[id]; }
    else delete c[id];
    save("cart", c);
    render();
  });

  document.getElementById("btnPromo").addEventListener("click", () => {
    const kode = document.getElementById("kodePromo").value.trim().toUpperCase();
    const info = document.getElementById("infoPromo");
    if (PROMO[kode]) { promo = kode; info.textContent = `Promo ${kode} dipakai: diskon ${PROMO[kode] * 100}%`; }
    else { promo = ""; info.textContent = "Kode promo tidak valid. Coba AYAM10 atau GEPREK5."; }
    render();
  });

  const tipe = document.getElementById("tipe");
  tipe.addEventListener("change", () => {      // selection: label berubah sesuai tipe
    const lbl = document.getElementById("lblLokasi"), inp = document.getElementById("lokasi");
    if (tipe.value === "Dine-in") { lbl.textContent = "Nomor meja"; inp.placeholder = "Contoh: 5"; }
    else if (tipe.value === "Delivery") { lbl.textContent = "Alamat pengantaran"; inp.placeholder = "Jl. ..."; }
    else { lbl.textContent = "Catatan lokasi (opsional)"; inp.placeholder = ""; }
  });

  const err = (id, msg) => { document.getElementById("e-" + id).textContent = msg; return !msg; };
  function validasi() {
    const v = id => document.getElementById(id).value.trim();
    let ok = true;
    ok = err("nama", v("nama").length < 3 ? "Nama minimal 3 karakter." : "") && ok;
    ok = err("hp", /^08\d{8,11}$/.test(v("hp")) ? "" : "Nomor HP harus diawali 08 dan 10–13 digit.") && ok;
    ok = err("tipe", v("tipe") ? "" : "Pilih tipe pesanan.") && ok;
    let msgLokasi = "";
    if (v("tipe") === "Dine-in" && !/^\d{1,3}$/.test(v("lokasi"))) msgLokasi = "Isi nomor meja (angka).";
    if (v("tipe") === "Delivery" && v("lokasi").length < 10) msgLokasi = "Alamat minimal 10 karakter.";
    ok = err("lokasi", msgLokasi) && ok;
    ok = err("bayar", v("bayar") ? "" : "Pilih metode pembayaran.") && ok;
    return ok;
  }

  document.getElementById("formPesan").addEventListener("submit", e => {
    e.preventDefault();
    const h = hitung();
    if (h.items.length === 0) { toast("Keranjang masih kosong"); return; }
    if (!validasi()) return;
    const v = id => document.getElementById(id).value.trim();
    const trx = {
      id: "TRX" + Date.now().toString().slice(-8),
      waktu: new Date().toLocaleString("id-ID"),
      nama: v("nama"), hp: v("hp"), tipe: v("tipe"), lokasi: v("lokasi"),
      catatan: v("catatan"), bayar: v("bayar"),
      items: h.items.map(i => ({nama:i.nama, qty:i.qty, harga:i.harga})),
      subtotal: h.sub, diskon: h.diskon, pajak: h.pajak, total: h.total, status: "Diproses"
    };
    const semua = load("trx", []);
    semua.unshift(trx);
    save("trx", semua);
    localStorage.removeItem("cart");
    location.href = "transaksi.html";
  });
  render();
}

/* ===== HALAMAN TRANSAKSI (fitur 6: catat transaksi, ubah status, statistik) ===== */
function initTransaksi() {
  const tbody = document.getElementById("isi");
  const filter = document.getElementById("filterStatus");

  function render() {
    const semua = load("trx", []);
    const tampil = semua.filter(t => filter.value === "semua" || t.status === filter.value);
    let omzet = 0;
    for (const t of semua) omzet += t.total;
    document.getElementById("jml").textContent = semua.length;
    document.getElementById("omzet").textContent = rp(omzet);
    document.getElementById("proses").textContent = semua.filter(t => t.status !== "Selesai").length;

    tbody.innerHTML = tampil.length ? tampil.map(t => `<tr>
      <td><b>${t.id}</b><br><small>${t.waktu}</small></td>
      <td>${esc(t.nama)}<br><small>${esc(t.hp)}</small></td>
      <td>${t.tipe}<br><small>${esc(t.lokasi)}</small></td>
      <td>${t.items.map(i => `${i.qty}× ${i.nama}`).join("<br>")}</td>
      <td><b>${rp(t.total)}</b><br><small>${t.bayar}</small></td>
      <td><button class="s s-${t.status}" data-ubah="${t.id}" title="Klik untuk ubah status">${t.status}</button></td>
      <td><button class="x" data-hapus="${t.id}" aria-label="Hapus ${t.id}">Hapus</button></td></tr>`).join("")
      : '<tr><td colspan="7">Belum ada transaksi. <a href="index.html">Buat pesanan</a>.</td></tr>';
    updateBadge();
  }
  tbody.addEventListener("click", e => {
    const semua = load("trx", []);
    const u = e.target.closest("[data-ubah]"), h = e.target.closest("[data-hapus]");
    if (u) {
      const t = semua.find(x => x.id === u.dataset.ubah);
      t.status = STATUS[(STATUS.indexOf(t.status) + 1) % STATUS.length];
    } else if (h) {
      if (!confirm("Hapus transaksi ini?")) return;
      semua.splice(semua.findIndex(x => x.id === h.dataset.hapus), 1);
    } else return;
    save("trx", semua);
    render();
  });
  filter.addEventListener("change", render);
  document.getElementById("hapusSemua").addEventListener("click", () => {
    if (confirm("Hapus SEMUA riwayat transaksi?")) { localStorage.removeItem("trx"); render(); }
  });
  render();
}

/* ===== ROUTER ===== */
const page = document.body.dataset.page;
updateBadge();
if (page === "menu") initMenu();
if (page === "pesanan") initPesanan();
if (page === "transaksi") initTransaksi();
