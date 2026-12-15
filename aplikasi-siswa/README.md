# Info versi Aplikasi Siswa (APK Android)

`versi.json` dibaca APK setiap beranda dibuka (kode di repo `apk_siswa`).

| Kunci | Arti |
|---|---|
| `kode_terbaru` | versionCode APK terbaru. Bila APK di HP lebih lama → kartu **"Versi baru tersedia"** (bisa ditunda). |
| `kode_minimal` | versionCode terendah yang masih boleh dipakai. Bila APK di HP lebih lama → lembar **"Perbarui aplikasi dulu"** yang menutup beranda. |
| `versi`, `ukuran` | teks yang tampil ke siswa. |
| `unduh` | halaman unduh `https://…/aplikasi-siswa/unduh/` (sejak 15 Des 2026; dulu Google Drive). Dipakai tombol "Perbarui Aplikasi Siswa" / "Unduh di sini" di halaman ujian dan lembar versi baru APK 0.4–0.9. |
| `apk` | alamat berkas APK di folder `unduh/` situs ini, nama ber-versi (mis. `MerdekaSiswa-0.10.apk`). |
| `sha256` | sidik berkas `apk` (`sha256sum`). APK 0.10+ menolak memasang bila tidak cocok. |
| `drive` | cadangan: tautan Google Drive lama (tidak dipakai halaman). |
| `catatan` | maks. 4 butir "Yang baru". |

Urutan merilis: kunci versionCode baru terpasang di server (`database_tryout/alat/apk_kunci_pasang.sh`) → salin APK ke `unduh/MerdekaSiswa-<versi>.apk` → ubah `versi`, `kode_terbaru`, `ukuran`, `apk`, `sha256` di `versi.json` → push bersama. Berkas versi lama di `unduh/` boleh dihapus sesudah push.
Naikkan `kode_minimal` hanya bila versi lama benar-benar tidak boleh dipakai (mis. sebelum ujian yang mewajibkan APK).
