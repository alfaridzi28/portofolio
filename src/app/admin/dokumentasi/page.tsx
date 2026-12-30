import { superadmin } from '@/lib/superadmin'
import { OwnerPage } from '@/studio/OwnerNav'
import Guide from '@/studio/Guide'
export const dynamic = 'force-dynamic'
const chapters = [
  [
    'Masuk dan pasang OTP',
    'Buka tautan undangan di email. Tempel kode sekali pakai, buat sandi unik, lalu pindai QR dengan aplikasi Authenticator. Di ponsel yang sama, pilih Kunci manual. Masukkan enam digit yang sedang berlaku.',
    'Untuk kunjungan berikutnya, gunakan email, sandi, lalu OTP. Buka Akun untuk mengganti sandi. Pasangkan perangkat lain lewat Konten → Perangkat cadangan sebelum berganti ponsel. Jangan bagikan QR, kunci, kode undangan, atau OTP.',
  ],
  [
    'Lamaran pribadi',
    'Buka Lamaran setelah login dan OTP. Cari nama perusahaan, posisi, email atau nomor penelepon. Nomor lokal 08 dan +62 sama-sama bisa dicari. Kontak umum terpisah dari nomor rekrutmen. Periksa sumber sebelum membagikan dokumen.',
    'Buka Detail untuk melihat profil perusahaan, kecocokan, persiapan, bukti dan riwayat status. Ubah untuk mencatat nama, nomor dan waktu wawancara dalam WIB. Saat mendapat kontak baru, simpan sumbernya di catatan. Tandai Gagal kirim jika email dikembalikan.',
    'Tambah atau Ubah hanya menyimpan catatan. Pengiriman lamaran dilakukan terpisah. Arsip menyembunyikan entri dari daftar aktif. Tanggal tindak lanjut hanya pengingat di sini. Balasan Gmail dan WhatsApp tidak masuk otomatis. Data tidak ikut Terbitkan.',
  ],
  [
    'Menyunting dan menerbitkan',
    'Di Konten, pilih Profil & tampilan untuk mengubah nama, teks, foto, bahasa pemrograman, animasi, judul SEO, dan deskripsi. Lengkapi kolom Inggris bila diperlukan. Teks utama dipakai jika terjemahan kosong.',
    'Simpan menyimpan draf. Tunggu status Draf tersimpan sebelum pindah menu superadmin. Pilih Pratinjau untuk memeriksa hasil, lalu Terbitkan dan konfirmasi. Semua item aktif ikut terbit. Item Draf dan Arsip tidak ditampilkan.',
    'Setelah terbit, periksa beranda di jendela privat. Bila penyegaran tertunda, buka ulang setelah sekitar satu menit. Jika ada konflik versi, salin perubahan yang belum tersimpan lalu muat ulang sebelum menyunting lagi.',
  ],
  [
    'Menu dan urutan bagian',
    'Susunan halaman mengatur urutan membaca. Menu desktop dan Menu ponsel mengatur pintasan. Seret pegangan atau gunakan tombol panah. Periksa Urutan saat terbit sebelum menyimpan.',
    'Menu ponsel yang kosong mengikuti menu desktop. Jika pintasan hilang, periksa apakah bagian tujuan aktif dan memiliki konten terbit. Gunakan Blok & contoh AI untuk menambah cerita pada bagian pilihan.',
  ],
  [
    'Pengalaman, laptop, dan AI',
    'Di Pengalaman, masukkan perusahaan, jabatan, tanggal, dan hasil kerja. Biarkan tanggal akhir kosong untuk pekerjaan yang masih berjalan. Pisahkan tanggung jawab per baris.',
    'Di Keahlian, periksa nama dan kategori. Di Komponen laptop, gunakan nama keahlian yang sama sebagai tag, dipisahkan koma. Uji Bongkar laptop, buka detail, tutup, lalu gulir ke bagian berikutnya.',
    'Mainkan tur di beranda mengikuti urutan Komponen laptop. Ubah judul, label dan deskripsi tiap komponen di sana. Buat deskripsi singkat agar nyaman dibaca saat tur berjalan. Di Profil & tampilan, pilih auto untuk 3D, flat untuk ilustrasi ringan, atau off untuk tur manual. Pengaturan gerak terbatas perangkat tetap diutamakan.',
    'Seret laptop ke samping untuk mengubah sudut. Pilih garis di kontrol tur untuk melompat ke komponen tertentu. Lihat teknologi membuka bagian Keahlian dengan komponen itu terpilih. Pada kartu Pengalaman, tag berpanah membuka detail keahlian dengan nama yang sama.',
    'Di Alat AI, ceritakan cara Anda memakai Codex dan Gemini untuk vibe coding. Pilih Codex untuk membuka tahap Kode atau Gemini untuk membuka tahap Uji. Mainkan simulasi memulai contoh dari kebutuhan awal.',
    'Di simulasi menu Karya, tekan putar atau pilih tahap, kemudian coba sakelar Terbitkan contoh. Tahap Debugging menunjukkan cara memperbaiki menu yang muncul terlalu dini. Simulasi ini hanya berlangsung di layar pengunjung dan tidak mengubah draf atau terbitan.',
    'Gunakan Alat AI untuk Codex dan Gemini, Tahapan AI untuk alur kerja, lalu Blok & contoh AI untuk menghubungkan alat dengan tahap. Tandai materi ilustratif sebagai contoh.',
  ],
  [
    'Karya dan berkas',
    'Buat draf terpisah untuk website perusahaan, portal karier, dan QGate. Tulis masalah, peran, solusi, dan hasil yang bisa dibagikan. Kosongkan alamat repositori dan demo sampai tersedia untuk umum.',
    'Isi URL HTTPS untuk demo dan GitHub setelah siap. Unggah tangkapan layar PNG, JPEG, atau WebP beserta teks alternatif. CV PDF ada di Profil & tampilan. Maksimal 3 MB per berkas. Singkirkan data internal dari gambar dan dokumen.',
    'Pilih Aktif saat diterbitkan, periksa pratinjau, lalu terbitkan. Karya akan muncul setelah ada konten aktif.',
  ],
  [
    'Urungkan dan pulihkan',
    'Urungkan membatalkan penyuntingan terakhir selama sesi. Untuk memulihkan terbitan lama, simpan salinan perubahan yang masih dibutuhkan sebelum membuka Riwayat.',
    'Pilih versi yang diinginkan. Pemulihan mengganti seluruh draf. Periksa pratinjau lalu terbitkan untuk mengganti halaman publik. Mengarsipkan item tidak menghapus versi terdahulu.',
  ],
  [
    'Membaca trafik',
    'Browser unik menghitung ID acak yang menyetujui statistik. Memuat ulang memulai kunjungan baru. Menghapus data browser atau beralih perangkat dapat menambah hitungan. Angka ini perkiraan dan tidak memverifikasi identitas.',
    'Setiap bagian dicatat setelah terlihat sekitar 0,7 detik, maksimal 25 catatan per kunjungan. Alur menunjukkan perpindahan antarbagiannya. Rentang 1, 7, atau 30 hari mengikuti WIB. Tekan Muat ulang untuk hasil terkini.',
    'Nama panggilan memerlukan izin terpisah dan hanya berlaku untuk kunjungan itu. Pengunjung bisa menolak lewat Privasi statistik di kaki halaman. Laporan dibatasi 30 hari dan pembersihan database berjalan setiap jam. Jangan menyebarkan daftar nama.',
  ],
  [
    'Koneksi dan cache',
    'Panel Koneksi mengunduh sampel 256 KiB setiap dua menit selama tab terlihat. Respons mengukur waktu hingga header diterima. Angka Mbps mencakup waktu aplikasi memeriksa akses, sehingga hasil dapat berbeda dari paket ISP.',
    'Jeda otomatis untuk menghemat kuota. Tes sekarang menjalankan satu tes. Hasil dibatasi delapan dan hilang saat meninggalkan panel. Bersihkan cache PWA menghapus salinan offline di perangkat ini. Buka ulang beranda saat online untuk mengisinya kembali.',
  ],
  [
    'Pemeriksaan keamanan',
    'Publik dapat membaca versi terbit dan media yang dirujuk. Perubahan konten, riwayat, trafik, dokumentasi dan pengukuran memerlukan akun pemilik dengan OTP. Izin tulis pada profil, pengalaman, pendidikan dan keahlian lama juga dibatasi.',
    'Cek berkala dari jendela privat. Buka dashboard, dokumentasi, trafik, koneksi dan akun. Semuanya harus kembali ke login. Setelah masuk, periksa bahwa draf tidak terlihat di jendela privat. Keluar lewat Konten → Keluar.',
    'Pada pemeriksaan 15 Desember 2026, Supabase masih menandai perlindungan sandi bocor belum aktif. Tinjau pengaturan keamanan Auth dan ketersediaannya pada paket proyek.',
  ],
  [
    'Jika akses terputus',
    'Jika OTP ditolak, sinkronkan waktu perangkat dan tunggu kode baru. Gunakan perangkat cadangan bila ponsel hilang. Jika semua perangkat hilang, pemilik proyek perlu memverifikasi akun melalui Supabase Authentication dan memulihkan faktor yang hilang.',
    'Undangan hanya berlaku sekali. Jika sudah pernah membuat sandi, gunakan login biasa. Jika undangan kedaluwarsa sebelum aktivasi, minta undangan baru. Jangan menonaktifkan kebijakan akses database untuk mengatasi kendala login.',
  ],
]
export default async function Documentation() {
  await superadmin()
  return (
    <OwnerPage
      page="dokumentasi"
      title="Panduan Studio"
      description="Pilih bab atau cari topik. Saat mencetak, hanya bab yang cocok dengan pencarian yang akan disertakan."
    >
      <Guide chapters={chapters} />
    </OwnerPage>
  )
}
