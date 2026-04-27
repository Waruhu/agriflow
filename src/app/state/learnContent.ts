export type LearnVideo = {
  id: string; // youtube video id
  title: string;
  channel?: string;
  minutes?: number;
  tags: string[];
};

export type LearnStory = {
  id: string;
  title: string;
  subtitle: string;
  type: "Artikel" | "Video";
  url: string;
  tags: string[];
};

export type LearnLesson = {
  id: string;
  title: string;
  goal: string;
  takeaways: string[];
  practice: string[];
  resources?: Array<{ label: string; url: string }>;
};

export type LearnTrack = {
  id: string;
  title: string;
  subtitle: string;
  lessons: LearnLesson[];
};

export type LearnPlaylist = {
  id: string;
  title: string;
  subtitle: string;
  days: Array<{ day: number; label: string; videoId: string }>;
};

export const learnVideos: LearnVideo[] = [
  {
    id: "oMplFLek79Y",
    title: "Panduan Lengkap Tanam Cabai (Dari Awal Hingga Panen)",
    channel: "HERI PETANI INDONESIA",
    minutes: 62,
    tags: ["Cabai", "Teknis", "Step-by-step"],
  },
  {
    id: "zjCQF0xj2QI",
    title: "Cara Tanam Cabai Merah Keriting dari Awal sampai Panen + Atasi Keriting Daun",
    channel: "Mitra Bertani TV",
    minutes: 26,
    tags: ["Cabai", "Cabai Keriting", "Teknis", "Penyakit"],
  },
  {
    id: "bpBApKHdbtk",
    title: "Budidaya Cabai Merah Keriting di Musim Kemarau (Perawatan Mudah)",
    channel: "Mitra Bertani TV",
    minutes: 31,
    tags: ["Cabai", "Cabai Keriting", "Teknis", "Musim kemarau"],
  },
  {
    id: "SiRmoWwwMa4",
    title: "Cara Sukses Budidaya Cabai Keriting Saat Banyak yang Gagal (Bebas Penyakit)",
    channel: "Mitra Bertani TV",
    minutes: 28,
    tags: ["Cabai", "Cabai Keriting", "Teknis", "Penyakit"],
  },
  {
    id: "e_CRNreCyJ8",
    title: "Rekomendasi Varietas Cabai Merah Keriting (CMK) yang Padat",
    channel: "Mitra Bertani TV",
    minutes: 20,
    tags: ["Cabai", "Cabai Keriting", "Varietas", "Kisah"],
  },
  {
    id: "xX1HTRdbxV8",
    title: "Petani Muda 22 Tahun Punya Lahan Berhektar dari Tanam Cabai",
    channel: "PecahTelur",
    minutes: 44,
    tags: ["Cabai", "Kisah", "Bisnis"],
  },
  {
    id: "TXoNhCj6k7c",
    title: "Alat Pertanian Modern: Hemat Tenaga, Hemat Biaya",
    channel: "PecahTelur",
    minutes: 44,
    tags: ["Mekanisasi", "Padi", "Efisiensi"],
  },
  {
    id: "S8beURw-eiU",
    title: "Inovasi Petani Gen Z: Semai Bibit Padi di Nampan",
    channel: "Tanilink TV",
    minutes: 13,
    tags: ["Padi", "Pembibitan", "Gen Z"],
  },
  {
    id: "qKRip88-JCc",
    title: "Petani Milenial Pangandaran Pacu Produksi Padi dengan Teknologi",
    channel: "GARUDA TV",
    minutes: 2,
    tags: ["Padi", "Teknologi", "Kisah"],
  },
  {
    id: "ANkwRFTCdkU",
    title: "Sukses Tanam Jagung Hibrida: Perawatan Mudah, Panen Melimpah",
    channel: "CapCapung",
    minutes: 10,
    tags: ["Jagung", "Teknis", "Kisah"],
  },
  {
    id: "dJSZw---SP0",
    title: "Budidaya Tomat Musim Hujan: Perawatan Tepat, Hasil Menguntungkan",
    channel: "Mitra Bertani TV",
    minutes: 20,
    tags: ["Tomat", "Teknis", "Musim hujan"],
  },
];

export const playlistMulaiDariNol7Hari: LearnPlaylist = {
  id: "playlist-7hari",
  title: "Mulai dari Nol (7 hari)",
  subtitle: "Kurikulum singkat: teknis lapangan + mindset bisnis. Satu video per hari.",
  days: [
    { day: 1, label: "Pilih komoditas & mindset", videoId: "xX1HTRdbxV8" },
    { day: 2, label: "Teknis step-by-step (Cabai Keriting)", videoId: "zjCQF0xj2QI" },
    { day: 3, label: "Efisiensi biaya (alat/tenaga)", videoId: "TXoNhCj6k7c" },
    { day: 4, label: "Pembibitan rapi (Padi)", videoId: "S8beURw-eiU" },
    { day: 5, label: "Teknologi di lapangan", videoId: "qKRip88-JCc" },
    { day: 6, label: "Jagung: perawatan mudah", videoId: "ANkwRFTCdkU" },
    { day: 7, label: "Tomat: anti jamur (musim hujan)", videoId: "dJSZw---SP0" },
  ],
};

export const learnStories: LearnStory[] = [
  {
    id: "story-petani-milenial-indo-go",
    title: "Petani Milenial Memperkuat Ketahanan Pangan Nasional",
    subtitle: "Ringkasan program petani milenial, dukungan permodalan, dan peran teknologi.",
    type: "Artikel",
    url: "https://indonesia.go.id/kategori/editorial/8801/petani-milenial-memperkuat-ketahanan-pangan-nasional?lang=1",
    tags: ["Petani Milenial", "Kebijakan", "Modal"],
  },
  {
    id: "story-usman-aziz-jamur",
    title: "Usaha Jamur Tiram: Untung Puluhan Juta per Bulan",
    subtitle: "Kisah wirausaha muda (budidaya jamur tiram) + tips menangkap peluang pasar.",
    type: "Artikel",
    url: "https://www.liputan6.com/bisnis/read/4244029/hasilkan-untung-puluhan-juta-petani-milenial-simalungun-ajak-generasi-muda-terjun-ke-dunia-pertanian",
    tags: ["Agribisnis", "Peluang", "Petani Muda"],
  },
];

export const petaniBerdasiTrack: LearnTrack = {
  id: "track-berdasi",
  title: "Petani Berdasi",
  subtitle: "Belajar bertani yang rapi: catat biaya, hitung untung, negosiasi, dan scaling usaha.",
  lessons: [
    {
      id: "lesson-hpp-breakeven",
      title: "HPP & Break-even: biar jual nggak rugi",
      goal: "Paham biaya produksi per kg dan harga impas sebelum menjual.",
      takeaways: [
        "HPP/kg = total biaya produksi ÷ total panen (kg).",
        "Break-even/kg = HPP + (transport + pasca panen)/panen.",
        "Kalau harga pasar < break-even, fokus: tahan jual / cari buyer / turunkan biaya.",
      ],
      practice: [
        "Isi biaya (pupuk/obat/tenaga) minimal 5 transaksi.",
        "Isi panen dan biaya tambahan (transport/pasca panen).",
        "Cek Menu Harga → bandingkan break-even vs prediksi.",
      ],
    },
    {
      id: "lesson-catatan-harian",
      title: "Catatan harian 5 menit",
      goal: "Bikin pencatatan jadi kebiasaan yang ringan.",
      takeaways: ["Catat sekali di lapangan → laporan otomatis.", "Gunakan template transaksi yang berulang (pupuk, semprot, tenaga).", "Pisahkan cash vs hutang."],
      practice: ["Setiap selesai kegiatan, input 1 transaksi (biaya/aktivitas/panen/jual).", "Setiap minggu, kirim ringkasan WA ke kelompok."],
    },
    {
      id: "lesson-negosiasi",
      title: "Negosiasi harga dengan pengepul",
      goal: "Naikkan harga jual tanpa konflik, pakai data dan standar kualitas.",
      takeaways: [
        "Datang dengan data: grade, volume, jadwal panen, dan break-even.",
        "Tawarkan opsi: jual bertahap, grading, atau pengiriman terjadwal.",
        "Catat buyer & potongan (deduction) agar harga bersih jelas.",
      ],
      practice: ["Catat minimal 3 transaksi jual dengan buyer berbeda.", "Bandingkan harga bersih/kg setelah potongan."],
    },
  ],
};
