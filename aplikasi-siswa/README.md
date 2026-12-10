# Info versi Aplikasi Siswa (APK Android)

`versi.json` dibaca APK setiap beranda dibuka (kode di repo `apk_siswa`).

| Kunci | Arti |
|---|---|
| `kode_terbaru` | versionCode APK terbaru. Bila APK di HP lebih lama → kartu **"Versi baru tersedia"** (bisa ditunda). |
| `kode_minimal` | versionCode terendah yang masih boleh dipakai. Bila APK di HP lebih lama → lembar **"Perbarui aplikasi dulu"** yang menutup beranda. |
| `versi`, `ukuran` | teks yang tampil ke siswa. |
| `unduh` | tautan Google Drive APK (pakai "Kelola versi" agar tautan tetap). |
| `catatan` | maks. 4 butir "Yang baru". |

Urutan merilis: unggah APK baru ke Drive (Kelola versi) → baru ubah `versi.json` dan push.
Naikkan `kode_minimal` hanya bila versi lama benar-benar tidak boleh dipakai (mis. sebelum ujian yang mewajibkan APK).
