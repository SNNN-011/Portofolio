import type { Project } from "./projects"

type Story = {
  summary: string
  type: string
  title: string
  overview: string
  tech: string
}

export const STORIES: Record<Project["preview"], Story> = {
  nanomoney: {
    summary: "Pencatat keuangan lewat percakapan.",
    type: "Aplikasi Android",
    title: "Mencatat pengeluaran semudah mengirim pesan.",
    overview: "Mengisi nominal, tanggal, dan kategori satu per satu membuat pencatatan terasa panjang. Di Nano-Money, satu pesan sudah memuat informasi yang dibutuhkan.",
    tech: "Aplikasi Android ini mendukung pemrosesan AI langsung di ponsel. Pengguna bisa mencatat tanpa internet dan menyimpan data keuangan secara lokal dengan enkripsi."
  },
  slang: {
    summary: "Mengubah bahasa sehari-hari menjadi data transaksi.",
    type: "Model bahasa",
    title: "Model kecil untuk membaca bahasa transaksi sehari-hari.",
    overview: "Orang menulis “25rb” dan “5jt” saat mengobrol. Aplikasi keuangan perlu mengubah singkatan itu menjadi nominal yang bisa diolah.",
    tech: "Slang-Ledger adalah model bahasa kecil yang dilatih khusus untuk transaksi berbahasa Indonesia. Ukurannya dirancang agar inferensi dapat berjalan secara lokal di ponsel."
  },
  promptgen: {
    summary: "Dari gambar ke deskripsi dan prompt visual.",
    type: "Aplikasi web",
    title: "Menyusun deskripsi visual dari sebuah gambar.",
    overview: "Menjelaskan suasana foto lewat tulisan perlu lebih dari sekadar menyebut objeknya. Cahaya, latar, dan warna juga menentukan cara gambar itu terbaca.",
    tech: "promptGenWeb memakai Gemini Vision untuk membaca subjek dan suasana foto. Hasil analisis dapat disajikan sebagai deskripsi atau prompt untuk proses kreatif berikutnya."
  },
  verifier: {
    summary: "Memeriksa konsistensi layanan model AI.",
    type: "Alat CLI",
    title: "Memeriksa apakah layanan AI konsisten dengan klaim modelnya.",
    overview: "Nama model yang tampil pada sebuah layanan API menyisakan pertanyaan. Apakah respons layanan itu sesuai dengan kemampuan yang dijanjikan?",
    tech: "Alat baris perintah ini merangkum pemeriksaan infrastruktur dan kemampuan model. Laporannya membantu meninjau konsistensi layanan. Hasil yang konsisten saja belum membuktikan identitas model."
  },
  dishub: {
    summary: "Mengelola pengajuan cuti hingga penerbitan surat.",
    type: "Aplikasi web",
    title: "Satu alur dari pengajuan cuti hingga pembuatan surat.",
    overview: "Permohonan cuti melibatkan tanggal, hitungan hari kerja, persetujuan, dan dokumen resmi. Setiap langkah perlu mudah ditelusuri oleh pegawai.",
    tech: "Aplikasi web menghitung hari kerja dan menampilkan status permohonan. Setelah verifikasi, data pengajuan digunakan untuk menyiapkan dokumen surat dalam format DOCX."
  }
}
