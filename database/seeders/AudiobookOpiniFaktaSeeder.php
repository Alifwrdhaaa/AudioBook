<?php

namespace Database\Seeders;

use App\Models\AudiobookChapter;
use App\Models\AudiobookLesson;
use App\Models\AudiobookQuizOption;
use App\Models\AudiobookQuizQuestion;
use App\Models\AudiobookSetting;
use App\Models\User;
use Illuminate\Database\Seeder;

class AudiobookOpiniFaktaSeeder extends Seeder
{
    /**
     * Seed default Teacher account, global settings, and the Grade 5 "Opini dan Fakta" chapter idempotently.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'guru@audiobook.my.id'],
            [
                'name' => 'Maziyah Zainiena',
                'password' => bcrypt('password'),
                'role' => 'teacher',
            ]
        );

        AudiobookSetting::firstOrCreate(
            ['id' => 1],
            [
                'app_title' => 'Petualangan Bahasa',
                'subject_label' => 'Bahasa Indonesia',
                'grade_label' => 'Kelas 5 SD',
                'footer_credit' => 'Bahasa Indonesia • Kelas 5 SD · Maziyah Zainiena',
            ]
        );

        $chapter = AudiobookChapter::updateOrCreate(
            ['slug' => 'opini-dan-fakta'],
            [
                'badge_text' => 'BELAJAR SAMBIL BERMAIN',
                'title' => 'Opini dan Fakta',
                'subtitle' => 'Membedakan Kenyataan dan Pendapat dalam Bacaan',
                'tagline' => 'Yuk bertualang membaca cerita, mendengarkan audio narasi, dan menjadi detektif bahasa yang teliti!',
                'objectives' => [
                    [
                        'number' => '01',
                        'title' => 'Mengenal Pengertian',
                        'description' => 'Memahami perbedaan antara kalimat fakta yang dapat dibuktikan dengan kalimat opini yang berupa pendapat pribadi.',
                        'color' => 'mint',
                    ],
                    [
                        'number' => '02',
                        'title' => 'Menemukan Ciri Penanda',
                        'description' => 'Mengenali kata penanda angka, tanggal, dan tempat pada fakta serta kata sifat atau saran pada opini.',
                        'color' => 'blue',
                    ],
                    [
                        'number' => '03',
                        'title' => 'Berlatih Lewat Bacaan & Kuis',
                        'description' => 'Memilah kalimat fakta dan opini pada teks bacaan, iklan produk, serta menjawab 10 soal kuis seru.',
                        'color' => 'yellow',
                    ],
                ],
                'learning_outcome' => 'Peserta didik Kelas 5 SD (Fase C Kurikulum Merdeka) mampu menyimak, membaca, dan menganalisis informasi dari teks informasional serta membedakan pernyataan fakta yang objektif dari opini yang bersifat subjektif secara tepat.',
                'closing_title' => 'Hebat! Petualangan Bab Ini Selesai',
                'closing_message' => 'Kamu sudah mengenal perbedaan Opini dan Fakta, membaca contoh kalimatnya, dan menaklukkan kuis detektif bahasa. Terus jaga ketelitianmu saat membaca berita atau iklan di sekitarmu!',
                'order_number' => 1,
                'is_published' => true,
            ]
        );

        $lesson1 = AudiobookLesson::updateOrCreate(
            [
                'chapter_id' => $chapter->id,
                'order_number' => 1,
            ],
            [
                'title' => 'Apa Itu Opini dan Fakta?',
                'subtitle' => 'Mengenal dua jenis kalimat yang sering kamu temui di buku dan berita.',
                'content_html' => '<p>Saat membaca buku cerita, koran anak, atau poster di sekolah, kamu akan menemukan dua jenis informasi: <strong>Fakta</strong> dan <strong>Opini</strong>. Mengetahui bedanya membuatmu tidak mudah bingung saat membaca berita.</p><p><strong>Fakta</strong> adalah kenyataan yang benar-benar terjadi dan bisa dibuktikan oleh siapa saja. Sementara itu, <strong>Opini</strong> adalah pendapat, perasaan, atau perkiraan seseorang yang bisa berbeda antar orang.</p>',
                'highlight_title' => 'INGAT!',
                'highlight_body' => 'Fakta bisa dicek kebenarannya dengan angka, tanggal, atau pengamatan langsung. Opini sering memakai kata seperti menurutku, sebaiknya, paling enak, atau sangat indah.',
                'interactive_cards' => [
                    [
                        'type' => 'comparison',
                        'badge' => 'FAKTA',
                        'color' => 'mint',
                        'front' => 'Kenyataan yang Terbukti (Objektif)',
                        'back' => 'Benar-benar terjadi, memiliki data pasti (jam, tanggal, jumlah, nama tempat), dan isinya sama bagi siapa pun yang membacanya.',
                    ],
                    [
                        'type' => 'comparison',
                        'badge' => 'OPINI',
                        'color' => 'blue',
                        'front' => 'Pendapat atau Penilaian (Subjektif)',
                        'back' => 'Berupa gagasan, harapan, saran, atau penilaian pribadi. Pendapat antara satu anak dan anak lain bisa saja berbeda.',
                    ],
                ],
            ]
        );

        AudiobookLesson::updateOrCreate(
            [
                'chapter_id' => $chapter->id,
                'order_number' => 2,
            ],
            [
                'title' => 'Contoh Kalimat Opini dan Fakta',
                'subtitle' => 'Ketuk setiap kartu di bawah untuk melihat apakah kalimatnya Opini atau Fakta.',
                'content_html' => '<p>Perhatikan contoh kalimat yang dekat dengan kegiatanmu di sekolah dan rumah berikut ini. Sebelum mengetuk kartu, cobalah tebak lebih dulu!</p>',
                'highlight_title' => 'INGAT!',
                'highlight_body' => 'Jika kalimat memuat selera ("terenak", "paling seru") atau ajakan ("sebaiknya"), maka kalimat itu termasuk Opini.',
                'interactive_cards' => [
                    [
                        'type' => 'flip',
                        'badge' => 'FAKTA',
                        'color' => 'mint',
                        'front' => 'Indonesia memproklamasikan kemerdekaannya pada tanggal 17 Agustus 1945.',
                        'back' => 'Kalimat Fakta: peristiwa sejarah dengan tanggal resmi yang tercatat dan dapat dibuktikan.',
                    ],
                    [
                        'type' => 'flip',
                        'badge' => 'OPINI',
                        'color' => 'peach',
                        'front' => 'Menurutku, bakso buatan kantin belakang sekolah rasanya paling gurih.',
                        'back' => 'Kalimat Opini: kata "menurutku" dan "paling gurih" adalah penilaian selera pribadi.',
                    ],
                    [
                        'type' => 'flip',
                        'badge' => 'FAKTA',
                        'color' => 'mint',
                        'front' => 'Upacara bendera di SD Nusantara dimulai pukul 07.00 WIB setiap hari Senin.',
                        'back' => 'Kalimat Fakta: jadwal dan jam pelaksanaan dapat diamati dan dicocokkan langsung.',
                    ],
                    [
                        'type' => 'flip',
                        'badge' => 'OPINI',
                        'color' => 'peach',
                        'front' => 'Sebaiknya kita membaca buku cerita selama 15 menit sebelum tidur malam.',
                        'back' => 'Kalimat Opini: memuat kata anjuran atau saran "sebaiknya".',
                    ],
                ],
            ]
        );

        AudiobookLesson::updateOrCreate(
            [
                'chapter_id' => $chapter->id,
                'order_number' => 3,
            ],
            [
                'title' => 'Cara Mengenali Opini dan Fakta',
                'subtitle' => 'Trik cepat memilah fakta dan ajakan iklan dalam bacaan sehari-hari.',
                'content_html' => '<p>Pada iklan produk atau paragraf berita, kalimat fakta dan opini sering ditulis bersebelahan. Gunakan tiga langkah mudah berikut untuk membedakannya:</p><ol><li><strong>Cari data pasti:</strong> Apakah ada ukuran (ml, kg, cm), tanggal, atau nama tempat nyata? Jika ya, itu petunjuk kuat fakta.</li><li><strong>Tandai kata penilaian:</strong> Waspadai kata seperti <em>paling, sangat, terhebat, sebaiknya, mungkin</em>, atau <em>menurut saya</em>.</li><li><strong>Uji kesepakatan:</strong> Apakah semua orang akan melihat hal yang sama? Jika jawabannya tergantung selera, itu adalah opini.</li></ol>',
                'highlight_title' => 'INGAT!',
                'highlight_body' => 'Pada kemasan minuman tertulis "Isi bersih 250 ml" (Fakta), lalu di bawahnya tertulis "Rasanya paling segar sepanjang hari!" (Opini promosi).',
                'interactive_cards' => [
                    [
                        'type' => 'flip',
                        'badge' => 'FAKTA',
                        'color' => 'blue',
                        'front' => 'Susu Murni Bukit Hijau dikemas dalam botol berukuran 250 mililiter.',
                        'back' => 'Fakta produk: volume 250 mililiter dapat diukur secara nyata.',
                    ],
                    [
                        'type' => 'flip',
                        'badge' => 'OPINI',
                        'color' => 'yellow',
                        'front' => 'Minum susu ini dijamin membuat harimu terasa paling ceria!',
                        'back' => 'Opini iklan: ungkapan pujian untuk menarik minat pembeli.',
                    ],
                ],
            ]
        );

        $questions = [
            [
                'text' => 'Indonesia merdeka pada tanggal 17 Agustus 1945.',
                'answer' => 'FAKTA',
                'explanation' => 'Tanggal proklamasi kemerdekaan Indonesia adalah peristiwa sejarah nyata yang dapat dibuktikan.',
            ],
            [
                'text' => 'Menurutku, pelajaran Bahasa Indonesia adalah pelajaran paling menyenangkan.',
                'answer' => 'OPINI',
                'explanation' => 'Menggunakan kata "Menurutku" dan penilaian pribadi "paling menyenangkan".',
            ],
            [
                'text' => 'Matahari terbit di sebelah timur dan terbenam di sebelah barat.',
                'answer' => 'FAKTA',
                'explanation' => 'Peristiwa alam yang terjadi setiap hari dan dapat diamati semua orang.',
            ],
            [
                'text' => 'Sebaiknya siswa membawa botol minum sendiri agar mengurangi sampah plastik.',
                'answer' => 'OPINI',
                'explanation' => 'Berupa saran atau anjuran yang ditandai dengan kata "Sebaiknya".',
            ],
            [
                'text' => 'Perpustakaan sekolah memiliki 450 buku cerita bergambar di lantai satu.',
                'answer' => 'FAKTA',
                'explanation' => 'Jumlah 450 buku dan lokasinya di lantai satu dapat dihitung serta dicek langsung.',
            ],
            [
                'text' => 'Nasi goreng buatan Ibu rasanya paling lezat di seluruh dunia.',
                'answer' => 'OPINI',
                'explanation' => 'Penilaian rasa "paling lezat" bergantung pada selera masing-masing orang.',
            ],
            [
                'text' => 'Gunung Semeru berada di Pulau Jawa dengan ketinggian 3.676 meter di atas permukaan laut.',
                'answer' => 'FAKTA',
                'explanation' => 'Lokasi geografis dan ukuran ketinggian 3.676 mdpl merupakan data ilmiah terukur.',
            ],
            [
                'text' => 'Liburan ke pantai jauh lebih seru dibandingkan mendaki bukit.',
                'answer' => 'OPINI',
                'explanation' => 'Rasa "lebih seru" adalah pendapat pribadi yang bisa berbeda antar teman.',
            ],
            [
                'text' => 'Isi bersih kemasan susu kotak tersebut adalah 250 mililiter.',
                'answer' => 'FAKTA',
                'explanation' => 'Takaran 250 mililiter adalah data ukuran nyata pada kemasan.',
            ],
            [
                'text' => 'Sepatu olahraga berwarna merah ini terlihat sangat keren dipakai ke sekolah.',
                'answer' => 'OPINI',
                'explanation' => 'Penilaian "sangat keren" merupakan pandangan estetika pribadi.',
            ],
        ];

        foreach ($questions as $idx => $item) {
            $order = $idx + 1;
            $question = AudiobookQuizQuestion::updateOrCreate(
                [
                    'chapter_id' => $chapter->id,
                    'order_number' => $order,
                ],
                [
                    'question_text' => $item['text'],
                    'explanation' => $item['explanation'],
                ]
            );

            $question->options()->delete();

            AudiobookQuizOption::create([
                'question_id' => $question->id,
                'option_text' => 'OPINI',
                'color_key' => 'coral',
                'is_correct' => $item['answer'] === 'OPINI',
                'order_number' => 1,
            ]);

            AudiobookQuizOption::create([
                'question_id' => $question->id,
                'option_text' => 'FAKTA',
                'color_key' => 'blue',
                'is_correct' => $item['answer'] === 'FAKTA',
                'order_number' => 2,
            ]);
        }
    }
}

