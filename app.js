import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Isi dua nilai ini setelah membuat project Supabase. Jangan pernah menaruh service_role key di sini.
const SUPABASE_URL = "https://dzhxacradcsydxrtpymp.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_2WCP2DD1u3BTFkAfA4zgSA_Py7y3gbH";
const configured =
  !SUPABASE_URL.startsWith("GANTI_") && !SUPABASE_ANON_KEY.startsWith("GANTI_");
const db = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = (s, root = document) => root.querySelector(s);
const money = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));
const dateNow = () => new Date().toLocaleDateString("en-CA");
const fmtDate = (d) =>
  d
    ? new Date(`${d}T00:00:00`).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";
let currentUser = null,
  products = [],
  customers = [],
  currentPage = "dashboard",
  transactions = [];
const pageNames = {
  dashboard: ["RINGKASAN TOKO", "Dashboard"],
  warung: ["PEMBUKUAN", "Warung"],
  delivery: ["PEMBUKUAN", "Delivery"],
  requests: ["CATATAN PESANAN", "Permintaan"],
  products: ["PENGELOLAAN", "Produk & Stok"],
  customers: ["PENGELOLAAN", "Pelanggan"],
  purchases: ["PENGELOLAAN", "Pembelian Stok"],
  debts: ["PENGELOLAAN", "Utang"],
  expenses: ["PENGELOLAAN", "Pengeluaran"],
  reports: ["LAPORAN", "Rekap & Laporan"],
  backup: ["DATA TOKO", "Backup Data"],
};

function notify(msg, type = "success") {
  const el = $("#notice");
  el.textContent = msg;
  el.className = `notice ${type}`;
  el.classList.remove("hidden");
  setTimeout(() => el.classList.add("hidden"), 4500);
}
function esc(v = "") {
  return String(v).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
}
function showModal(title, html) {
  $("#modal-title").textContent = title;
  $("#modal-body").innerHTML = html;
  $("#modal").showModal();
}
function closeModal() {
  $("#modal").close();
}
async function query(table, opts = {}) {
  let q = db.from(table).select(opts.select || "*");
  if (opts.order)
    q = q.order(opts.order, { ascending: opts.ascending ?? false });
  if (opts.eq) for (const [k, v] of Object.entries(opts.eq)) q = q.eq(k, v);
  if (opts.gte) q = q.gte(opts.gte[0], opts.gte[1]);
  if (opts.lte) q = q.lte(opts.lte[0], opts.lte[1]);
  const { data, error } = await q;
  if (error) throw error;
  return data || [];
}
async function insert(table, values) {
  const { data, error } = await db.from(table).insert(values).select().single();
  if (error) throw error;
  return data;
}
async function update(table, id, values) {
  const { error } = await db.from(table).update(values).eq("id", id);
  if (error) throw error;
}
async function remove(table, id) {
  const { error } = await db.from(table).delete().eq("id", id);
  if (error) throw error;
}
function setPage(page) {
  currentPage = page;
  document
    .querySelectorAll(".page")
    .forEach((x) => x.classList.remove("active"));
  $(`#page-${page}`).classList.add("active");
  document
    .querySelectorAll(".nav-item")
    .forEach((x) => x.classList.toggle("active", x.dataset.page === page));
  $("#page-eyebrow").textContent = pageNames[page][0];
  $("#page-title").textContent = pageNames[page][1];
  $("#sidebar").classList.remove("open");
  renderPage(page).catch((e) => notify(e.message, "error"));
}
async function loadBase() {
  [products, customers] = await Promise.all([
    query("products", { order: "name", ascending: true }),
    query("customers", { order: "name", ascending: true }),
  ]);
}
function productOptions(selected = "") {
  return (
    `<option value="">Pilih produk</option>` +
    products
      .map(
        (p) =>
          `<option value="${p.id}" ${p.id === selected ? "selected" : ""}>${esc(p.name)}</option>`,
      )
      .join("")
  );
}
function customerOptions(selected = "") {
  return (
    `<option value="">Pelanggan umum</option>` +
    customers
      .map(
        (c) =>
          `<option value="${c.id}" ${c.id === selected ? "selected" : ""}>${esc(c.name)}</option>`,
      )
      .join("")
  );
}
function emptyRow(n, msg = "Belum ada data.") {
  return `<tr><td colspan="${n}" class="empty">${msg}</td></tr>`;
}
function table(headers, rows) {
  return `<div class="table-wrap"><table><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows || emptyRow(headers.length)}</tbody></table></div>`;
}
function section(title, desc, action = "") {
  return `<div class="section-head"><div><h2>${title}</h2><p>${desc}</p></div>${action}</div>`;
}
function stat(label, value, foot, icon = "◈", color = "") {
  return `<div class="stat-card"><span class="stat-icon">${icon}</span><div class="stat-label">${label}</div><div class="stat-value ${color}">${value}</div><div class="stat-foot">${foot}</div></div>`;
}
function dateInput(id, value = dateNow()) {
  return `<label>Tanggal<input id="${id}" type="date" value="${value}" required></label>`;
}
function modalActions(text = "Simpan") {
  return `<div class="form-actions"><button type="button" class="btn" data-close>Batal</button><button class="btn primary" type="submit">${text}</button></div>`;
}
function bindClose() {
  document
    .querySelectorAll("[data-close]")
    .forEach((b) => (b.onclick = closeModal));
}
async function renderPage(page) {
  await loadBase();
  if (page === "dashboard") return renderDashboard();
  if (page === "warung" || page === "delivery") return renderTransactions(page);
  if (page === "products") return renderProducts();
  if (page === "customers") return renderCustomers();
  if (page === "requests") return renderRequests();
  if (page === "purchases") return renderPurchases();
  if (page === "debts") return renderDebts();
  if (page === "expenses") return renderExpenses();
  if (page === "reports") return renderReports();
  if (page === "backup") return renderBackup();
}

async function renderDashboard() {
  const today = dateNow();
  const [tx, ex, debts, req] = await Promise.all([
    query("transactions", {
      eq: { transaction_date: today },
      order: "created_at",
    }),
    query("expenses", { eq: { expense_date: today } }),
    query("transactions", { order: "created_at" }),
    query("requests", { eq: { delivered: false }, order: "created_at" }),
  ]);
  const sales = tx.reduce((a, x) => a + Number(x.total_amount), 0),
    cost = tx.reduce((a, x) => a + Number(x.total_cost), 0),
    expense = ex.reduce((a, x) => a + Number(x.amount), 0),
    debt = debts.reduce((a, x) => a + Number(x.debt_amount), 0);
  const warung = tx
      .filter((x) => x.channel === "warung")
      .reduce((a, x) => a + Number(x.total_amount), 0),
    delivery = tx
      .filter((x) => x.channel === "delivery")
      .reduce((a, x) => a + Number(x.total_amount), 0);
  const stockFull = products.reduce((a, p) => a + Number(p.stock_full), 0),
    stockEmpty = products.reduce((a, p) => a + Number(p.stock_empty), 0);
  $("#page-dashboard").innerHTML =
    `${section("Ringkasan hari ini", fmtDate(today))}<div class="grid stats-grid">${stat("Penjualan hari ini", money(sales), "Warung + delivery", "↗")}${stat("Keuntungan bersih", money(sales - cost - expense), "Penjualan − modal − pengeluaran", "◈", "")}${stat("Total utang aktif", money(debt), "Sisa tagihan pelanggan", "◷", "danger-text")}${stat("Transaksi hari ini", tx.length, "Jumlah transaksi tersimpan", "▤")}</div><div class="grid two-col"><div class="panel"><div class="panel-head"><div><h2>Ringkasan pembukuan</h2><p>Pemisahan penjualan hari ini</p></div></div><div class="bar-row"><span>Warung</span><div class="bar-track"><div class="bar-fill" style="width:${sales ? (warung / sales) * 100 : 0}%"></div></div><strong>${money(warung)}</strong></div><div class="bar-row"><span>Delivery</span><div class="bar-track"><div class="bar-fill" style="width:${sales ? (delivery / sales) * 100 : 0}%"></div></div><strong>${money(delivery)}</strong></div><div class="muted-box">Pengeluaran hari ini: <strong>${money(expense)}</strong><br>Permintaan belum dikirim: <strong>${req.length}</strong></div></div><div class="panel"><div class="panel-head"><div><h2>Ringkasan stok</h2><p>Jumlah seluruh produk</p></div><button class="btn small" data-goto="products">Lihat stok</button></div><div class="grid" style="grid-template-columns:1fr 1fr"><div class="muted-box"><span class="muted">Stok isi</span><div class="stat-value">${stockFull}</div></div><div class="muted-box"><span class="muted">Stok kosong</span><div class="stat-value">${stockEmpty}</div></div></div></div></div><div class="panel"><div class="panel-head"><div><h2>Transaksi terbaru</h2><p>Catatan transaksi terbaru hari ini</p></div></div>${table(
      ["Tanggal", "Pembukuan", "Pelanggan", "Pembayaran", "Total"],
      tx
        .slice(0, 8)
        .map(
          (t) =>
            `<tr><td>${fmtDate(t.transaction_date)}</td><td>${t.channel === "warung" ? "Warung" : "Delivery"}</td><td>${esc(t.customer_name || "Umum")}</td><td>${paymentPill(t.payment_method)}</td><td><strong>${money(t.total_amount)}</strong></td></tr>`,
        )
        .join(""),
    )}</div>`;
  bindGoto();
}
function paymentPill(m) {
  return m === "utang"
    ? '<span class="pill red">Utang</span>'
    : m === "transfer"
      ? '<span class="pill">Transfer</span>'
      : '<span class="pill green">Tunai</span>';
}
function bindGoto() {
  document
    .querySelectorAll("[data-goto]")
    .forEach((b) => (b.onclick = () => setPage(b.dataset.goto)));
}

async function renderTransactions(channel) {
  const today = dateNow();
  const tx = await query("transactions", { eq: { channel }, order: "transaction_date" });
  // Tanggal terbaru di atas; untuk tanggal yang sama, transaksi yang baru dibuat tampil pertama.
  transactions = tx.sort((a, b) =>
    String(b.transaction_date || "").localeCompare(String(a.transaction_date || "")) ||
    String(b.created_at || "").localeCompare(String(a.created_at || ""))
  );
  const total = transactions.reduce((a, x) => a + Number(x.total_amount), 0);
  $("#page-" + channel).innerHTML =
    `${section(`Pembukuan ${channel === "warung" ? "Warung" : "Delivery"}`, "Setiap tanggal ditampilkan sebagai halaman pembukuan tersendiri. Pilih tanggal untuk membuka arsip.", `<button class="btn primary" id="add-transaction">＋ Catat penjualan</button>`)}
    <div class="grid stats-grid">${stat("Total penjualan", money(total), "Akumulasi seluruh tanggal", "↗")}${stat("Jumlah transaksi", transactions.length, "Catatan tersimpan", "▤")}${stat("Total modal", money(transactions.reduce((a, x) => a + Number(x.total_cost), 0)), "Modal saat transaksi", "◈")}${stat("Total utang", money(transactions.reduce((a, x) => a + Number(x.debt_amount), 0)), "Sisa belum dibayar", "◷", "danger-text")}</div>
    <div class="ledger-page panel">
      <div class="ledger-page-head"><div><span class="eyebrow">HALAMAN PEMBUKUAN HARIAN</span><h2 id="ledger-date-title">Pembukuan ${fmtDate(today)}</h2><p id="ledger-date-subtitle">Transaksi pada tanggal yang dipilih</p></div><div class="ledger-date-controls"><button class="btn" id="tx-prev-date" title="Tanggal sebelumnya">←</button><label class="date-select-label">Pilih tanggal<input id="tx-date-filter" type="date" value="${today}"></label><button class="btn" id="tx-next-date" title="Tanggal berikutnya">→</button></div></div>
      <div class="toolbar ledger-toolbar"><input id="tx-search" placeholder="Cari nama pelanggan..."/><button class="btn" id="tx-show-all">Lihat semua riwayat</button><span class="pill" id="tx-count">${transactions.filter(x => x.transaction_date === today).length} transaksi</span></div>
      <div id="tx-table">${transactionTable(transactions.filter(x => x.transaction_date === today))}</div>
    </div>`;
  $("#add-transaction").onclick = () => transactionForm(channel);
  $("#tx-date-filter").onchange = filterTx;
  $("#tx-search").oninput = filterTx;
  $("#tx-show-all").onclick = () => {
    $("#tx-date-filter").value = "";
    filterTx();
  };
  $("#tx-prev-date").onclick = () => shiftLedgerDate(-1);
  $("#tx-next-date").onclick = () => shiftLedgerDate(1);
  bindDeleteTx();
  bindEditTx();
}
function shiftLedgerDate(delta) {
  const input = $("#tx-date-filter");
  const base = input.value ? new Date(`${input.value}T12:00:00`) : new Date(`${dateNow()}T12:00:00`);
  base.setDate(base.getDate() + delta);
  input.value = `${base.getFullYear()}-${String(base.getMonth() + 1).padStart(2, "0")}-${String(base.getDate()).padStart(2, "0")}`;
  filterTx();
}
function transactionTable(rows) {
  return table(
    [
      "Tanggal",
      "Pelanggan",
      "Rincian",
      "Pembayaran",
      "Total",
      "Sisa utang",
      "Aksi",
    ],
    rows
      .map(
        (t) =>
          `<tr><td>${fmtDate(t.transaction_date)}</td><td>${esc(t.customer_name || "Umum")}</td><td>${esc(t.item_summary || "-")}</td><td>${paymentPill(t.payment_method)}</td><td><strong>${money(t.total_amount)}</strong></td><td class="${Number(t.debt_amount) > 0 ? "danger-text" : ""}">${money(t.debt_amount)}</td><td><button class="btn small" data-edit-tx="${t.id}">Edit</button> <button class="btn small danger" data-delete-tx="${t.id}">Hapus</button></td></tr>`,
      )
      .join(""),
  );
}
function filterTx() {
  let rows = transactions;
  const d = $("#tx-date-filter").value,
    s = $("#tx-search").value.toLowerCase();
  if (d) rows = rows.filter((x) => x.transaction_date === d);
  if (s)
    rows = rows.filter((x) =>
      (x.customer_name || "").toLowerCase().includes(s),
    );
  const title = $("#ledger-date-title");
  if (title) title.textContent = d ? `Pembukuan ${fmtDate(d)}` : "Seluruh riwayat pembukuan";
  const subtitle = $("#ledger-date-subtitle");
  if (subtitle) subtitle.textContent = d ? "Halaman khusus untuk tanggal yang dipilih" : "Menampilkan seluruh tanggal, transaksi terbaru berada di atas";
  const count = $("#tx-count");
  if (count) count.textContent = `${rows.length} transaksi`;
  $("#tx-table").innerHTML = transactionTable(rows);
  bindDeleteTx();
  bindEditTx();
}
function bindDeleteTx() {
  document.querySelectorAll("[data-delete-tx]").forEach(
    (b) =>
      (b.onclick = async () => {
        if (
          !confirm(
            "Hapus transaksi ini? Stok akan dikembalikan dan laporan diperbarui.",
          )
        )
          return;
        try {
          const { error } = await db.rpc("delete_transaction", {
            p_transaction_id: b.dataset.deleteTx,
          });
          if (error) throw error;
          notify("Transaksi dihapus dan stok dikembalikan.");
          renderPage(currentPage);
        } catch (e) {
          notify(e.message, "error");
        }
      }),
  );
}
function bindEditTx() {
  document.querySelectorAll("[data-edit-tx]").forEach(
    (b) =>
      (b.onclick = async () => {
        try {
          const tx = transactions.find((x) => x.id === b.dataset.editTx);
          const { data, error } = await db
            .from("transaction_items")
            .select("*")
            .eq("transaction_id", tx.id);
          if (error) throw error;
          const { data: payments, error: payErr } = await db
            .from("debt_payments")
            .select("id")
            .eq("transaction_id", tx.id);
          if (payErr) throw payErr;
          if (payments?.length)
            throw Error(
              "Transaksi yang sudah memiliki pembayaran utang tidak dapat diedit. Hapus transaksi lalu catat ulang jika memang perlu koreksi.",
            );
          transactionForm(tx.channel, tx, data || []);
        } catch (e) {
          notify(e.message, "error");
        }
      }),
  );
}
function transactionForm(channel, existing = null, existingItems = []) {
  showModal(
    existing ? "Edit transaksi" : "Catat penjualan",
    `<form id="transaction-form"><div class="form-grid">${dateInput("t-date", existing?.transaction_date || dateNow())}<label>Pelanggan
  <input
    id="t-customer"
    list="customer-list"
    value="${esc(existing?.customer_name || "")}"
    placeholder="Ketik nama pelanggan atau pilih..."
    autocomplete="off"
  />
  <datalist id="customer-list">
    ${customers.map((c) => `<option value="${esc(c.name)}"></option>`).join("")}
  </datalist>
</label><label>Metode pembayaran<select id="t-payment"><option value="tunai" ${existing?.payment_method === "tunai" ? "selected" : ""}>Tunai</option><option value="transfer" ${existing?.payment_method === "transfer" ? "selected" : ""}>Transfer</option><option value="utang" ${existing?.payment_method === "utang" ? "selected" : ""}>Utang</option></select></label><label>Jumlah dibayar (Rp)<input id="t-paid" type="number" min="0" value="${existing?.paid_amount ?? 0}" /></label><label class="span-2">Catatan (opsional)<input id="t-note" value="${esc(existing?.note || "")}" placeholder="Catatan transaksi"/></label></div><div class="panel-head" style="margin-top:12px"><div><h2>Daftar barang</h2><p>Pilih produk, jenis transaksi, jumlah, dan harga jual</p></div><button type="button" class="btn small" id="add-line">＋ Tambah barang</button></div><div id="transaction-lines"></div><div class="muted-box" id="tx-calc">Total: Rp0 · Modal: Rp0 · Sisa: Rp0</div>${modalActions(existing ? "Simpan perubahan" : "Simpan transaksi")}</form>`,
  );
  const lines = $("#transaction-lines");
  const addLine = (item = null) => {
    const div = document.createElement("div");
    div.className = "product-line";
    div.innerHTML = `<label>Produk<select class="line-product" required>${productOptions(item?.product_id || "")}</select></label><label>Jenis<select class="line-type"><option value="isi" ${item?.sale_type === "isi" ? "selected" : ""}>Isi saja</option><option value="tukar" ${item?.sale_type === "tukar" ? "selected" : ""}>Tukar isi</option><option value="kosong" ${item?.sale_type === "kosong" ? "selected" : ""}>Kosong saja</option></select></label><label>Jumlah<input class="line-qty" type="number" min="1" value="${item?.quantity ?? 1}" required></label><label>Harga jual<input class="line-price" type="number" min="0" value="${item?.unit_price ?? 0}" required></label><label>Modal/unit<input class="line-cost" type="number" min="0" value="${item?.unit_cost ?? 0}" required></label><button type="button" class="btn danger small remove-line">×</button>`;
    lines.append(div);
    div.querySelector(".line-product").onchange = () => {
      const p = products.find(
        (x) => x.id === div.querySelector(".line-product").value,
      );
      div.querySelector(".line-price").value = p?.sale_price || 0;
      div.querySelector(".line-cost").value = p?.cost_price || 0;
      calc();
    };
    div.querySelectorAll("input,.line-type").forEach((x) => (x.oninput = calc));
    div.querySelector(".remove-line").onclick = () => {
      div.remove();
      calc();
    };
  };
  const calc = () => {
    let total = 0,
      cost = 0;
    lines.querySelectorAll(".product-line").forEach((l) => {
      const q = Number(l.querySelector(".line-qty").value || 0);
      total += q * Number(l.querySelector(".line-price").value || 0);
      cost += q * Number(l.querySelector(".line-cost").value || 0);
    });
    const paid = Number($("#t-paid").value || 0);
    $("#tx-calc").innerHTML =
      `Total: <strong>${money(total)}</strong> · Modal: ${money(cost)} · Sisa: <strong class="danger-text">${money(Math.max(0, total - paid))}</strong>`;
  };
  if (existingItems.length) existingItems.forEach(addLine);
  else addLine();
  $("#add-line").onclick = () => addLine();
  $("#t-paid").oninput = calc;
  const applyCustomerPrice = async () => {
    const name = $("#t-customer").value.trim().toLowerCase();

    const customer = customers.find(
      (c) => c.name.trim().toLowerCase() === name,
    );

    if (!customer) {
      calc();
      return;
    }

    const { data, error } = await db
      .from("customer_prices")
      .select("*")
      .eq("customer_id", customer.id);

    if (error) {
      notify(error.message, "error");
      return;
    }

    lines.querySelectorAll(".product-line").forEach((l) => {
      const match = data.find(
        (x) => x.product_id === l.querySelector(".line-product").value,
      );

      if (match) {
        l.querySelector(".line-price").value = match.price;
      }
    });

    calc();
  };

  $("#t-customer").onchange = applyCustomerPrice;
  calc();
  $("#transaction-form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const items = [...lines.querySelectorAll(".product-line")].map((l) => ({
        product_id: l.querySelector(".line-product").value,
        quantity: Number(l.querySelector(".line-qty").value),
        sale_type: l.querySelector(".line-type").value,
        unit_price: Number(l.querySelector(".line-price").value),
        unit_cost: Number(l.querySelector(".line-cost").value),
      }));
      if (!items.length || items.some((x) => !x.product_id))
        throw Error("Pilih minimal satu produk.");
      const total = items.reduce((a, x) => a + x.quantity * x.unit_price, 0),
        paid =
          $("#t-payment").value === "utang"
            ? Number($("#t-paid").value || 0)
            : total;
      if (paid > total)
        throw Error("Jumlah dibayar tidak boleh melebihi total.");
      if (
        $("#t-payment").value !== "utang" &&
        Number($("#t-paid").value) > 0 &&
        Number($("#t-paid").value) !== total
      )
        throw Error(
          "Pembayaran tunai/transfer harus lunas. Pilih Utang untuk pembayaran sebagian.",
        );
      const customerName = $("#t-customer").value.trim();

      const customer = customers.find(
        (c) => c.name.trim().toLowerCase() === customerName.toLowerCase(),
      );

      const payload = {
        channel,
        transaction_date: $("#t-date").value,
        customer_id: customer?.id || null,
        customer_name: customerName || "Umum",
        payment_method: $("#t-payment").value,
        paid_amount: paid,
        note: $("#t-note").value,
      };
      const result = existing
        ? await db.rpc("update_transaction", {
            p_transaction_id: existing.id,
            p_transaction: payload,
            p_items: items,
          })
        : await db.rpc("create_transaction", {
            p_transaction: payload,
            p_items: items,
          });
      if (result.error) throw result.error;
      closeModal();
      notify(
        existing
          ? "Perubahan transaksi tersimpan."
          : "Transaksi berhasil disimpan.",
      );
      renderPage(channel);
    } catch (e) {
      notify(e.message, "error");
    }
  };
  bindClose();
}

async function renderProducts() {
  const rows = products
    .map(
      (p) =>
        `<tr><td><strong>${esc(p.name)}</strong><div class="tiny muted">${esc(p.category || "")}</div></td><td>${esc(p.unit || "unit")}</td><td>${p.stock_full}</td><td>${p.stock_empty}</td><td>${money(p.cost_price)}</td><td>${money(p.sale_price)}</td><td><button class="btn small" data-edit-product="${p.id}">Edit</button></td></tr>`,
    )
    .join("");
  $("#page-products").innerHTML =
    `${section("Produk & Stok", "Atur harga modal, harga jual, dan stok isi/kosong", `<button class="btn primary" id="add-product">＋ Tambah produk</button>`)}<div class="panel">${table(["Nama produk", "Satuan", "Stok isi", "Stok kosong", "Harga modal", "Harga jual", "Aksi"], rows)}</div>`;
  $("#add-product").onclick = () => productForm();
  document
    .querySelectorAll("[data-edit-product]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          productForm(products.find((p) => p.id === b.dataset.editProduct))),
    );
}
function productForm(p) {
  showModal(
    p ? "Edit produk" : "Tambah produk",
    `<form id="product-form"><div class="form-grid"><label class="span-2">Nama produk<input id="p-name" required value="${esc(p?.name || "")}" placeholder="Contoh: Gas LPG 3 kg"/></label><label>Kategori<input id="p-category" value="${esc(p?.category || "")}" placeholder="Gas / Galon / Air dus"/></label><label>Satuan<input id="p-unit" value="${esc(p?.unit || "unit")}" placeholder="tabung / galon / dus"/></label><label>Stok isi<input id="p-full" type="number" min="0" value="${p?.stock_full ?? 0}" required/></label><label>Stok kosong<input id="p-empty" type="number" min="0" value="${p?.stock_empty ?? 0}" required/></label><label>Harga modal/unit (Rp)<input id="p-cost" type="number" min="0" value="${p?.cost_price ?? 0}" required/></label><label>Harga jual default (Rp)<input id="p-sale" type="number" min="0" value="${p?.sale_price ?? 0}" required/></label></div>${modalActions()}</form>`,
  );
  $("#product-form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const v = {
        name: $("#p-name").value,
        category: $("#p-category").value,
        unit: $("#p-unit").value,
        stock_full: Number($("#p-full").value),
        stock_empty: Number($("#p-empty").value),
        cost_price: Number($("#p-cost").value),
        sale_price: Number($("#p-sale").value),
      };
      if (p) await update("products", p.id, v);
      else await insert("products", v);
      closeModal();
      notify("Data produk tersimpan.");
      renderPage("products");
    } catch (e) {
      notify(e.message, "error");
    }
  };
  bindClose();
}

async function renderCustomers() {
  const rows = customers
    .map(
      (c) =>
        `<tr><td><strong>${esc(c.name)}</strong></td><td>${money(c.total_debt)}</td><td><button class="btn small" data-customer-edit="${c.id}">Edit</button> <button class="btn small" data-customer-prices="${c.id}">Harga khusus</button></td></tr>`,
    )
    .join("");
  $("#page-customers").innerHTML =
    `${section("Pelanggan", "Nama pelanggan, harga khusus produk, dan total utang", `<button class="btn primary" id="add-customer">＋ Tambah pelanggan</button>`)}<div class="panel">${table(["Nama pelanggan", "Total utang", "Aksi"], rows)}</div>`;
  $("#add-customer").onclick = () => customerForm();
  document
    .querySelectorAll("[data-customer-edit]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          customerForm(customers.find((c) => c.id === b.dataset.customerEdit))),
    );
  document
    .querySelectorAll("[data-customer-prices]")
    .forEach(
      (b) => (b.onclick = () => customerPrices(b.dataset.customerPrices)),
    );
}
function customerForm(c) {
  showModal(
    c ? "Edit pelanggan" : "Tambah pelanggan",
    `<form id="customer-form"><label>Nama pelanggan<input id="c-name" required value="${esc(c?.name || "")}"/></label>${modalActions()}</form>`,
  );
  $("#customer-form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const v = { name: $("#c-name").value };
      if (c) await update("customers", c.id, v);
      else await insert("customers", v);
      closeModal();
      notify("Pelanggan tersimpan.");
      renderPage("customers");
    } catch (e) {
      notify(e.message, "error");
    }
  };
  bindClose();
}
async function customerPrices(id) {
  const c = customers.find((x) => x.id === id);
  const { data, error } = await db
    .from("customer_prices")
    .select("*")
    .eq("customer_id", id);
  if (error) return notify(error.message, "error");
  showModal(
    `Harga khusus — ${c.name}`,
    `<form id="prices-form"><div id="price-lines">${products
      .map((p) => {
        const v = data.find((x) => x.product_id === p.id);
        return `<label>${esc(p.name)}<input type="number" min="0" data-product="${p.id}" value="${v?.price ?? ""}" placeholder="Kosong = harga default"/></label>`;
      })
      .join("")}</div>${modalActions("Simpan harga")}</form>`,
  );
  $("#prices-form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      for (const input of document.querySelectorAll("[data-product]")) {
        const product_id = input.dataset.product,
          price = input.value;
        if (price === "")
          await db
            .from("customer_prices")
            .delete()
            .eq("customer_id", id)
            .eq("product_id", product_id);
        else {
          const { data: old } = await db
            .from("customer_prices")
            .select("id")
            .eq("customer_id", id)
            .eq("product_id", product_id)
            .maybeSingle();
          if (old)
            await update("customer_prices", old.id, { price: Number(price) });
          else
            await insert("customer_prices", {
              customer_id: id,
              product_id,
              price: Number(price),
            });
        }
      }
      closeModal();
      notify("Harga khusus diperbarui.");
    } catch (e) {
      notify(e.message, "error");
    }
  };
  bindClose();
}

async function renderRequests() {
  const rows = await query("requests", { order: "created_at" });
  $("#page-requests").innerHTML =
    `${section("Permintaan pelanggan", "Catat pesanan yang belum dikirim. Centang setelah barang terkirim.", `<button class="btn primary" id="add-request">＋ Tambah permintaan</button>`)}<div class="panel"><div class="panel-head"><h2>Daftar permintaan</h2><span class="pill">${rows.filter((x) => !x.delivered).length} belum dikirim</span></div>${rows.length ? rows.map((r) => `<div class="request-row"><div><strong>${esc(r.customer_name)}</strong><div class="muted tiny">${r.channel === "warung" ? "Warung" : "Delivery"} · ${esc(r.items_text)} · ${fmtDate(r.request_date)}</div></div><label class="checkline"><input type="checkbox" data-request="${r.id}" ${r.delivered ? "checked" : ""}/> ${r.delivered ? '<span class="pill green">Terkirim</span>' : '<span class="pill red">Belum dikirim</span>'}</label></div>`).join("") : '<div class="empty">Belum ada permintaan.</div>'}</div>`;
  $("#add-request").onclick = () => requestForm();
  document.querySelectorAll("[data-request]").forEach(
    (x) =>
      (x.onchange = async () => {
        try {
          await update("requests", x.dataset.request, { delivered: x.checked });
          notify("Status permintaan diperbarui.");
          renderRequests();
        } catch (e) {
          notify(e.message, "error");
        }
      }),
  );
}
function requestForm() {
  showModal(
    "Tambah permintaan",
    `<form id="request-form"><label>Jenis pembukuan<select id="r-channel"><option value="warung">Warung</option><option value="delivery" selected>Delivery</option></select></label><label>Nama pelanggan<input id="r-name" required/></label><label>Daftar barang yang diminta<textarea id="r-items" rows="3" required placeholder="Contoh: Gas 3 kg 2 tabung, Aqua galon 1"></textarea></label>${dateInput("r-date")}${modalActions()}</form>`,
  );
  $("#request-form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await insert("requests", {
        customer_name: $("#r-name").value,
        items_text: $("#r-items").value,
        channel: $("#r-channel").value,
        request_date: $("#r-date").value,
        delivered: false,
      });
      closeModal();
      notify("Permintaan disimpan.");
      renderRequests();
    } catch (e) {
      notify(e.message, "error");
    }
  };
  bindClose();
}

async function renderPurchases() {
  const rows = await query("purchases", { order: "purchase_date" });
  $("#page-purchases").innerHTML =
    `${section("Pembelian stok", "Catat jumlah barang masuk dari pemasok. Harga modal produk diatur manual pada Produk & Stok.", `<button class="btn primary" id="add-purchase">＋ Catat pembelian</button>`)}<div class="panel">${table(["Tanggal", "Produk", "Jumlah masuk", "Catatan"], rows.map((x) => `<tr><td>${fmtDate(x.purchase_date)}</td><td>${esc(x.product_name)}</td><td>${x.quantity}</td><td>${esc(x.note || "-")}</td></tr>`).join(""))}</div>`;
  $("#add-purchase").onclick = () => purchaseForm();
}
function purchaseForm() {
  showModal(
    "Pembelian stok",
    `<form id="purchase-form"><div class="form-grid">${dateInput("b-date")}<label>Produk<select id="b-product" required>${productOptions()}</select></label><label>Jumlah barang masuk<input id="b-qty" type="number" min="1" value="1" required/></label><label class="span-2">Catatan<input id="b-note" placeholder="Nama agen / catatan (opsional)"/></label></div><p class="help">Pembelian menambah stok isi. Harga modal produk tidak berubah otomatis; ubah secara manual di menu Produk & Stok bila diperlukan.</p>${modalActions()}</form>`,
  );
  $("#purchase-form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await db.rpc("record_purchase", {
        p_product_id: $("#b-product").value,
        p_quantity: Number($("#b-qty").value),
        p_purchase_date: $("#b-date").value,
        p_note: $("#b-note").value,
      });
      if (error) throw error;
      closeModal();
      notify("Stok berhasil ditambahkan.");
      renderPage("purchases");
    } catch (e) {
      notify(e.message, "error");
    }
  };
  bindClose();
}

async function renderDebts() {
  const rows = await query("transactions", { order: "transaction_date" });
  const debts = rows.filter((x) => Number(x.debt_amount) > 0);
  $("#page-debts").innerHTML =
    `${section("Utang pelanggan", "Daftar transaksi yang masih memiliki sisa pembayaran")}<div class="panel">${table(["Tanggal", "Pelanggan", "Total transaksi", "Sudah dibayar", "Sisa utang", "Aksi"], debts.map((x) => `<tr><td>${fmtDate(x.transaction_date)}</td><td><strong>${esc(x.customer_name)}</strong></td><td>${money(x.total_amount)}</td><td>${money(x.paid_amount)}</td><td class="danger-text"><strong>${money(x.debt_amount)}</strong></td><td><button class="btn small primary" data-pay-debt="${x.id}">Bayar</button></td></tr>`).join(""))}</div>`;
  document
    .querySelectorAll("[data-pay-debt]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          debtPayment(rows.find((x) => x.id === b.dataset.payDebt))),
    );
}
function debtPayment(t) {
  showModal(
    "Pembayaran utang",
    `<div class="muted-box">Pelanggan: <strong>${esc(t.customer_name)}</strong><br>Sisa utang: <strong class="danger-text">${money(t.debt_amount)}</strong></div><form id="debt-form"><div class="form-grid"><label>Tanggal pembayaran<input id="dp-date" type="date" value="${dateNow()}" required/></label><label>Jumlah dibayar (Rp)<input id="dp-amount" type="number" min="1" max="${t.debt_amount}" required/></label><label>Metode<select id="dp-method"><option value="tunai">Tunai</option><option value="transfer">Transfer</option></select></label></div>${modalActions("Simpan pembayaran")}</form>`,
  );
  $("#debt-form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const { error } = await db.rpc("record_debt_payment", {
        p_transaction_id: t.id,
        p_amount: Number($("#dp-amount").value),
        p_payment_date: $("#dp-date").value,
        p_method: $("#dp-method").value,
      });
      if (error) throw error;
      closeModal();
      notify("Pembayaran utang tersimpan.");
      renderDebts();
    } catch (e) {
      notify(e.message, "error");
    }
  };
  bindClose();
}

async function renderExpenses() {
  const rows = await query("expenses", { order: "expense_date" });
  $("#page-expenses").innerHTML =
    `${section("Pengeluaran toko", "Catat bensin, perawatan kendaraan, dan biaya lainnya", `<button class="btn primary" id="add-expense">＋ Tambah pengeluaran</button>`)}<div class="panel">${table(["Tanggal", "Kategori", "Keterangan", "Jumlah"], rows.map((x) => `<tr><td>${fmtDate(x.expense_date)}</td><td>${esc(x.category)}</td><td>${esc(x.note || "-")}</td><td><strong>${money(x.amount)}</strong></td></tr>`).join(""))}</div>`;
  $("#add-expense").onclick = () => expenseForm();
}
function expenseForm() {
  showModal(
    "Tambah pengeluaran",
    `<form id="expense-form"><div class="form-grid"><label>${dateInput("e-date")}</label><label>Kategori<select id="e-category"><option>Bensin</option><option>Biaya perawatan</option><option>Lainnya</option></select></label><label>Jumlah (Rp)<input id="e-amount" type="number" min="1" required/></label><label>Keterangan<input id="e-note" placeholder="Opsional"/></label></div>${modalActions()}</form>`,
  );
  $("#expense-form").onsubmit = async (e) => {
    e.preventDefault();
    try {
      await insert("expenses", {
        expense_date: $("#e-date").value,
        category: $("#e-category").value,
        amount: Number($("#e-amount").value),
        note: $("#e-note").value,
      });
      closeModal();
      notify("Pengeluaran tersimpan.");
      renderExpenses();
    } catch (e) {
      notify(e.message, "error");
    }
  };
  bindClose();
}

async function renderReports() {
  const start = new Date();
  start.setDate(1);
  const rows = await query("transactions", { order: "transaction_date" }),
    ex = await query("expenses", { order: "expense_date" });
  $("#page-reports").innerHTML =
    `${section("Rekap & laporan", "Pilih periode untuk melihat omzet, modal, dan keuntungan bersih")}<div class="panel"><div class="toolbar"><label style="margin:0">Dari tanggal<input id="rep-from" type="date" value="${start.toLocaleDateString("en-CA")}"></label><label style="margin:0">Sampai tanggal<input id="rep-to" type="date" value="${dateNow()}"></label><button class="btn primary" id="run-report">Tampilkan laporan</button><button class="btn" id="preset-today">Hari ini</button><button class="btn" id="preset-yesterday">Kemarin</button><button class="btn" id="preset-week">Minggu ini</button><button class="btn" id="preset-month">Bulan ini</button></div><div id="report-result"></div></div>`;
  const run = () => {
    const a = $("#rep-from").value,
      b = $("#rep-to").value;
    const t = rows.filter(
        (x) => x.transaction_date >= a && x.transaction_date <= b,
      ),
      e = ex.filter((x) => x.expense_date >= a && x.expense_date <= b);
    const warung = t
        .filter((x) => x.channel === "warung")
        .reduce((s, x) => s + Number(x.total_amount), 0),
      delivery = t
        .filter((x) => x.channel === "delivery")
        .reduce((s, x) => s + Number(x.total_amount), 0),
      sales = warung + delivery,
      cost = t.reduce((s, x) => s + Number(x.total_cost), 0),
      expense = e.reduce((s, x) => s + Number(x.amount), 0),
      profit = sales - cost - expense,
      debt = t.reduce((s, x) => s + Number(x.debt_amount), 0);
    $("#report-result").innerHTML =
      `<div class="grid stats-grid">${stat("Penjualan warung", money(warung), "", "▤")}${stat("Penjualan delivery", money(delivery), "", "⇢")}${stat("Total penjualan", money(sales), "Omzet periode", "↗")}${stat("Keuntungan bersih", money(profit), "Omzet − modal − pengeluaran", "◈")}</div><div class="grid two-col"><div class="muted-box">Total modal barang terjual: <strong>${money(cost)}</strong><br>Total pengeluaran: <strong>${money(expense)}</strong><br>Total utang tersisa dari transaksi periode: <strong class="danger-text">${money(debt)}</strong><br>Jumlah transaksi: <strong>${t.length}</strong></div><div class="muted-box">Periode: <strong>${fmtDate(a)} — ${fmtDate(b)}</strong><br><span class="help">Keuntungan dihitung dari harga modal yang tersimpan pada saat transaksi dibuat.</span></div></div><div class="panel-head" style="margin-top:15px"><h2>Rincian transaksi</h2><button class="btn small" id="export-report">Ekspor CSV (Excel)</button></div>${table(["Tanggal", "Pembukuan", "Pelanggan", "Omzet", "Modal", "Keuntungan"], t.map((x) => `<tr><td>${fmtDate(x.transaction_date)}</td><td>${x.channel}</td><td>${esc(x.customer_name)}</td><td>${money(x.total_amount)}</td><td>${money(x.total_cost)}</td><td>${money(Number(x.total_amount) - Number(x.total_cost))}</td></tr>`).join(""))}`;
    $("#export-report").onclick = () =>
      downloadCSV("rekap-penjualan.csv", [
        ["Tanggal", "Pembukuan", "Pelanggan", "Omzet", "Modal", "Keuntungan"],
        ...t.map((x) => [
          x.transaction_date,
          x.channel,
          x.customer_name,
          x.total_amount,
          x.total_cost,
          Number(x.total_amount) - Number(x.total_cost),
        ]),
      ]);
  };
  $("#run-report").onclick = run;
  $("#preset-today").onclick = () => {
    $("#rep-from").value = dateNow();
    $("#rep-to").value = dateNow();
    run();
  };
  $("#preset-yesterday").onclick = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    const s = d.toLocaleDateString("en-CA");
    $("#rep-from").value = s;
    $("#rep-to").value = s;
    run();
  };
  $("#preset-week").onclick = () => {
    const d = new Date();
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    $("#rep-from").value = d.toLocaleDateString("en-CA");
    $("#rep-to").value = dateNow();
    run();
  };
  $("#preset-month").onclick = () => {
    $("#rep-from").value = new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1,
    ).toLocaleDateString("en-CA");
    $("#rep-to").value = dateNow();
    run();
  };
  run();
}

async function renderBackup() {
  $("#page-backup").innerHTML =
    `${section("Backup data", "Simpan salinan data toko dan unduh laporan untuk arsip")}<div class="grid two-col"><div class="panel"><div class="panel-head"><div><h2>Backup seluruh data</h2><p>Unduh data produk, pelanggan, transaksi, stok, utang, dan pengeluaran.</p></div></div><button class="btn primary" id="download-backup">⇩ Unduh backup JSON</button><p class="help">Simpan file backup di tempat aman. File ini berisi data operasional toko.</p></div><div class="panel"><div class="panel-head"><div><h2>Ekspor data transaksi</h2><p>Unduh tabel transaksi dalam format CSV yang dapat dibuka di Excel.</p></div></div><button class="btn" id="download-transactions">Ekspor transaksi CSV</button></div></div><div class="muted-box">Database Supabase menyimpan data secara online dan menyinkronkan perangkat. Backup manual tetap disarankan secara berkala.</div>`;
  $("#download-backup").onclick = async () => {
    try {
      const names = [
        "products",
        "customers",
        "customer_prices",
        "transactions",
        "transaction_items",
        "purchases",
        "requests",
        "expenses",
        "debt_payments",
      ];
      const result = {
        backup_created_at: new Date().toISOString(),
        tables: {},
      };
      for (const n of names) result.tables[n] = await query(n);
      downloadBlob(
        "backup-admin-toko.json",
        JSON.stringify(result, null, 2),
        "application/json",
      );
      notify("Backup berhasil diunduh.");
    } catch (e) {
      notify(e.message, "error");
    }
  };
  $("#download-transactions").onclick = async () => {
    try {
      const t = await query("transactions", { order: "transaction_date" });
      downloadCSV("transaksi-toko.csv", [
        [
          "Tanggal",
          "Pembukuan",
          "Pelanggan",
          "Metode",
          "Total",
          "Modal",
          "Dibayar",
          "Sisa utang",
        ],
        ...t.map((x) => [
          x.transaction_date,
          x.channel,
          x.customer_name,
          x.payment_method,
          x.total_amount,
          x.total_cost,
          x.paid_amount,
          x.debt_amount,
        ]),
      ]);
    } catch (e) {
      notify(e.message, "error");
    }
  };
}
function downloadBlob(name, content, type) {
  const a = document.createElement("a"),
    url = URL.createObjectURL(new Blob([content], { type }));
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
function downloadCSV(name, rows) {
  const csv = rows
    .map((r) =>
      r.map((v) => '"' + String(v ?? "").replace(/"/g, '""') + '"').join(";"),
    )
    .join("\r\n");
  downloadBlob(name, "\ufeff" + csv, "text/csv;charset=utf-8;");
}

async function startApp(session) {
  currentUser = session.user;
  $("#login-screen").classList.add("hidden");
  $("#app").classList.remove("hidden");
  $("#admin-email").textContent = currentUser.email || "Admin";
  $("#today-label").textContent = new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  setPage("dashboard");
}
$("#login-form").onsubmit = async (e) => {
  e.preventDefault();
  const errorBox = $("#login-error");
  const submitButton = $("#login-form button[type=submit]");
  errorBox.textContent = "";

  if (!configured || !db) {
    errorBox.textContent =
      "Supabase belum dikonfigurasi. Periksa SUPABASE_URL dan SUPABASE_ANON_KEY di app.js.";
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Memeriksa akun...";
  try {
    const { data, error } = await db.auth.signInWithPassword({
      email: $("#login-email").value.trim(),
      password: $("#login-password").value,
    });
    if (error) throw error;
    if (!data?.session) {
      errorBox.textContent = "Login belum menghasilkan sesi. Silakan coba kembali.";
    }
  } catch (error) {
    console.error("Login Supabase gagal:", error);
    errorBox.textContent = error?.message || "Login gagal. Periksa koneksi internet dan konfigurasi Supabase.";
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "Masuk";
  }
};
$("#logout-btn").onclick = async () => {
  await db.auth.signOut();
  $("#app").classList.add("hidden");
  $("#login-screen").classList.remove("hidden");
};
$("#navigation").onclick = (e) => {
  const b = e.target.closest("[data-page]");
  if (b) setPage(b.dataset.page);
};
$("#menu-toggle").onclick = () => $("#sidebar").classList.toggle("open");
$("#modal-close").onclick = closeModal;
if (!configured) {
  $("#login-error").textContent =
    "Setup diperlukan: buat project Supabase, jalankan supabase-schema.sql, lalu isi URL dan anon key di app.js.";
} else {
  db.auth.onAuthStateChange((_event, session) => {
    if (session?.user) startApp(session);
    else {
      $("#app").classList.add("hidden");
      $("#login-screen").classList.remove("hidden");
    }
  });
  db.auth.getSession().then(({ data }) => {
    if (data.session) startApp(data.session);
  });
}
