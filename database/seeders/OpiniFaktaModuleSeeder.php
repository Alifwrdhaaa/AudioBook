<?php

namespace Database\Seeders;

use App\Models\Chapter;
use App\Models\MasterSubject;
use App\Models\Material;
use App\Models\Quiz;
use App\Models\QuizOption;
use App\Models\QuizQuestion;
use App\Models\Schedule;
use App\Models\SchoolClass;
use App\Models\Student;
use App\Models\SubChapter;
use App\Models\Subject;
use App\Models\User;
use Illuminate\Database\Seeder;

class OpiniFaktaModuleSeeder extends Seeder
{
    /**
     * Run the idempotent seeder for the Grade 5 Bahasa Indonesia "Opini dan Fakta" module.
     */
    public function run(): void
    {
        $teacher = User::firstOrCreate(
            ['email' => 'guru.bahasa@audiobook.my.id'],
            [
                'name' => 'Ibu Ratna Sari, S.Pd.',
                'password' => bcrypt('password'),
                'role' => 'teacher',
                'subject' => 'Bahasa Indonesia',
                'gender' => 'Perempuan',
                'status' => 'Aktif',
            ]
        );

        MasterSubject::firstOrCreate(['name' => 'Bahasa Indonesia']);

        $schoolClass = SchoolClass::firstOrCreate(
            ['name' => 'Kelas 5 SD'],
            ['max_students' => 40]
        );

        // Required so StudentAuthController::showLogin displays Kelas 5 SD
        $schoolClass->teachers()->syncWithoutDetaching([$teacher->id]);

        $subject = Subject::firstOrCreate(
            [
                'name' => 'Bahasa Indonesia',
                'school_class_id' => $schoolClass->id,
            ],
            [
                'teacher_id' => $teacher->id,
            ]
        );

        foreach (['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'] as $day) {
            Schedule::firstOrCreate(
                [
                    'school_class_id' => $schoolClass->id,
                    'subject_id' => $subject->id,
                    'day_of_week' => $day,
                ],
                [
                    'start_time' => '08:00:00',
                    'end_time' => '09:30:00',
                ]
            );
        }

        Student::firstOrCreate(
            ['student_code' => 'KELAS5SD-01'],
            [
                'name' => 'Bima Pratama',
                'class_id' => $schoolClass->id,
                'attendance_number' => '1',
                'xp' => 120,
                'level' => 2,
                'streak' => 3,
            ]
        );

        $objectives = [
            [
                'number' => '01',
                'title' => 'Mengenali Ciri Fakta dan Opini',
                'description' => 'Membedakan pernyataan yang dapat dibuktikan kebenarannya (fakta) dengan pendapat pribadi (opini).',
            ],
            [
                'number' => '02',
                'title' => 'Menemukan Kata Penanda di Kalimat',
                'description' => 'Mengidentifikasi angka, tanggal, dan nama tempat pada fakta serta kata sifat penilaian pada opini.',
            ],
            [
                'number' => '03',
                'title' => 'Membedah Paragraf Cerita dan Iklan',
                'description' => 'Memilah mana kalimat fakta dan mana kalimat ajakan opini pada bacaan serta kemasan produk.',
            ],
            [
                'number' => '04',
                'title' => 'Menulis Kalimat Secara Tepat',
                'description' => 'Berlatih menyusun informasi yang jelas dan jujur berdasarkan pengamatan di lingkungan sekolah.',
            ],
        ];

        $outcomes = [
            [
                'number' => '01',
                'element' => 'Menyimak',
                'title' => 'Menangkap Informasi Audio',
                'description' => 'Peserta didik mampu menyimak narasi teks informasional dan memisahkan pernyataan nyata dari pendapat.',
            ],
            [
                'number' => '02',
                'element' => 'Membaca dan Memirsa',
                'title' => 'Menilai Informasi Teks dan Iklan',
                'description' => 'Peserta didik mampu menemukan informasi faktual serta mengenali kalimat persuasif pada paragraf dan iklan.',
            ],
            [
                'number' => '03',
                'element' => 'Berbicara dan Menulis',
                'title' => 'Menyampaikan Pendapat yang Santun',
                'description' => 'Peserta didik mampu mempresentasikan hasil temuan fakta dan opini secara runtut di depan kelas.',
            ],
        ];

        $chapter = Chapter::updateOrCreate(
            ['slug' => 'opini-dan-fakta-kelas-5'],
            [
                'subject_id' => $subject->id,
                'title' => 'Opini dan Fakta dalam Teks Bacaan',
                'description' => 'Belajar membedakan kenyataan yang bisa dibuktikan dan pendapat pribadi lewat cerita sekolah serta iklan produk sehari-hari.',
                'learning_objectives' => $objectives,
                'learning_outcomes' => $outcomes,
                'order_number' => 1,
                'is_published' => true,
            ]
        );

        $sub1 = SubChapter::updateOrCreate(
            [
                'chapter_id' => $chapter->id,
                'title' => 'Membedakan Kalimat Fakta dan Opini',
            ],
            ['order_number' => 1]
        );

        $sub2 = SubChapter::updateOrCreate(
            [
                'chapter_id' => $chapter->id,
                'title' => 'Fakta dan Opini dalam Paragraf serta Iklan',
            ],
            ['order_number' => 2]
        );

        $interactiveMat1 = [
            'kind' => 'comparison_and_flip',
            'narration_script' => 'Bagian satu: Ciri-ciri dan contoh kalimat fakta serta opini. Fakta adalah hal atau peristiwa yang benar-benar terjadi dan dapat dibuktikan kebenarannya. Contohnya, Bendera Merah Putih dikibarkan setiap hari Senin di halaman sekolah. Sementara itu, opini adalah pendapat atau perasaan seseorang yang bisa berbeda antar orang. Contohnya, menurutku, suasana upacara pagi ini terasa sangat sejuk.',
            'comparison' => [
                'fakta' => [
                    'title' => 'Kalimat Fakta',
                    'subtitle' => 'Kenyataan yang Terbukti',
                    'points' => [
                        'Benar-benar terjadi dan dapat dibuktikan secara nyata.',
                        'Sering memuat data pasti seperti tanggal, angka, jam, atau nama tempat.',
                        'Isinya sama bagi siapa saja yang membacanya (objektif).',
                    ],
                ],
                'opini' => [
                    'title' => 'Kalimat Opini',
                    'subtitle' => 'Pendapat atau Penilaian Pribadi',
                    'points' => [
                        'Berupa gagasan, saran, harapan, atau perasaan seseorang.',
                        'Sering memakai kata seperti menurutku, sebaiknya, paling enak, atau sangat indah.',
                        'Pendapat setiap orang bisa berbeda-beda (subjektif).',
                    ],
                ],
            ],
            'flip_cards' => [
                [
                    'id' => 'fc-1',
                    'sentence' => 'Indonesia memproklamasikan kemerdekaannya pada tanggal 17 Agustus 1945.',
                    'type' => 'fakta',
                    'label' => 'Kalimat Fakta',
                    'reason' => 'Peristiwa sejarah dengan tanggal yang tercatat resmi dan dapat dibuktikan kebenarannya.',
                ],
                [
                    'id' => 'fc-2',
                    'sentence' => 'Menurutku, mata pelajaran Bahasa Indonesia lebih menyenangkan daripada Matematika.',
                    'type' => 'opini',
                    'label' => 'Kalimat Opini',
                    'reason' => 'Terdapat kata penanda pendapat pribadi "Menurutku" dan penilaian "lebih menyenangkan".',
                ],
                [
                    'id' => 'fc-3',
                    'sentence' => 'Perpustakaan SD Nusantara memiliki 450 buku cerita bergambar di rak lantai satu.',
                    'type' => 'fakta',
                    'label' => 'Kalimat Fakta',
                    'reason' => 'Jumlah 450 buku bisa dihitung dan diperiksa langsung di rak perpustakaan.',
                ],
                [
                    'id' => 'fc-4',
                    'sentence' => 'Sebaiknya siswa membawa botol minum sendiri agar lingkungan sekolah bersih.',
                    'type' => 'opini',
                    'label' => 'Kalimat Opini',
                    'reason' => 'Memuat kata saran "Sebaiknya" yang merupakan usulan atau pendapat.',
                ],
                [
                    'id' => 'fc-5',
                    'sentence' => 'Matahari terbit dari arah timur pada pagi hari dan terbenam di arah barat.',
                    'type' => 'fakta',
                    'label' => 'Kalimat Fakta',
                    'reason' => 'Kenyataan alam yang selalu terjadi dan dapat diamati semua orang.',
                ],
                [
                    'id' => 'fc-6',
                    'sentence' => 'Bakso buatan kantin belakang sekolah rasanya paling gurih di seluruh kota.',
                    'type' => 'opini',
                    'label' => 'Kalimat Opini',
                    'reason' => 'Penilaian rasa "paling gurih" bergantung pada selera masing-masing orang.',
                ],
            ],
        ];

        $htmlMat1 = '<p>Dalam teks bacaan sehari-hari, kita sering menemukan dua jenis kalimat: <strong>fakta</strong> dan <strong>opini</strong>. Memahami perbedaan keduanya membantu kita menjadi pembaca yang teliti.</p>'
            . '<p>Gunakan kartu perbandingan dan kartu balik di bawah ini untuk menguji pemahamanmu pada setiap contoh kalimat.</p>'
            . '<script type="application/json" data-storybook-interactive>'
            . json_encode($interactiveMat1, JSON_UNESCAPED_UNICODE)
            . '</script>';

        Material::updateOrCreate(
            [
                'sub_chapter_id' => $sub1->id,
                'title' => 'Ciri-Ciri dan Contoh Kalimat Fakta vs. Opini',
            ],
            [
                'order_number' => 1,
                'content' => $htmlMat1,
            ]
        );

        $interactiveMat2 = [
            'kind' => 'highlighted_passages',
            'narration_script' => 'Bagian dua: Membedah paragraf cerita. Dengarkan bacaan berikut. Pada hari Sabtu, 14 September, siswa kelas lima berkunjung ke Kebun Raya Bogor. Kebun raya tersebut terletak di Kota Bogor dan memiliki luas sekitar 87 hektare. Menurut Raka, berjalan di bawah pepohonan rindang terasa sangat menenangkan. Beberapa siswa berpendapat bahwa bunga bangkai adalah tanaman paling unik di sana.',
            'passages' => [
                [
                    'id' => 'p-1',
                    'title' => 'Kunjungan Kelas 5 ke Kebun Raya Bogor',
                    'sentences' => [
                        [
                            'id' => 's-1',
                            'text' => 'Pada hari Sabtu, 14 September, siswa kelas 5 berkunjung ke Kebun Raya Bogor.',
                            'type' => 'fakta',
                            'reason' => 'Menyebutkan hari, tanggal, peserta, dan lokasi kunjungan yang nyata.',
                        ],
                        [
                            'id' => 's-2',
                            'text' => 'Kebun raya tersebut terletak di Kota Bogor dan memiliki luas sekitar 87 hektare.',
                            'type' => 'fakta',
                            'reason' => 'Letak geografis di Kota Bogor serta ukuran luas 87 hektare dapat diukur dan dicek.',
                        ],
                        [
                            'id' => 's-3',
                            'text' => 'Menurut Raka, berjalan di bawah pepohonan rindang terasa sangat menenangkan.',
                            'type' => 'opini',
                            'reason' => 'Memuat perasaan pribadi Raka ("terasa sangat menenangkan").',
                        ],
                        [
                            'id' => 's-4',
                            'text' => 'Beberapa siswa berpendapat bahwa bunga bangkai adalah tanaman paling unik di sana.',
                            'type' => 'opini',
                            'reason' => 'Menggunakan kata "berpendapat" dan penilaian "paling unik".',
                        ],
                    ],
                ],
                [
                    'id' => 'p-2',
                    'title' => 'Bekal Sehat Buatan Ibu',
                    'sentences' => [
                        [
                            'id' => 's-5',
                            'text' => 'Setiap pagi pukul 06.00, Ibu menyiapkan kotak bekal berisi nasi, telur dadar, dan potongan wortel.',
                            'type' => 'fakta',
                            'reason' => 'Waktu pukul 06.00 dan daftar isi bekal adalah kejadian yang benar-benar ada.',
                        ],
                        [
                            'id' => 's-6',
                            'text' => 'Telur dadar buatan Ibu merupakan lauk terenak untuk sarapan sebelum berangkat sekolah.',
                            'type' => 'opini',
                            'reason' => 'Kata "terenak" adalah penilaian selera yang bisa berbeda bagi anak lain.',
                        ],
                        [
                            'id' => 's-7',
                            'text' => 'Kotak bekal milik Sari berwarna biru muda dan berkapasitas 600 mililiter.',
                            'type' => 'fakta',
                            'reason' => 'Warna biru muda dan kapasitas 600 mililiter dapat diamati langsung.',
                        ],
                    ],
                ],
            ],
        ];

        $htmlMat2 = '<p>Satu paragraf cerita biasanya memadukan kalimat fakta dan kalimat opini secara bergantian. Ketuk setiap kalimat di bawah ini untuk melihat alasan mengapa kalimat tersebut termasuk fakta atau opini.</p>'
            . '<script type="application/json" data-storybook-interactive>'
            . json_encode($interactiveMat2, JSON_UNESCAPED_UNICODE)
            . '</script>';

        Material::updateOrCreate(
            [
                'sub_chapter_id' => $sub2->id,
                'title' => 'Membedah Paragraf Cerita',
            ],
            [
                'order_number' => 1,
                'content' => $htmlMat2,
            ]
        );

        $interactiveMat3 = [
            'kind' => 'product_ads',
            'narration_script' => 'Bagian tiga: Jeli membaca iklan. Pada iklan produk, pembuat iklan menuliskan fakta seperti berat bersih, komposisi bahan, dan tanggal kedaluwarsa. Namun, mereka juga menyelipkan kalimat opini berupa pujian seperti rasa paling segar atau sepatu paling nyaman agar pembeli tertarik.',
            'ads' => [
                [
                    'id' => 'ad-1',
                    'brand' => 'Susu Murni Bukit Hijau',
                    'category' => 'Kemasan Minuman',
                    'lines' => [
                        [
                            'text' => 'Isi bersih: 250 ml dengan kandungan kalsium 200 mg per kotak.',
                            'type' => 'fakta',
                            'reason' => 'Ukuran isi bersih 250 ml dan kandungan 200 mg dapat diuji di laboratorium.',
                        ],
                        [
                            'text' => 'Rasanya paling lezat dan dijamin membuat pagi harimu makin ceria!',
                            'type' => 'opini',
                            'reason' => 'Ungkapan pujian promosi ("paling lezat", "dijamin makin ceria") untuk menarik pembeli.',
                        ],
                        [
                            'text' => 'Diproduksi oleh PT Segar Nusantara di Bandung sejak tahun 2018.',
                            'type' => 'fakta',
                            'reason' => 'Nama produsen, kota produksi, dan tahun berdiri merupakan data nyata.',
                        ],
                    ],
                ],
                [
                    'id' => 'ad-2',
                    'brand' => 'Sepatu Sekolah Langkah Gesit',
                    'category' => 'Perlengkapan Sekolah',
                    'lines' => [
                        [
                            'text' => 'Tersedia dalam ukuran 32 hingga 40 dengan sol karet antiselip.',
                            'type' => 'fakta',
                            'reason' => 'Rentang ukuran 32 sampai 40 serta bahan sol karet dapat dilihat pada produk fisik.',
                        ],
                        [
                            'text' => 'Sepatu paling keren yang wajib dimiliki semua juara olahraga!',
                            'type' => 'opini',
                            'reason' => 'Kata "paling keren" dan "wajib dimiliki" bersifat ajakan subjektif.',
                        ],
                    ],
                ],
            ],
        ];

        $htmlMat3 = '<p>Saat membaca poster atau iklan produk, kita harus pandai memilah informasi. Iklan selalu menggabungkan <strong>data fakta produk</strong> dengan <strong>kalimat promosi (opini)</strong>.</p>'
            . '<script type="application/json" data-storybook-interactive>'
            . json_encode($interactiveMat3, JSON_UNESCAPED_UNICODE)
            . '</script>';

        Material::updateOrCreate(
            [
                'sub_chapter_id' => $sub2->id,
                'title' => 'Jeli Membaca Iklan: Mana Fakta, Mana Ajakan Opini?',
            ],
            [
                'order_number' => 2,
                'content' => $htmlMat3,
            ]
        );

        $quiz = Quiz::updateOrCreate(
            [
                'sub_chapter_id' => $sub2->id,
                'title' => 'Kuis Seru: Detektif Fakta dan Opini',
            ],
            [
                'passing_score' => 70,
                'max_attempt' => 5,
                'is_random_questions' => false,
                'is_random_answers' => false,
                'is_published' => true,
            ]
        );

        $questionsData = [
            [
                'question' => 'Manakah di bawah ini yang merupakan kalimat FAKTA?',
                'question_type' => 'multiple_choice',
                'explanation' => 'Indonesia terdiri dari ribuan pulau yang tercatat secara geografis dan memiliki ibu kota negara, sehingga dapat dibuktikan kebenarannya.',
                'options' => [
                    ['text' => 'Menurutku, liburan ke pantai jauh lebih seru daripada ke gunung.', 'correct' => false],
                    ['text' => 'Upacara bendera di SD Harapan dimulai pukul 07.00 WIB setiap Senin.', 'correct' => true],
                    ['text' => 'Sebaiknya semua siswa membaca buku cerita sebelum tidur.', 'correct' => false],
                    ['text' => 'Jus alpukat di warung itu adalah minuman paling nikmat.', 'correct' => false],
                ],
            ],
            [
                'question' => 'Perhatikan kalimat berikut: "Sebaiknya kita membawa payung karena langit mulai mendung." Mengapa kalimat tersebut termasuk OPINI?',
                'question_type' => 'multiple_choice',
                'explanation' => 'Kata "Sebaiknya" merupakan saran atau anjuran pribadi penulis yang belum tentu dipilih oleh semua orang.',
                'options' => [
                    ['text' => 'Karena terdapat kata saran "Sebaiknya".', 'correct' => true],
                    ['text' => 'Karena menyebutkan waktu kejadian dengan angka.', 'correct' => false],
                    ['text' => 'Karena kata payung adalah benda nyata.', 'correct' => false],
                    ['text' => 'Karena langit mendung tidak pernah terlihat.', 'correct' => false],
                ],
            ],
            [
                'question' => 'Pada kemasan minuman tertulis: (1) Berat bersih 250 ml, (2) Terbuat dari susu sapi segar, (3) Rasanya paling lezat sepanjang masa. Manakah bagian yang merupakan OPINI iklan?',
                'question_type' => 'multiple_choice',
                'explanation' => 'Pernyataan "paling lezat sepanjang masa" adalah penilaian rasa dan rayuan promosi yang bergantung pada selera masing-masing pembeli.',
                'options' => [
                    ['text' => 'Berat bersih 250 ml', 'correct' => false],
                    ['text' => 'Terbuat dari susu sapi segar', 'correct' => false],
                    ['text' => 'Rasanya paling lezat sepanjang masa', 'correct' => true],
                    ['text' => 'Semua pernyataan adalah fakta', 'correct' => false],
                ],
            ],
            [
                'question' => 'Kalimat "Gunung Semeru merupakan gunung tertinggi di Pulau Jawa dengan ketinggian 3.676 meter di atas permukaan laut" termasuk kalimat fakta.',
                'question_type' => 'true_false',
                'explanation' => 'Benar. Data ketinggian 3.676 mdpl dan letaknya di Pulau Jawa dapat diukur dan dibuktikan secara ilmiah.',
                'options' => [
                    ['text' => 'Benar', 'correct' => true],
                    ['text' => 'Salah', 'correct' => false],
                ],
            ],
            [
                'question' => 'Kalimat "Rumah adat Toraja terlihat sangat indah dan mengagumkan" termasuk kalimat fakta karena semua orang pasti sependapat.',
                'question_type' => 'true_false',
                'explanation' => 'Salah. Kata "sangat indah" dan "mengagumkan" merupakan penilaian pribadi atau opini, bukan data yang bisa diukur.',
                'options' => [
                    ['text' => 'Benar', 'correct' => false],
                    ['text' => 'Salah', 'correct' => true],
                ],
            ],
            [
                'question' => 'Ciri utama yang paling membedakan kalimat fakta dari kalimat opini adalah...',
                'question_type' => 'multiple_choice',
                'explanation' => 'Fakta selalu bersandar pada kenyataan yang dapat dibuktikan atau diverifikasi, sedangkan opini berasal dari pikiran atau perasaan seseorang.',
                'options' => [
                    ['text' => 'Fakta selalu ditulis dengan huruf kapital semua', 'correct' => false],
                    ['text' => 'Fakta selalu memuat tanda seru di akhir kalimat', 'correct' => false],
                    ['text' => 'Fakta dapat dibuktikan kebenarannya secara nyata', 'correct' => true],
                    ['text' => 'Fakta selalu lebih panjang daripada kalimat opini', 'correct' => false],
                ],
            ],
        ];

        foreach ($questionsData as $item) {
            $question = QuizQuestion::updateOrCreate(
                [
                    'quiz_id' => $quiz->id,
                    'question' => $item['question'],
                ],
                [
                    'question_type' => $item['question_type'],
                    'explanation' => $item['explanation'],
                ]
            );

            // Sync options cleanly only if options count differs or newly created
            if ($question->options()->count() === 0) {
                foreach ($item['options'] as $opt) {
                    QuizOption::create([
                        'question_id' => $question->id,
                        'option_text' => $opt['text'],
                        'is_correct' => $opt['correct'],
                    ]);
                }
            }
        }
    }
}

