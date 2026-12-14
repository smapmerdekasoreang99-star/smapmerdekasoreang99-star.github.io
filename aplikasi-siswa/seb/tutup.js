/* Menutup Safe Exam Browser tanpa sandi atas izin pengawas (14 Des 2026, permintaan user).
   Dimuat halaman siswa (Matdas, Literasi, English Reading, Asesmen) HANYA bila dibuka di Safe Exam Browser.
   - Selama sesi kelas/ujian berjalan, token pengerjaan dicatat di sessionStorage "seb_kerja" dan dilaporkan tiap 8 detik
     (seb_lapor). Catatan tetap ada sesudah tergeser perangkat lain, menekan Keluar, atau halaman dimuat ulang.
   - Guru/pengawas/operator menekan "Izinkan tutup" → layar "Kumpulkan dan tutup aplikasi" tampil selama izinnya berlaku (5 menit).
     Aplikasi baru ditutup sesudah jawaban tersimpan di server.
   - Di halaman NISN tampil "Tutup aplikasi" tanpa sandi, kecuali di laptop ini masih ada sesi kelas/ujian yang belum selesai.
   SebTutup.pasang({ app, rpc, token(), kerja(), perluKumpul(), kumpul(), kosong(), masuk() }) */
window.SebTutup = (function () {
  "use strict";
  const KUNCI = "seb_kerja", SELESAI = "/aplikasi-siswa/seb/selesai.html", JEDA = 8000;
  let O = null, lapis = null, pita = null, izinHabis = 0, kecil = false, jalan = false, lapor = 0, sibuk = false, lepas = false, tombol = null;
  const simpanan = () => { try { const k = JSON.parse(sessionStorage.getItem(KUNCI) || "null"); return k && k.app && k.token ? k : null; } catch (e) { return null; } };
  const catat = (k) => { try { if (k) sessionStorage.setItem(KUNCI, JSON.stringify(k)); else sessionStorage.removeItem(KUNCI); } catch (e) { /* abaikan */ } };
  const aman = (f, d) => { try { return f ? f() : d; } catch (e) { return d; } };
  const el = (t, gaya, teks) => { const e = document.createElement(t); if (gaya) e.style.cssText = gaya; if (teks != null) e.textContent = teks; return e; };
  const TBL = "display:block;width:100%;min-height:52px;margin:10px 0 0;padding:13px 16px;border-radius:12px;font:700 17px/1.3 system-ui,'Segoe UI',sans-serif;cursor:pointer;letter-spacing:normal;text-transform:none;box-shadow:none;";
  const UTAMA = TBL + "border:2px solid #14532d;background:#166534;color:#fff;", BIASA = TBL + "border:2px solid #1f2d3d;background:#fff;color:#1f2d3d;";

  function pergi(saatGagal) { catat(null); setTimeout(saatGagal, 4000); location.href = SELESAI; }
  const milikSini = () => { const k = simpanan(); return !k || k.app === O.app; };
  // Ujian di halaman Asesmen yang jawabannya belum terkumpul, sedangkan laptop ini sedang di halaman lain: dikumpulkan dari halaman ujian dulu
  const tertinggal = () => { const k = simpanan(); if (!k || k.app !== "tka" || lepas || O.perluKumpul && O.app === "tka") return false;
    try { const s = JSON.parse(localStorage.getItem("tka_v2_sesi") || "null"); return !!(s && s.pk && s.token === k.token && !s.saved); } catch (e) { return false; } };
  const perlu = () => !lepas && milikSini() && !!aman(O.perluKumpul, false);

  async function kumpulkan(b, ket) {
    if (sibuk) return;
    if (tertinggal()) { location.href = "/Tryout_Guru/"; return; }
    const p = perlu(), kosong = p ? +aman(O.kosong, 0) || 0 : 0;
    if (p && O.app === "tka" && !b._ulang && Date.now() - (b._yakin || 0) > 6000) {   // ujian: sesudah dikumpulkan tidak bisa dilanjutkan
      b._yakin = Date.now(); b.textContent = "Yakin? Tekan sekali lagi";
      ket.textContent = (kosong ? `Masih ada ${kosong} soal yang belum dijawab. ` : "") + "Sesudah dikumpulkan, ujian ini tidak bisa dilanjutkan.";
      setTimeout(() => { if (!sibuk && Date.now() - b._yakin >= 6000) gambar(true); }, 6050);
      return;
    }
    sibuk = true; b.disabled = true; b.textContent = p ? "Mengumpulkan jawaban…" : "Menutup…"; ket.textContent = "Tunggu sebentar.";
    try {
      if (p) await O.kumpul();
      b.textContent = "Tersimpan. Menutup…"; ket.textContent = "";
      const k = simpanan();
      pergi(() => { if (k) catat(k); sibuk = false; b.disabled = false; b._yakin = Date.now(); b.textContent = "Tutup aplikasi"; ket.textContent = "Belum tertutup? Tekan sekali lagi atau panggil pengawas."; });
    } catch (e) {
      sibuk = false; b.disabled = false; b._ulang = true; b.textContent = "Coba kumpulkan lagi";
      ket.textContent = "Jawaban belum terkirim, jadi aplikasi belum ditutup. " + ((e && e.message) || "Periksa internet laptop ini.");
    }
  }

  const menit = () => { const s = Math.max(0, Math.ceil((izinHabis - Date.now()) / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function buang() { if (lapis) lapis.remove(); if (pita) pita.remove(); lapis = pita = null; }
  function gambar(ulang) {
    if (izinHabis <= Date.now() && !sibuk) { buang(); kecil = false; return; }
    const ada = kecil ? pita : lapis;
    if (ada && ada.isConnected && !ulang) { const j = ada.querySelector("[data-jam]"); if (j) j.textContent = menit(); return; }
    if (sibuk) return;
    buang();
    const p = perlu(), kerja = milikSini() && !lepas && !!aman(O.kerja, false);
    if (kecil) {
      pita = el("div", "position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:2147483646;display:flex;gap:12px;align-items:center;max-width:calc(100vw - 24px);padding:10px 12px 10px 16px;border-radius:14px;background:#14532d;color:#fff;font:600 15px/1.35 system-ui,'Segoe UI',sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.3)");
      const t = el("span", "", "Pengawas mengizinkanmu selesai · "); const j = el("span"); j.dataset.jam = "1"; j.textContent = menit(); t.append(j);
      const b = el("button", "width:auto;min-height:42px;margin:0;padding:9px 14px;border:0;border-radius:10px;background:#fff;color:#14532d;font:700 15px/1.3 system-ui,'Segoe UI',sans-serif;cursor:pointer;letter-spacing:normal;text-transform:none", "Kumpulkan dan tutup"); b.type = "button";
      b.onclick = () => { kecil = false; gambar(true); };
      pita.append(t, b); document.body.append(pita); return;
    }
    lapis = el("div", "position:fixed;inset:0;z-index:2147483647;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(15,23,32,.82);overflow:auto");
    lapis.className = "seb-izin"; lapis.setAttribute("role", "dialog"); lapis.setAttribute("aria-modal", "true"); lapis.setAttribute("aria-label", "Izin menutup aplikasi");
    const k = el("div", "width:100%;max-width:440px;padding:26px 22px;border-radius:18px;background:#fff;color:#1f2d3d;text-align:center;font:400 16px/1.5 system-ui,'Segoe UI',sans-serif");
    const t = tertinggal();
    const isi = t ? "Jawaban ujianmu di laptop ini belum dikumpulkan. Buka halaman ujian, lalu kumpulkan dari sana." : p ? "Jawabanmu dikirim dulu ke server, lalu aplikasi ditutup." : lepas ? "Pengerjaanmu di laptop ini sudah dihentikan karena pindah ke perangkat lain atau dilepas pengawas. Laptop ini boleh ditutup; pengerjaan di perangkat lain tidak terganggu." : "Laptop ini boleh ditutup. Yang sudah tersimpan di server tidak berubah.";
    const b = el("button", UTAMA, t ? "Buka halaman ujian" : p ? "Kumpulkan dan tutup aplikasi" : "Tutup aplikasi"), ket = el("div", "min-height:22px;margin-top:8px;font-size:14px;color:#9a3412"), sisa = el("div", "margin-top:12px;font-size:13px;color:#5b6673", "Izin berlaku ");
    ket.setAttribute("aria-live", "polite"); b.type = "button"; b.onclick = () => kumpulkan(b, ket);
    const j = el("b", "", menit()); j.dataset.jam = "1"; sisa.append(j, " lagi");
    k.append(el("div", "font:700 21px/1.3 system-ui,'Segoe UI',sans-serif;margin-bottom:8px", "Pengawas mengizinkanmu selesai"), el("div", "", isi), b, ket);
    if (kerja) { const l = el("button", BIASA, "Lanjutkan mengerjakan"); l.type = "button"; l.onclick = () => { if (sibuk) return; kecil = true; gambar(true); }; k.append(l); }
    k.append(sisa); lapis.append(k); document.body.append(lapis); b.focus();
  }

  /* Halaman NISN: tombol "Tutup aplikasi". Dua ketukan agar tidak tertutup tanpa sengaja. */
  function layarMasuk(boleh) {
    const w = aman(O.masuk, null);
    if (!w || !boleh || w.querySelector(".tutup-seb")) { if (tombol) { tombol.remove(); tombol = null; } return; }
    if (tombol && tombol.isConnected && w.contains(tombol)) return;
    if (tombol) tombol.remove();
    tombol = el("div", "width:100%;margin-top:16px;text-align:center"); tombol.className = "tutup-masuk";
    const b = el("button", BIASA + "margin-top:0;font-size:15px;min-height:46px;", "Tutup aplikasi"), ket = el("div", "font-size:13px;margin-top:6px;opacity:.8", "Menutup Safe Exam Browser. Tidak perlu sandi pengawas.");
    b.type = "button"; let yakin = 0;
    b.onclick = () => {
      if (Date.now() - yakin > 5000) { yakin = Date.now(); b.textContent = "Yakin? Tekan sekali lagi untuk menutup"; setTimeout(() => { if (Date.now() - yakin >= 5000) b.textContent = "Tutup aplikasi"; }, 5050); return; }
      b.disabled = true; b.textContent = "Menutup…";
      pergi(() => { b.disabled = false; yakin = 0; b.textContent = "Tutup aplikasi"; ket.textContent = "Belum tertutup? Panggil pengawas untuk mengetik sandi keluar."; });
    };
    tombol.append(b, ket); w.append(tombol);
  }

  async function detak() {
    const kerja = !!aman(O.kerja, false), t = aman(O.token, "");
    let k = simpanan();
    if (kerja && t && (!k || k.app !== O.app || k.token !== t)) { k = { app: O.app, token: t }; catat(k); lepas = false; lapor = 0; }
    layarMasuk(!k && !kerja && !aman(O.perluKumpul, false));
    gambar();
    if (!k || jalan || Date.now() - lapor < JEDA) return;
    jalan = true; lapor = Date.now();
    try {
      const r = await O.rpc("seb_lapor", { p_app: k.app, p_token: k.token });
      const s = simpanan(); if (!s || s.token !== k.token) return;
      const lama = izinHabis > Date.now(), pindah = lepas !== !!r.lepas;
      lepas = !!r.lepas; izinHabis = r.izin ? Date.now() + r.sisa * 1000 : 0;
      if (r.izin) gambar(!lama || pindah); else gambar();
      // selesai (sesi berakhir / ujian terkumpul) dan tidak ada yang menunggu terkirim → laptop bebas ditutup dari halaman NISN
      if (r.tamat && !r.izin && !aman(O.kerja, false) && !aman(O.perluKumpul, false)) { catat(null); detak(); }
    } catch (e) { /* tanpa internet: pengawas memakai sandi */ }
    finally { jalan = false; }
  }

  return {
    pasang(o) { if (O) return; O = o; detak(); setInterval(detak, 1000); document.addEventListener("visibilitychange", () => { lapor = 0; }); },
  };
})();
