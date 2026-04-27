# Rencana Digitalisasi Kelompok Tani (AgriFlow)

Dokumen ini merangkum: (1) kebutuhan nyata kelompok tani, (2) program & subsidi yang umum diakses kelompok tani di Indonesia, dan (3) rencana fitur terstruktur untuk mendigitalisasi organisasi, pertemuan, kegiatan, kas, dan pelaporan—dengan pendekatan **offline-first**.

> Target persona utama: **Ketua/sekretaris kelompok**, bendahara, pengurus unit (pupuk/alsintan/UPJA), dan anggota.

---

## 1) Ringkasan kondisi saat ini di aplikasi (menu Kelompok)

Menu Kelompok saat ini sudah punya pondasi UI seperti:
- list kelompok + ringkasan statistik,
- detail anggota dan ringkasan,
- tombol share/WA untuk ringkasan.

Gap terbesar dibanding kebutuhan dunia nyata:
- belum ada **struktur organisasi**, **agenda rapat**, **notulen**, **rencana kerja**, **kas kelompok**, **inventaris**, dan **tracking program pemerintah** (pupuk/subsidi/alsintan/asuransi/pembiayaan).

---

## 2) Riset ringkas: bagaimana kelompok tani berjalan di lapangan

### 2.1 Struktur organisasi & administrasi
Umumnya ada:
- Ketua, sekretaris, bendahara
- Seksi/koordinator: saprodi/pupuk, alsintan/UPJA, produksi, pemasaran, administrasi, pelatihan.

Administrasi yang sering dibutuhkan:
- daftar anggota + NIK + luas garapan (untuk validasi data bantuan)
- berita acara rapat (BA), notulen, absensi
- proposal bantuan (CPCL), lampiran foto, dokumen pendukung.

### 2.2 Program/subsidi yang relevan untuk fitur digital

**A) Pupuk bersubsidi (RDKK/e-RDKK, eVerval, Kartu Tani/identitas)**
- RDKK/e-RDKK adalah rencana kebutuhan sarana produksi (termasuk pupuk bersubsidi) yang disusun melalui musyawarah anggota dan diverifikasi berjenjang.  
- e-RDKK dipakai untuk memperketat penyaluran agar tepat sasaran; petani harus terdaftar dan tergabung dalam kelompok tani.  
- Petunjuk teknis pengelolaan pupuk bersubsidi menekankan prinsip “6 tepat” (tepat waktu/jumlah/jenis/tempat/mutu/harga) dan memuat definisi RDKK/e-RDKK, SIMLUHTAN, eVerval.  

**B) SIMLUHTAN (Satu Data kelembagaan petani & penyuluh)**
- SIMLUHTAN menjadi basis data kelembagaan petani dan penyuluh, serta digunakan/dihubungkan dengan proses e-RDKK di beberapa daerah.

**C) Pembiayaan (KUR Pertanian)**
- KUR Pertanian diarahkan untuk memperluas akses modal bagi petani dan kelembagaan seperti kelompok tani/gapoktan/koperasi, termasuk dukungan program Kementan.

**D) Asuransi pertanian (AUTP untuk padi)**
- Umumnya pendaftaran dikoordinasi lewat kelompok dan didampingi PPL; ada mekanisme klaim bila gagal panen akibat banjir/kekeringan/OPT.

**E) Alsintan & UPJA / Brigade**
- Bantuan alsintan sering mensyaratkan tata kelola kelompok (inventaris, jadwal pakai, biaya operasional, perawatan).  
- Pola brigade dan/atau UPJA membantu pemanfaatan alsintan lebih tertib dan mengurangi konflik.

---

## 3) Prinsip desain produk (agar “kepake”)

1) **Offline-first**: data rapat, kas, aktivitas harus tetap bisa diinput tanpa sinyal.
2) **One-tap logging**: aktivitas lapangan cepat dicatat (template kegiatan).
3) **Dokumen otomatis**: notulen/absensi/rekap kas bisa diekspor WA/PDF (tahap berikut).
4) **Audit trail**: setiap perubahan kas/keputusan rapat tercatat “siapa-kapan”.
5) **Role-based**: ketua/sekretaris/bendahara punya menu khusus; anggota lihat ringkasan.
6) **Integrasi bertahap**: mulai dari internal organisasi → baru ke modul subsidi.

---

## 4) Modul fitur yang disarankan (struktur digital Kelompok Tani)

### Modul 1 — Organisasi & Anggota (fondasi)
**Tujuan:** data anggota rapi untuk administrasi bantuan & koordinasi.
- Struktur pengurus (ketua/sekretaris/bendahara + seksi)
- Profil anggota: nama, NIK (opsional), lahan (luas/status), komoditas utama
- Status keanggotaan (aktif/nonaktif), iuran wajib/sukarela (opsional)
- Consent akses data (sudah ada konsep consent di app → dipakai ulang)

Output:
- daftar anggota
- rekap lahan/komoditas per kelompok

### Modul 2 — Rapat & Notulen (MeetingOS)
**Tujuan:** semua pertemuan terekam rapi + mudah dibagikan.
- Jadwal rapat (agenda, lokasi, PIC)
- Absensi (hadir/izin/tidak)
- Notulen terstruktur: keputusan, aksi lanjutan, PIC, tenggat
- Lampiran: foto kegiatan, dokumen
- Export ringkasan rapat ke WhatsApp (1 klik)

Output:
- “Ringkasan rapat minggu ini” otomatis
- daftar keputusan + tindak lanjut (task list)

### Modul 3 — Kegiatan Kelompok (Activity Log)
**Tujuan:** pencatatan aktivitas kelompok tani (gotong royong, pelatihan, demplot).
- Template kegiatan: “Kerja bakti saluran”, “Pembagian pupuk”, “Pelatihan PPL”, “Demplot”
- Input cepat: tanggal, lokasi, peserta, biaya (opsional), hasil/catatan
- Foto sebelum-sesudah

Output:
- timeline kegiatan kelompok
- rekap kegiatan per bulan

### Modul 4 — Kas Kelompok (Keuangan sederhana tapi audit-able)
**Tujuan:** bendahara bisa rapi, transparan, dan gampang laporan.
- Kas masuk: iuran anggota, donasi, laba UPJA, dll
- Kas keluar: konsumsi rapat, operasional alsintan, ATK, dll
- Bukti foto struk
- Saldo realtime + export WA
- Multi-kas (opsional): kas umum, kas UPJA, kas demplot

Output:
- laporan kas bulanan
- saldo kas + alokasi

### Modul 5 — Inventaris & Alsintan (UPJA/Brigade)
**Tujuan:** pengelolaan alat + jadwal agar tidak konflik.
- Inventaris aset: alsintan, alat semprot, timbangan, gudang
- Jadwal pemakaian / peminjaman
- Biaya operasional: BBM, operator, perawatan
- Catatan perawatan & kerusakan

Output:
- utilisasi alat
- biaya perawatan vs pendapatan jasa (jika UPJA)

### Modul 6 — Program Pemerintah & Subsidi Tracker
**Tujuan:** bantu pengurus menyiapkan administrasi (bukan menggantikan sistem pemerintah).
- Checklist e-RDKK: data anggota, luas lahan, komoditas, kebutuhan pupuk per musim
- Status verifikasi internal (sudah dicek sekretaris?) sebelum diajukan
- Kartu/identitas penebusan (catat status KTP/Kartu Tani—sesuai kebijakan setempat)
- KUR: kebutuhan modal + catatan rencana usaha (draft)
- AUTP (padi): daftar peserta, jadwal tanam, status polis, status klaim
- Bantuan alsintan: checklist proposal + CPCL + berita acara

Output:
- “Check-list administrasi” per program
- ringkasan status program yang sedang berjalan

---

## 5) Rekomendasi UI/UX untuk menu Kelompok (agar tidak ramai)

### Struktur menu yang disarankan
**Kelompok** (dashboard)
- Ringkasan minggu ini (rapat/kegiatan/kas/subsidi)
- Tombol cepat: +Rapat, +Kegiatan, +Kas, Export WA

Tab / Section:
1. **Rapat**
2. **Kegiatan**
3. **Kas**
4. **Anggota**
5. **Program** (subsidi/KUR/AUTP/alsintan)
6. **Aset** (alsintan/inventaris)

### Pola input cepat
- BottomSheet untuk input (mirip pola Hutang Kios / Harga)
- Template kegiatan + autofill
- Upload foto opsional

### Performa
- Lazy-load tab berat (Rapat/Kegiatan/Program)
- Virtual list untuk timeline panjang
- Precompute ringkasan bulanan (cache) agar cepat dibuka

---

## 6) Data model (offline-first) yang sederhana

Entity inti:
- Group {id, name, desa, kecamatan, ...}
- Member {id, groupId, name, role, consent, lahan[], komoditas[]}
- Meeting {id, groupId, date, agenda, location, attendance[], minutes, decisions[]}
- Activity {id, groupId, date, type, participants[], costRp?, outcome, photos[]}
- CashTx {id, groupId, date, type(in/out), amountRp, category, note, proofPhoto?}
- Asset {id, groupId, name, type, serial?, condition, schedule[]}
- ProgramCase {id, groupId, programType, season, checklist, status, attachments[]}

Semua disimpan lokal (IndexedDB/localforage) → siap untuk sync di fase berikut.

---

## 7) Backlog Sprint (implementasi bertahap)

### Sprint K1 — Fondasi Kelompok
- Buat store offline `groupStore` (ganti mock)
- Anggota + struktur pengurus (role)
- Dashboard ringkasan + Export WA

### Sprint K2 — Rapat & Notulen
- Jadwal rapat + absensi + notulen + export WA
- Tindak lanjut (task list) + reminder sederhana

### Sprint K3 — Kas Kelompok
- Ledger kas masuk/keluar + bukti foto
- Laporan bulanan + export WA

### Sprint K4 — Kegiatan Kelompok
- Template kegiatan + timeline + rekap bulanan

### Sprint K5 — Inventaris/Alsintan
- Inventaris + jadwal + biaya operasional

### Sprint K6 — Program/Subsidi Tracker (administrasi)
- Checklist e-RDKK (internal)
- Checklist bantuan alsintan (CPCL/proposal)
- Draft KUR / AUTP tracker

---

## 8) Pertanyaan kecil untuk menyesuaikan implementasi di desa Anda

1) Kelompok Anda biasanya **berapa anggota** dan rapat **berapa kali** per bulan?
2) Apakah ada **kas rutin** (iuran wajib) dan apakah ada **unit usaha** (UPJA/penjualan bersama)?
3) Program yang paling sering kalian urus: **pupuk subsidi (e-RDKK)**, **alsintan**, **KUR**, atau **AUTP**?

---

## Referensi (sumber riset)

- [Kementan: e-RDKK untuk meminimalisir penyelewengan, petani harus tergabung kelompok tani (PSP, 2024)](https://psp.pertanian.go.id/berita/kementan-tegaskan-alokasi-pupuk-dalam-e-rdkk-tidak-bisa-diperjualbelikan)
- [Petunjuk Teknis Pengelolaan Pupuk Bersubsidi TA 2024 (Ditjen PSP)](https://psp.pertanian.go.id/storage/1728/34.11-Petunjuk-Teknis-Pengelolaan-Pupuk-Bersubsidi-TA-2024.pdf)
- [Integrasi database SIMLUHTAN dengan e-RDKK (Dinas Pertanian Demak, 2021)](https://dinpertanpangan.demakkab.go.id/?p=2787)
- [KUR Pertanian: sasaran termasuk kelompok tani/gapoktan (BPPSDMP, 2023)](https://pustaka.bppsdmp.pertanian.go.id/index-berita/yuk-kenali-kredit-usaha-rakyat-kur-pertanian)
