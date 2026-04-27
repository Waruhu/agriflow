export type GuideStep = {
  id: string;
  title: string;
  goal: string;
  checklist: string[];
  notes?: string[];
};

export type Guide = {
  id: string;
  commodity: "Cabai" | "Jagung" | "Tomat" | "Padi" | "Sayur";
  title: string;
  subtitle: string;
  steps: GuideStep[];
  disclaimer: string;
};

export const cabaiGuide: Guide = {
  id: "guide-cabai",
  commodity: "Cabai",
  title: "Panduan Budidaya Cabai (Ringkas & Praktis)",
  subtitle:
    "Mulai dari perencanaan lahan sampai panen. Detail agronomi bisa diperdalam dengan penyuluh setempat.",
  disclaimer:
    "Panduan ini bersifat edukasi umum. Praktik terbaik sangat dipengaruhi varietas, cuaca, lahan, dan hasil uji tanah. Selalu sesuaikan dengan penyuluh/ahli setempat.",
  steps: [
    {
      id: "plan",
      title: "Perencanaan Musim & Lahan",
      goal: "Menentukan waktu tanam, varietas, dan kesiapan lahan agar risiko cuaca/OPT turun.",
      checklist: [
        "Tentukan target tanam (bulan) dan tipe lahan (sawah/tegalan).",
        "Cek akses air (tadah hujan/irigasi/sumur) dan potensi genangan.",
        "Lakukan uji tanah minimal pH (ideal: N, P, K, C-organik).",
        "Pilih varietas sesuai lokasi & permintaan pasar.",
      ],
      notes: [
        "Cabai sensitif kelembapan tinggi—rencanakan drainase dan jadwal semprot preventif sesuai kebutuhan.",
      ],
    },
    {
      id: "land_prep",
      title: "Pengolahan & Perancangan Lahan (Bedengan + Drainase)",
      goal: "Membuat media tanam gembur, tidak becek, dan akar sehat.",
      checklist: [
        "Bersihkan gulma dan sisa tanaman sakit (kurangi sumber penyakit).",
        "Olah tanah sampai gembur; buat bedengan sesuai musim (lebih tinggi saat musim hujan).",
        "Buat parit/saluran drainase agar tidak tergenang.",
        "Aplikasi pupuk organik (kompos/pupuk kandang matang) sesuai kemampuan dan kondisi lahan.",
      ],
      notes: [
        "Kalau pH < 5,5 pertimbangkan pengapuran/dolomit sebelum tanam (sesuai uji tanah).",
      ],
    },
    {
      id: "mulsa",
      title: "Pemasangan Mulsa Plastik (PHP) / Mulsa Organik",
      goal: "Menekan gulma, menjaga kelembapan, mengurangi percikan tanah (penyakit), dan menstabilkan suhu.",
      checklist: [
        "Ratakan bedengan dan pastikan drainase berfungsi.",
        "Aplikasikan pupuk dasar terlebih dahulu (jika ada) lalu pasang mulsa.",
        "Buat lubang tanam sesuai jarak tanam yang dipilih.",
        "Pasang ajir/penyangga setelah tanam (atau persiapan sejak awal).",
      ],
      notes: ["Mulsa juga membantu mengurangi populasi hama tertentu (mis. trips) bila dikombinasikan perangkap."],
    },
    {
      id: "nursery",
      title: "Pembibitan (Persemaian) yang Sehat",
      goal: "Bibit kuat, seragam, bebas penyakit, dan siap pindah tanam.",
      checklist: [
        "Gunakan benih bermutu; rendam benih sesuai praktik yang aman.",
        "Media semai steril (campuran tanah + kompos matang) dan kelembapan terjaga.",
        "Naungan cukup (tidak terlalu panas, tidak lembap berlebihan).",
        "Bibit siap pindah saat umur ±4–5 minggu atau daun cukup kuat.",
      ],
      notes: ["Pisahkan bibit sakit sejak awal agar tidak menular."],
    },
    {
      id: "transplant",
      title: "Penanaman (Pindah Tanam) & Penyulaman",
      goal: "Tanaman tidak stres, cepat adaptasi, dan populasi tanaman optimal.",
      checklist: [
        "Tanam sore/hari mendung untuk mengurangi layu.",
        "Siram secukupnya setelah tanam, pastikan tidak tergenang.",
        "Lakukan penyulaman 7–14 hari pertama untuk bibit mati/sakit.",
        "Mulai pengikatan ke ajir saat tanaman mulai tinggi.",
      ],
      notes: ["Catat tanggal tanam agar jadwal pemupukan susulan tidak terlambat."],
    },
    {
      id: "maintenance",
      title: "Pemeliharaan: Penyiraman, Penyiangan, Perempelan, Ajir",
      goal: "Pertumbuhan vegetatif dan generatif seimbang.",
      checklist: [
        "Atur penyiraman: cukup lembap tapi tidak becek.",
        "Penyiangan gulma di parit/sekitar lahan secara rutin.",
        "Perempelan tunas air bila diperlukan (sesuai varietas/teknik).",
        "Perkuat ajir dan ikatan saat mulai berbuah.",
      ],
      notes: ["Kelembapan tinggi meningkatkan risiko jamur—pantau gejala awal."],
    },
    {
      id: "fertilizing",
      title: "Pemupukan (Berbasis Uji Tanah + Tahap Tanaman)",
      goal: "Pemupukan berimbang agar biaya efisien dan hasil naik.",
      checklist: [
        "Input hasil uji tanah di aplikasi (minimal pH dan status N/P/K).",
        "Gunakan pupuk dasar + susulan bertahap (mis. minggu ke-3/6/9) sesuai rekomendasi lokal.",
        "Fase generatif (bunga/buah) biasanya butuh K lebih tinggi (sesuaikan hasil uji tanah).",
        "Catat semua pemupukan sebagai biaya agar HPP/kg akurat.",
      ],
      notes: [
        "Aplikasi akan menampilkan rekomendasi dalam bentuk rentang + alasan + sumber (bukan angka mutlak).",
      ],
    },
    {
      id: "opt",
      title: "Pengendalian OPT (Hama & Penyakit) + Monitoring",
      goal: "Mencegah ledakan OPT dan menekan biaya pestisida.",
      checklist: [
        "Gunakan monitoring rutin (minimal 2–3 hari sekali).",
        "Gunakan perangkap (kuning/methyl eugenol) bila relevan.",
        "Gunakan pestisida selektif bila perlu: tepat jenis, dosis, interval, waktu aplikasi.",
        "Musnahkan buah/bagian tanaman yang busuk/terinfeksi berat.",
      ],
      notes: ["Catat kejadian OPT di aplikasi agar rekomendasi musim berikutnya lebih akurat."],
    },
    {
      id: "harvest",
      title: "Panen & Pasca Panen",
      goal: "Kualitas terjaga dan harga jual optimal.",
      checklist: [
        "Panen sesuai tingkat kematangan target pasar (segar/jarak jauh).",
        "Sortasi: pisahkan buah sehat vs rusak.",
        "Simpan di tempat sejuk, tidak lembap, sirkulasi baik.",
        "Catat panen & penjualan per hari untuk trend harga dan HPP/kg.",
      ],
      notes: ["Cabai biasanya panen bertahap; disiplin pencatatan membantu keputusan jual."],
    },
  ],
};

export const padiGuide: Guide = {
  id: "guide-padi",
  commodity: "Padi",
  title: "Panduan Budidaya Padi (Ringkas & Terukur)",
  subtitle: "Fokus pada persiapan lahan, tanam yang rapi, pemupukan tepat, dan panen berkualitas.",
  disclaimer:
    "Panduan ini bersifat edukasi umum. Praktik terbaik dipengaruhi varietas, cuaca, jenis lahan (irigasi/tadah hujan/rawa), dan rekomendasi penyuluh setempat.",
  steps: [
    {
      id: "padi_plan",
      title: "Perencanaan Musim & Varietas",
      goal: "Menentukan waktu tanam dan varietas sesuai kondisi air dan target pasar.",
      checklist: [
        "Tentukan tipe lahan: irigasi / tadah hujan / rawa.",
        "Cek akses air dan risiko banjir/kekeringan.",
        "Pilih varietas sesuai umur panen & ketahanan OPT lokal.",
        "Siapkan tenaga/alat (traktor, transplanter) bila ada.",
      ],
    },
    {
      id: "padi_land",
      title: "Pengolahan Lahan & Pengaturan Air",
      goal: "Tanah siap tanam, gulma minim, dan air terkontrol.",
      checklist: [
        "Bajak/garu sesuai kondisi lahan, ratakan permukaan.",
        "Perbaiki pematang, saluran masuk/keluar air.",
        "Atur kedalaman air sesuai fase (semai–vegetatif–generatif).",
      ],
    },
    {
      id: "padi_nursery",
      title: "Persemaian (Bibit Sehat & Seragam)",
      goal: "Bibit siap tanam, tidak stres saat pindah.",
      checklist: [
        "Gunakan benih bermutu dan bersih.",
        "Siapkan persemaian (dapog/nampan) atau persemaian lahan.",
        "Pantau hama awal (keong/ulat) dan jamur bibit.",
      ],
    },
    {
      id: "padi_planting",
      title: "Tanam Rapi (Jajar Legowo / Sistem Setempat)",
      goal: "Populasi optimal dan perawatan mudah.",
      checklist: [
        "Tentukan jarak tanam yang konsisten.",
        "Tanam serempak (kalau bisa) untuk tekan hama.",
        "Catat tanggal tanam untuk jadwal pemupukan.",
      ],
    },
    {
      id: "padi_fertilize",
      title: "Pemupukan Tepat (Hemat & Hasil Naik)",
      goal: "Biaya pupuk efisien tanpa menurunkan hasil.",
      checklist: [
        "Pisahkan pupuk dasar dan susulan.",
        "Fokus N di fase vegetatif, seimbangkan P/K di generatif.",
        "Catat semua pemupukan sebagai biaya.",
      ],
    },
    {
      id: "padi_opt",
      title: "Pengendalian OPT & Monitoring",
      goal: "Cegah ledakan hama/penyakit lebih awal.",
      checklist: [
        "Monitoring rutin (minimal 2–3 hari sekali).",
        "Identifikasi gejala awal (wereng, blast, tungro, dll).",
        "Gunakan tindakan bertahap: kultur teknis → hayati → kimia selektif bila perlu.",
      ],
    },
    {
      id: "padi_harvest",
      title: "Panen & Pasca Panen",
      goal: "Kualitas gabah bagus dan susut turun.",
      checklist: [
        "Panen di tingkat kematangan tepat.",
        "Keringkan sesuai standar agar harga bagus.",
        "Catat panen dan penjualan per hari.",
      ],
    },
  ],
};

export const jagungGuide: Guide = {
  id: "guide-jagung",
  commodity: "Jagung",
  title: "Panduan Budidaya Jagung (Ringkas & Praktis)",
  subtitle: "Cocok untuk pemula: tanam rapi, pemupukan efisien, dan kontrol bulai/gulma.",
  disclaimer:
    "Panduan ini bersifat edukasi umum. Praktik terbaik dipengaruhi varietas, jenis tanah, curah hujan, dan rekomendasi penyuluh setempat.",
  steps: [
    {
      id: "jg_plan",
      title: "Perencanaan Varietas & Lahan",
      goal: "Pilih varietas dan waktu tanam yang sesuai pasar dan musim.",
      checklist: ["Tentukan tujuan: pakan / manis / hibrida.", "Cek riwayat bulai & drainase lahan.", "Atur jadwal tanam mengikuti hujan (atau siapkan irigasi)."],
    },
    {
      id: "jg_land",
      title: "Pengolahan Lahan & Bedengan (jika perlu)",
      goal: "Akar kuat dan risiko busuk akar turun.",
      checklist: ["Bersihkan gulma, olah tanah hingga gembur.", "Buat guludan bila lahan rawan becek.", "Siapkan pupuk organik matang bila tersedia."],
    },
    {
      id: "jg_plant",
      title: "Tanam & Populasi (jarak tanam konsisten)",
      goal: "Populasi tanaman optimal dan mudah dirawat.",
      checklist: ["Tentukan jarak tanam sesuai varietas.", "Isi benih per lubang sesuai rekomendasi.", "Catat tanggal tanam untuk jadwal pupuk."],
    },
    {
      id: "jg_fert",
      title: "Pemupukan Bertahap",
      goal: "Biaya efisien, tanaman tidak kekurangan nutrisi.",
      checklist: ["Pupuk dasar saat tanam bila diperlukan.", "Susulan 1 & 2 sesuai fase vegetatif.", "Catat semua pemupukan sebagai biaya."],
    },
    {
      id: "jg_gulma_opt",
      title: "Gulma & OPT (termasuk bulai)",
      goal: "Menghindari kehilangan hasil akibat gulma/penyakit.",
      checklist: ["Penyiangan rutin awal (fase kritis).", "Pantau gejala bulai sejak dini.", "Gunakan tindakan bertahap: kultur teknis → hayati → kimia selektif bila perlu."],
    },
    {
      id: "jg_harvest",
      title: "Panen & Pasca Panen",
      goal: "Susut turun dan kualitas jagung terjaga.",
      checklist: ["Panen sesuai umur & kondisi tongkol.", "Pengeringan sesuai standar agar harga stabil.", "Catat panen & penjualan agar HPP akurat."],
    },
  ],
};

export const tomatGuide: Guide = {
  id: "guide-tomat",
  commodity: "Tomat",
  title: "Panduan Budidaya Tomat (Ringkas & Terukur)",
  subtitle: "Fokus pada bibit sehat, ajir/pemangkasan, dan pencegahan jamur di musim hujan.",
  disclaimer:
    "Panduan ini bersifat edukasi umum. Praktik terbaik dipengaruhi varietas, cuaca, lahan, dan rekomendasi penyuluh setempat.",
  steps: [
    {
      id: "tm_plan",
      title: "Perencanaan Musim & Varietas",
      goal: "Turunkan risiko penyakit dengan memilih waktu/varietas yang tepat.",
      checklist: ["Pilih varietas sesuai dataran & musim.", "Rencanakan drainase (tomat sensitif kelembapan).", "Siapkan ajir & tali sebelum tanam."],
    },
    {
      id: "tm_nursery",
      title: "Persemaian Bibit Sehat",
      goal: "Bibit kuat dan seragam.",
      checklist: ["Media semai bersih/steril.", "Cukup cahaya, jangan terlalu lembap.", "Buang bibit sakit agar tidak menular."],
    },
    {
      id: "tm_transplant",
      title: "Tanam & Ajir",
      goal: "Tanaman cepat adaptasi dan tidak rebah.",
      checklist: ["Tanam sore/hari mendung.", "Siram secukupnya, hindari becek.", "Pasang ajir dan mulai ikat bertahap."],
    },
    {
      id: "tm_prune",
      title: "Pemangkasan & Sanitasi",
      goal: "Sirkulasi udara bagus dan jamur berkurang.",
      checklist: ["Pangkas tunas/daun tua sesuai teknik.", "Buang bagian busuk/terinfeksi.", "Jaga kebersihan kebun & alat."],
    },
    {
      id: "tm_fert_opt",
      title: "Pemupukan & Pengendalian OPT",
      goal: "Buah stabil, biaya terkontrol.",
      checklist: ["Pemupukan bertahap sesuai fase.", "Pantau jamur/virus terutama musim hujan.", "Catat obat/pupuk sebagai biaya."],
    },
    {
      id: "tm_harvest",
      title: "Panen & Sortasi",
      goal: "Harga jual bagus dan potongan turun.",
      checklist: ["Panen sesuai tingkat kematangan target.", "Sortasi dan kemas agar aman diangkut.", "Catat penjualan (harga bersih/kg setelah potongan)."],
    },
  ],
};

export const guides: Guide[] = [cabaiGuide, padiGuide, jagungGuide, tomatGuide];

 
