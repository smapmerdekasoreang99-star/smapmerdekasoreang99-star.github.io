/* Tombol "Izinkan tutup" untuk guru, pengawas, dan operator (14 Des 2026, permintaan user).
   Halaman cukup menaruh <span data-seb="NISN" data-seb-nama="Nama"></span> di baris siswa. Tombol hanya muncul bila laptop siswa itu
   sedang memakai Safe Exam Browser (seb_terlihat, ditanya tiap 10 detik selama daftar tampil). Izin berlaku 5 menit.
   SebIzin.pasang({ app, rpc, pin(), toast(), kelas }) ; kelas = kelas CSS tombol kecil di halaman itu. */
window.SebIzin = (function () {
  "use strict";
  const JEDA = 10000; let O = null, ADA = new Map(), pada = 0, jalan = false, kunciPin = "", antre = false, tanda = "";
  const sisa = (n) => { const v = ADA.get(n); return v ? Math.max(0, Math.ceil((v - Date.now()) / 1000)) : 0; };
  const jam = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const semua = () => [...document.querySelectorAll("[data-seb]")].filter((s) => s.dataset.seb && s.dataset.seb !== "null");
  function isi(s) {
    const n = s.dataset.seb, ada = ADA.has(n), d = ada ? sisa(n) : 0, k = !ada ? "" : d ? "izin" : "tombol";
    if (s._seb !== k) {
      s._seb = k; s.textContent = "";
      if (k === "tombol") {
        const b = document.createElement("button"); b.type = "button"; b.className = O.kelas || ""; b.textContent = "Izinkan tutup"; b.style.whiteSpace = "nowrap";
        b.title = "Siswa ini memakai Safe Exam Browser. Izinkan mengumpulkan lalu menutup aplikasinya tanpa sandi, selama 5 menit.";
        b.onclick = (e) => { e.stopPropagation(); izinkan(n, s.dataset.sebNama || n, b); }; s.append(" ", b);
      } else if (k === "izin") {
        const t = document.createElement("span"); t.style.cssText = "display:inline-block;padding:3px 9px;border-radius:999px;background:#dcfce7;color:#14532d;font-size:12.5px;font-weight:700;white-space:nowrap";
        t.title = "Di laptop siswa sudah tampil tombol Kumpulkan dan tutup aplikasi."; s.append(" ", t);
      }
    }
    if (k === "izin") { const t = s.querySelector("span"), x = "Boleh tutup " + jam(d); if (t.textContent !== x) t.textContent = x; }
  }
  const gambar = () => semua().forEach(isi);
  async function izinkan(n, nama, b) {
    if (!confirm(`Izinkan ${nama} menutup Safe Exam Browser?\n\nDalam 5–10 detik laptopnya menampilkan "Kumpulkan dan tutup aplikasi". Izin berlaku 5 menit.`)) return;
    b.disabled = true;
    try {
      const r = await O.rpc("seb_izin", { p_pin: O.pin(), p_app: O.app, p_nisn: n });
      if (r.n) ADA.set(n, Date.now() + r.sisa * 1000);
      O.toast(r.n ? `${nama} diizinkan menutup aplikasi (5 menit)` : `${nama} sudah diizinkan`); pada = 0; gambar();
    } catch (e) { O.toast(e.message); }
    b.disabled = false;
  }
  async function tanya() {
    const pin = O.pin(), s = semua();
    if (!pin || !s.length || document.hidden || jalan) return;
    const n = [...new Set(s.map((x) => x.dataset.seb))].sort(), t = n.length + "|" + n[0] + "|" + n[n.length - 1];
    if (Date.now() - pada < (t !== tanda ? 1500 : JEDA) && pin === kunciPin) return;   // daftar lain baru dibuka: tidak menunggu 10 detik
    jalan = true; pada = Date.now(); kunciPin = pin; tanda = t;
    try { const r = await O.rpc("seb_terlihat", { p_pin: pin, p_app: O.app, p_nisn: n });
      ADA = new Map((r || []).map((x) => [x.nisn, x.sisa ? Date.now() + x.sisa * 1000 : 0])); gambar(); }
    catch (e) { /* tanpa internet / belum berhak: tombol tidak tampil */ }
    finally { jalan = false; }
  }
  return { pasang(o) {
    if (O) return; O = o;
    new MutationObserver(() => { if (antre) return; antre = true; queueMicrotask(() => { antre = false; gambar(); }); }).observe(document.body, { childList: true, subtree: true });
    setInterval(() => { gambar(); tanya(); }, 1000); tanya();
  } };
})();
