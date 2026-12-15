# BRIEF PRODUKSI — "Blocky World: Rahasia Sinyal Wi-Fi" (versi Cartoon 3D World)

## 0. Yang harus tetap sama
- **Naskah identik, kata per kata.** Jangan tulis ulang, jangan potong, jangan tambah kalimat.
- **Voice-over memakai berkas audio yang sudah ada**, bukan TTS baru:
  `C:\Users\Ryan\OpenBot\Shared\blocky-voiceover-86s.mp3` (sama persis dengan `voice.mp3` proyek lama).
  Salin jadi `public/voice/voice.mp3` di proyek baru. Durasi **86,60 detik**.
- Video **1080x1920, 30 fps, 2.598 frame (86,6 detik)**. Audio narasi tidak diubah, tidak dipotong.
- **Tanpa caption/subtitle**, tanpa teks di layar, tanpa dialog karakter. Satu-satunya tulisan yang boleh muncul: papan kecil "INTEROGASI" (properti) dan papan gaya billboard "SELAMAT" pada beat 22.

## 1. Gaya visual (Cartoon 3D World)
- Karakter **bean-head 2D datar bergaris tinta plum**, mata bulat besar, alis tebal, mulut garis; ditempel di **dunia 3D bergaya cat** (three.js di dalam Remotion).
- Bangunan & benda: permukaan cat tebal, tepi bergaris tinta hitam, sedikit impasto.
- Warna: langit jenuh (biru mint → oranye senja → biru-violet malam), rumah pastel, bayangan violet-biru. Golden hour di beat 1–9, malam neon di beat 18–22.
- **Depth of field** selalu aktif pada shot karakter (f/2–f/5), kamera meluncur halus (glide), **hard cut** tiap kalimat "Jadi …", **hold yang pelan-pelan mendekat** (creep-in), **roll 4–5°**, **flip-shake kecil saat tumbukan** (palu, kaca pecah, trafo meledak).
- Onomatope visual boleh: debu, percikan, asap, riak panas, garis getar suara — semuanya digambar, bukan emoji.

## 2. Karakter & properti
- **Budi**: kaos oranye, topi teal, celana navy, sepatu putih. Ekspresi: deadpan → tekad → panik → deadpan puas.
- **Tetangga**: kaos merah, wajah melotot, muncul di lubang tembok (beat 4) dan jemuran gosong (beat 6).
- **Warga komplek**: 5–7 bean-head kecil, bawa sapu/ember/lilin.
- Properti berurutan (eskalasi): HP dengan ikon Wi-Fi silang merah → palu godam → kaca satu arah berbingkai logam → jemuran + asap → kubah beton raksasa → tiang lampu sorot stadion → awan nyamuk raksasa → katak purba → kaca jendela pecah → panel busa peredam → kabel LAN oranye 100 m → kloset → parabola satelit → tagihan listrik raksasa + trafo meledak → reaktor nuklir mini (menara pendingin berasap, cahaya hijau) → air keran hijau bercahaya.

## 3. Peta beat (detik → narasi → visual → kamera)
| # | detik | narasi (persis) | yang terlihat | kamera |
|---|---|---|---|---|
| 1 | 0,0–3,6 | Kenapa tiap bawa HP ke kamar mandi, sinyal Wi-Fi langsung hilang? | Kamar mandi blok; Budi duduk di kloset, HP di tangan, ikon Wi-Fi silang merah berkedip | glide dari pintu, DOF 4, roll 4° |
| 2 | 3,6–4,7 | Kita benerin. | Close-up wajah Budi, alis turun, tekad | hard cut, creep-in |
| 3 | 4,7–7,2 | Bobol tembok kamar mandi biar sinyalnya tembus. | Palu godam raksasa menghantam dinding; blok beton pecah, debu | shake 0,03, dari samping rendah |
| 4 | 7,2–11,1 | Sinyal lancar, tapi tetangga sebelah bisa lihat kamu lagi nongkrong. | Lubang tembok; tetangga kaos merah melotot; HP Budi 1 bar | dua shot: HP close → lubang tembok |
| 5 | 11,1–14,4 | Jadi pasang kaca satu arah dari ruang interogasi polisi. | Kaca besar berbingkai logam dipasang; papan kecil "INTEROGASI"; Budi menyeka kaca | geser lambat mengikuti kaca |
| 6 | 14,4–19,3 | Privasi aman, tapi pantulan mataharinya malah ngebakar jemuran tetangga sampai gosong. | Berkas cahaya dari kaca menyorot jemuran → api kecil → jemuran gosong, asap; tetangga panik | orbit pelan, DOF 3 |
| 7 | 19,3–22,6 | Jadi bangun kubah beton raksasa nutupin seluruh komplek. | Kubah beton raksasa turun dari langit menutupi perumahan; skyline hilang | wide tinggi, kamera turun bersama kubah |
| 8 | 22,6–24,0 | Nggak ada matahari lagi, | Tepi kubah menutup matahari terakhir, gelap total | close-up langit, fade 3 frame |
| 9 | 24,0–28,4 | tapi seisi komplek malah kena kutukan kegelapan abadi kayak di dalam gua. | Interior kubah: gelap, warga bawa lilin; hanya layar HP menerangi wajah Budi; tetesan air | glide pelan di lorong gelap, DOF 3 |
| 10 | 28,5–32,2 | Jadi pasang lampu sorot stadion seribu watt di setiap sudut gang. | Empat tiang lampu sorot tumbuh di sudut gang, menyala deret; cahaya putih menyilaukan | crane naik cepat, hard cut |
| 11 | 32,2–37,1 | Cahayanya terang benderang, tapi ribuan nyamuk raksasa langsung datang ngumpul bikin konser. | Komplek terang; awan nyamuk raksasa berputar di bawah lampu; warga menutup hidung | wide, lalu push-in ke awan nyamuk |
| 12 | 37,1–40,1 | Jadi sebar katak purba pemakan nyamuk ke jalanan. | Budi menebar katak purba besar dari ember; katak melompat, lidah menangkap nyamuk | low angle, DOF 3 |
| 13 | 40,1–44,6 | Nyamuk habis, tapi suara kodoknya berisik banget sampai kaca jendela pada pecah. | Ribuan kodok berkoak; garis getar suara; kaca jendela retak lalu pecah; Budi menutup telinga | shake, potongan cepat 3 shot |
| 14 | 44,6–48,4 | Jadi pasang peredam suara studio rekaman di seluruh dinding rumah. | Dinding dilapisi busa peredam piramida; Budi menempel panel terakhir | glide menyusur dinding |
| 15 | 48,4–52,1 | Rumah jadi sunyi senyap, tapi sinyalnya ketahan busa peredam lagi. | Budi berteriak tanpa suara (garis getar kosong); HP 0 bar karena busa menyerap sinyal | shot sunyi, tanpa SFX, DOF 2 |
| 16 | 52,1–55,4 | Jadi tarik kabel LAN seratus meter langsung ke dalam kloset. | Kabel oranye digelar dari router, menyelinap lewat pintu, masuk kloset | tracking mengikuti kabel |
| 17 | 55,5–58,8 | Internet ngebut, tapi kabelnya keserimpet kaki tiap mau cebok. | Budi di kloset, HP ngebut; kabel melintang; kaki tersandung, HP terlempar | handheld ringan, shake |
| 18 | 58,8–62,1 | Jadi ganti pakai satelit pribadi di atas atap rumah. | Parabola satelit besar di atap; Budi menyetel; HP 5 bar penuh; langit senja | crane dari bawah atap |
| 19 | 62,1–66,7 | Sinyal penuh lima bar, tapi tagihan listriknya bikin satu kecamatan ikut mati lampu. | Kertas tagihan menjulang setinggi rumah; trafo meledak (kilat biru), satu kecamatan gelap | hard cut ke gelap, flash 2 frame |
| 20 | 66,7–69,8 | Jadi bangun reaktor nuklir mini di halaman belakang. | Menara pendingin kecil berasap, cahaya hijau, pipa, Budi pakai helm kuning | orbit 180° |
| 21 | 69,8–75,2 | Listrik aman, Wi-Fi kencang, tapi air keran kamar mandi malah nyala hijau menyala dalam gelap. | Rumah terang; keran menyala air hijau bercahaya; wajah Budi ikut hijau | push-in ke keran, lalu wajah |
| 22 | 75,2–80,9 | Selamat, sekarang kamu punya pembangkit nuklir dan kubah kegelapan cuma buat buka TikTok pas lagi mules. | Wide epik malam: reaktor + kubah + lampu stadion; Budi jongkok di kloset main TikTok; papan billboard "SELAMAT" | wide statis, creep-in |
| 23 | 80,9–86,5 | Padahal… cukup matiin Wi-Fi terus nyalain paket data lima detik aja, beres! | Semua properti raksasa memudar/naik hilang; Budi di kamar mandi biasa; HP: Wi-Fi dimatikan, paket data 5G menyala lima bar; senyum deadpan; freeze + white flash | hard cut bersih, hold terakhir 1,5 dtk |

## 4. Ritme komedi
- Tiap beat = **aksi → akibat konyol**, dan akibatnya muncul **0–3 frame sebelum kata "tapi"**.
- Kalimat "Jadi …" selalu **hard cut** ke shot baru; kalimat "tapi …" melanjutkan shot itu dengan push-in.
- Eskalasi makin besar dari kiri ke kanan frame (properti makin raksasa). Beat 23 = **reset total** ke kamar mandi kecil, kontras ukuran.

## 5. Suara
- Narasi level acuan (-1 dB), musik -18 dB, SFX -12 dB. Di beat 15 semua SFX berhenti (sunyi), hanya narasi.
- SFX wajib: palu menghantam, blok runtuh, kaca dipasang, api menyala, kubah bergemuruh, lampu menyala "klak", dengung nyamuk, kodok berkoak, kaca pecah, busa ditekan, kabel ditarik, kaki tersandung, satelit berputar, trafo meledak, reaktor berdengung, keran menetes, notifikasi TikTok.
- Musik: pizzicato komedi yang naik terus tiap eskalasi, berhenti di beat 23 lalu satu "ding" ringan.

## 6. Produksi & render
- Semua di dalam kode (Remotion + three.js). Tidak ada footage, tidak ada stok video.
- **Render lewat GitHub Actions** (`workflow_dispatch` di repo proyek), bukan render lokal di laptop.
- Cek bingkai dulu (contact sheet 12–20 bingkai kunci) sebelum render penuh: pastikan kepala tidak terpotong, kamera tidak menembus dinding, properti tidak saling tumpang tindih.
- Hasil: `renders/blocky-rahasia-sinyal-wifi.mp4` (1080x1920, 30 fps, ±86,6 dtk, audio narasi termuat) + `renders/thumb.jpg`.
