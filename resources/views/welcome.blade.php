<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Petualangan Bahasa | Buku Cerita Audio Kelas 5 SD</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Lexend:wght@400;500;600;700&display=swap" rel="stylesheet">
    @vite(['resources/css/student.css'])
</head>
<body class="bg-sb-paper text-sb-ink antialiased selection:bg-sb-amberLight selection:text-sb-ink">

    <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 storybook-btn-secondary">
        Langsung ke konten utama
    </a>

    <!-- Header & Primary Navigation -->
    <header class="sticky top-0 z-40 bg-sb-paper border-b-2 border-sb-ink">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
            <a href="{{ route('welcome') }}" class="flex items-center gap-3 group">
                <span class="w-11 h-11 rounded-xl bg-sb-forest border-2 border-sb-ink shadow-tactile-sm flex items-center justify-center text-white transition-transform duration-150 group-hover:-translate-y-0.5" aria-hidden="true">
                    <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                    </svg>
                </span>
                <span class="flex flex-col">
                    <span class="font-display font-bold text-xl sm:text-2xl leading-none text-sb-ink">Petualangan Bahasa</span>
                    <span class="text-xs font-medium text-sb-slate mt-0.5">AudioBook Kelas 5 SD</span>
                </span>
            </a>

            <nav aria-label="Navigasi utama" class="hidden md:flex items-center gap-2">
                <a href="#alur-belajar" class="px-4 py-2.5 rounded-xl font-medium text-sm text-sb-ink hover:bg-sb-sand transition-colors">
                    Alur Belajar
                </a>
                <a href="#coba-kartu" class="px-4 py-2.5 rounded-xl font-medium text-sm text-sb-ink hover:bg-sb-sand transition-colors">
                    Kartu Interaktif
                </a>
                <a href="#ruang-guru" class="px-4 py-2.5 rounded-xl font-medium text-sm text-sb-ink hover:bg-sb-sand transition-colors">
                    Portal Guru &amp; Admin
                </a>
            </nav>

            <div class="flex items-center gap-2 sm:gap-3">
                <a href="{{ route('student.login') }}" class="storybook-btn-primary text-sm sm:text-base px-4 sm:px-5">
                    Masuk Siswa
                </a>
                <button
                    type="button"
                    id="mobile-menu-toggle"
                    aria-expanded="false"
                    aria-controls="mobile-nav-drawer"
                    aria-label="Buka menu navigasi"
                    class="md:hidden inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3.5 rounded-xl bg-white border-2 border-sb-ink shadow-tactile-sm text-sm font-semibold text-sb-ink active:translate-y-[2px] active:shadow-none"
                >
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <line x1="4" y1="6" x2="20" y2="6"/>
                        <line x1="4" y1="12" x2="20" y2="12"/>
                        <line x1="4" y1="18" x2="20" y2="18"/>
                    </svg>
                    <span>Menu</span>
                </button>
            </div>
        </div>

        <!-- Mobile Drawer -->
        <div id="mobile-nav-drawer" hidden class="md:hidden border-t-2 border-sb-ink bg-sb-sand px-4 py-4">
            <nav aria-label="Menu seluler" class="flex flex-col gap-2">
                <a href="#alur-belajar" class="mobile-nav-link min-h-[44px] px-4 py-2.5 rounded-xl bg-white border-2 border-sb-ink font-medium text-sb-ink flex items-center">
                    Alur Belajar 5 Tahap
                </a>
                <a href="#coba-kartu" class="mobile-nav-link min-h-[44px] px-4 py-2.5 rounded-xl bg-white border-2 border-sb-ink font-medium text-sb-ink flex items-center">
                    Coba Kartu Fakta &amp; Opini
                </a>
                <a href="#ruang-guru" class="mobile-nav-link min-h-[44px] px-4 py-2.5 rounded-xl bg-white border-2 border-sb-ink font-medium text-sb-ink flex items-center">
                    Portal Guru &amp; Admin
                </a>
            </nav>
        </div>
    </header>

    <main id="main-content">
        <!-- Hero Book Spread -->
        <section class="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                <div class="lg:col-span-6 space-y-6">
                    <h1 class="font-display font-bold text-3xl sm:text-4xl lg:text-5xl leading-[1.15] text-sb-ink">
                        Baca, Dengarkan, dan Kuasai Bahasa Indonesia Kelas 5
                    </h1>
                    <p class="text-base sm:text-lg text-sb-slate leading-relaxed max-w-xl">
                        Buku cerita audio interaktif untuk siswa Kelas 5 SD Kurikulum Merdeka. Dilengkapi pemutar narasi suara, kartu balik perbandingan kalimat, dan kuis berpenjelasan instan.
                    </p>
                    <div class="flex flex-col sm:flex-row gap-3 pt-1">
                        <a href="{{ route('student.login') }}" class="storybook-btn-primary text-base justify-center">
                            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                <polygon points="6 3 20 12 6 21 6 3"/>
                            </svg>
                            <span>Mulai Belajar Siswa</span>
                        </a>
                        <a href="#coba-kartu" class="storybook-btn-secondary text-base justify-center">
                            <span>Coba Kartu Interaktif</span>
                        </a>
                    </div>
                    <p class="text-sm font-medium text-sb-slate">
                        Masuk cukup dengan nama lengkap, pilihan kelas, dan nomor absen dari sekolahmu.
                    </p>
                </div>

                <!-- Right: Book Cover Preview -->
                <div class="lg:col-span-6">
                    <div class="storybook-card p-6 sm:p-8 bg-white">
                        <div class="flex flex-wrap items-center justify-between gap-3 pb-5 border-b-2 border-sb-sand">
                            <span class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText text-xs font-bold">
                                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>
                                </svg>
                                <span>Bahasa Indonesia, Kelas 5 SD</span>
                            </span>
                            <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sb-amberLight border-2 border-sb-ink text-sb-amberText text-xs font-bold">
                                <span>5 Tahap Belajar</span>
                            </span>
                        </div>

                        <div class="py-5 space-y-4">
                            <h2 class="font-display font-bold text-2xl sm:text-3xl text-sb-ink leading-snug">
                                Opini dan Fakta dalam Teks Bacaan
                            </h2>
                            <p class="text-sm sm:text-base text-sb-slate leading-relaxed">
                                Modul digital ini memandu siswa membedakan kenyataan yang dapat dibuktikan dengan pendapat pribadi dalam cerita sekolah dan iklan produk.
                            </p>

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                                <div class="p-3.5 rounded-xl bg-sb-forestLight border-2 border-sb-forestBorder">
                                    <div class="text-xs font-bold uppercase tracking-wide text-sb-forestText mb-1">Contoh Fakta</div>
                                    <p class="text-sm font-medium text-sb-ink">Upacara bendera dimulai pukul 07.00 WIB setiap Senin.</p>
                                </div>
                                <div class="p-3.5 rounded-xl bg-sb-cobaltLight border-2 border-sb-cobalt">
                                    <div class="text-xs font-bold uppercase tracking-wide text-sb-cobaltText mb-1">Contoh Opini</div>
                                    <p class="text-sm font-medium text-sb-ink">Menurutku, pagi ini suasana sekolah terasa paling sejuk.</p>
                                </div>
                            </div>
                        </div>

                        <!-- Static Audio Bar Preview -->
                        <div class="mt-2 p-4 rounded-xl bg-sb-sand border-2 border-sb-ink flex items-center justify-between gap-4">
                            <div class="flex items-center gap-3 min-w-0">
                                <span class="w-10 h-10 rounded-xl bg-sb-forest text-white border-2 border-sb-ink flex items-center justify-center shrink-0" aria-hidden="true">
                                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
                                        <path d="M3 18v-6a9 9 0 0 1 18 0v6"/>
                                        <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>
                                    </svg>
                                </span>
                                <div class="min-w-0">
                                    <p class="text-xs font-semibold text-sb-slate">Pemutar Narasi Audio</p>
                                    <p class="text-sm font-bold text-sb-ink truncate">Pengantar: Mengenal Fakta dan Opini</p>
                                </div>
                            </div>
                            <span class="px-2.5 py-1 rounded-lg bg-white border-2 border-sb-ink text-xs font-bold text-sb-ink shrink-0">
                                0.85x / 1.0x / 1.25x
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Section 2: 5-Stage Learning Flow (Distinct Band) -->
        <section id="alur-belajar" class="bg-sb-sand border-y-2 border-sb-ink py-12 sm:py-16 scroll-mt-20">
            <div class="max-w-6xl mx-auto px-4 sm:px-6">
                <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div class="max-w-2xl">
                        <h2 class="font-display font-bold text-2xl sm:text-3xl text-sb-ink mb-2">
                            Alur Belajar Runtut dalam 5 Tahap
                        </h2>
                        <p class="text-sb-slate text-base">
                            Setiap modul yang disusun guru tampil sebagai buku cerita bertahap agar siswa tidak kewalahan membaca teks panjang.
                        </p>
                    </div>
                    <a href="{{ route('student.login') }}" class="storybook-btn-amber text-sm shrink-0">
                        Buka Rak Modul Siswa
                    </a>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div class="storybook-card-flat p-5 flex flex-col gap-3">
                        <span class="w-9 h-9 rounded-lg bg-sb-sand border-2 border-sb-ink font-display font-bold text-base flex items-center justify-center">01</span>
                        <h3 class="font-display font-bold text-lg text-sb-ink">Sampul Modul</h3>
                        <p class="text-sm text-sb-slate leading-relaxed">Pengenalan judul bab, nama guru pengampu, dan pengantar audio.</p>
                    </div>
                    <div class="storybook-card-flat p-5 flex flex-col gap-3">
                        <span class="w-9 h-9 rounded-lg bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText font-display font-bold text-base flex items-center justify-center">02</span>
                        <h3 class="font-display font-bold text-lg text-sb-ink">Tujuan Belajar</h3>
                        <p class="text-sm text-sb-slate leading-relaxed">Daftar singkat sasaran belajar yang mudah dipahami siswa SD.</p>
                    </div>
                    <div class="storybook-card-flat p-5 flex flex-col gap-3">
                        <span class="w-9 h-9 rounded-lg bg-sb-cobaltLight border-2 border-sb-cobalt text-sb-cobaltText font-display font-bold text-base flex items-center justify-center">03</span>
                        <h3 class="font-display font-bold text-lg text-sb-ink">Capaian</h3>
                        <p class="text-sm text-sb-slate leading-relaxed">Kompetensi menyimak, membaca, dan menulis yang akan dikuasai.</p>
                    </div>
                    <div class="storybook-card-flat p-5 flex flex-col gap-3">
                        <span class="w-9 h-9 rounded-lg bg-sb-amberLight border-2 border-sb-amberDark text-sb-amberText font-display font-bold text-base flex items-center justify-center">04</span>
                        <h3 class="font-display font-bold text-lg text-sb-ink">Materi &amp; Audio</h3>
                        <p class="text-sm text-sb-slate leading-relaxed">Kartu balik kalimat, sorotan paragraf, dan pemutar suara yang terus menempel.</p>
                    </div>
                    <div class="storybook-card-flat p-5 flex flex-col gap-3">
                        <span class="w-9 h-9 rounded-lg bg-sb-forest text-white border-2 border-sb-ink font-display font-bold text-base flex items-center justify-center">05</span>
                        <h3 class="font-display font-bold text-lg text-sb-ink">Kuis Seru</h3>
                        <p class="text-sm text-sb-slate leading-relaxed">Latihan soal dengan penjelasan langsung di setiap jawaban dan skor akhir.</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Section 3: Interactive Live Flip-Card Demo -->
        <section id="coba-kartu" class="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 scroll-mt-20">
            <div class="max-w-2xl mb-8">
                <h2 class="font-display font-bold text-2xl sm:text-3xl text-sb-ink mb-2">
                    Coba Langsung Kartu Balik Fakta dan Opini
                </h2>
                <p class="text-sb-slate text-base">
                    Ketuk salah satu kartu kalimat di bawah ini untuk membaliknya dan memeriksa apakah kalimat tersebut termasuk Fakta atau Opini.
                </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                <button
                    type="button"
                    data-flip-card
                    aria-pressed="false"
                    class="storybook-card p-6 text-left flex flex-col justify-between min-h-[210px] transition-colors hover:bg-sb-sand/40 active:translate-y-[2px] active:shadow-none"
                >
                    <div class="flip-front space-y-3">
                        <span class="inline-block px-2.5 py-1 rounded-lg bg-sb-sand border-2 border-sb-ink text-xs font-bold text-sb-ink">
                            Kartu 1 (Ketuk untuk balik)
                        </span>
                        <p class="text-base sm:text-lg font-semibold text-sb-ink leading-relaxed">
                            "Indonesia memproklamasikan kemerdekaannya pada tanggal 17 Agustus 1945."
                        </p>
                    </div>
                    <div class="flip-back hidden space-y-2.5">
                        <span class="inline-block px-3 py-1 rounded-lg bg-sb-forest text-white border-2 border-sb-ink text-xs font-bold">
                            Kalimat Fakta
                        </span>
                        <p class="text-sm font-medium text-sb-ink leading-relaxed">
                            Peristiwa sejarah ini memiliki tanggal resmi yang tercatat dan dapat dibuktikan kebenarannya.
                        </p>
                    </div>
                    <span class="mt-4 text-xs font-bold text-sb-slate underline underline-offset-4">
                        Ketuk untuk membalik kartu
                    </span>
                </button>

                <button
                    type="button"
                    data-flip-card
                    aria-pressed="false"
                    class="storybook-card p-6 text-left flex flex-col justify-between min-h-[210px] transition-colors hover:bg-sb-sand/40 active:translate-y-[2px] active:shadow-none"
                >
                    <div class="flip-front space-y-3">
                        <span class="inline-block px-2.5 py-1 rounded-lg bg-sb-sand border-2 border-sb-ink text-xs font-bold text-sb-ink">
                            Kartu 2 (Ketuk untuk balik)
                        </span>
                        <p class="text-base sm:text-lg font-semibold text-sb-ink leading-relaxed">
                            "Menurutku, membaca buku cerita di perpustakaan terasa paling menyenangkan."
                        </p>
                    </div>
                    <div class="flip-back hidden space-y-2.5">
                        <span class="inline-block px-3 py-1 rounded-lg bg-sb-cobalt text-white border-2 border-sb-ink text-xs font-bold">
                            Kalimat Opini
                        </span>
                        <p class="text-sm font-medium text-sb-ink leading-relaxed">
                            Memuat kata pendapat pribadi "Menurutku" dan penilaian rasa "paling menyenangkan".
                        </p>
                    </div>
                    <span class="mt-4 text-xs font-bold text-sb-slate underline underline-offset-4">
                        Ketuk untuk membalik kartu
                    </span>
                </button>

                <button
                    type="button"
                    data-flip-card
                    aria-pressed="false"
                    class="storybook-card p-6 text-left flex flex-col justify-between min-h-[210px] transition-colors hover:bg-sb-sand/40 active:translate-y-[2px] active:shadow-none"
                >
                    <div class="flip-front space-y-3">
                        <span class="inline-block px-2.5 py-1 rounded-lg bg-sb-sand border-2 border-sb-ink text-xs font-bold text-sb-ink">
                            Kartu 3 (Ketuk untuk balik)
                        </span>
                        <p class="text-base sm:text-lg font-semibold text-sb-ink leading-relaxed">
                            "Kotak susu kemasan itu memiliki isi bersih 250 mililiter."
                        </p>
                    </div>
                    <div class="flip-back hidden space-y-2.5">
                        <span class="inline-block px-3 py-1 rounded-lg bg-sb-forest text-white border-2 border-sb-ink text-xs font-bold">
                            Kalimat Fakta
                        </span>
                        <p class="text-sm font-medium text-sb-ink leading-relaxed">
                            Ukuran isi bersih 250 mililiter dapat diukur secara langsung pada kemasan produk.
                        </p>
                    </div>
                    <span class="mt-4 text-xs font-bold text-sb-slate underline underline-offset-4">
                        Ketuk untuk membalik kartu
                    </span>
                </button>
            </div>
        </section>

        <!-- Section 4: Role Portals (Students, Teachers, Admin) -->
        <section id="ruang-guru" class="max-w-6xl mx-auto px-4 sm:px-6 pb-16 scroll-mt-20">
            <div class="storybook-card p-6 sm:p-8 bg-sb-sand">
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                    <div class="lg:col-span-5 space-y-2">
                        <h2 class="font-display font-bold text-2xl sm:text-3xl text-sb-ink">
                            Masuk Sesuai Peranmu
                        </h2>
                        <p class="text-sm sm:text-base text-sb-slate leading-relaxed">
                            Materi, rekaman audio, dan soal kuis yang dibuat Guru di dasbor otomatis terhubung ke ruang belajar siswa secara langsung.
                        </p>
                    </div>
                    <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <a href="{{ route('student.login') }}" class="storybook-card-flat p-5 bg-sb-forest text-white flex flex-col justify-between gap-4 hover:brightness-105 transition-transform active:translate-y-[2px]">
                            <div>
                                <div class="text-xs font-bold uppercase tracking-wide text-white/90 mb-1">Siswa SD</div>
                                <div class="font-display font-bold text-xl">Ruang Belajar</div>
                            </div>
                            <span class="text-sm font-semibold underline underline-offset-4">Masuk Siswa</span>
                        </a>
                        <a href="{{ route('login', ['role' => 'teacher']) }}" class="storybook-card-flat p-5 bg-sb-cobalt text-white flex flex-col justify-between gap-4 hover:brightness-105 transition-transform active:translate-y-[2px]">
                            <div>
                                <div class="text-xs font-bold uppercase tracking-wide text-white/90 mb-1">Pendidik</div>
                                <div class="font-display font-bold text-xl">Portal Guru</div>
                            </div>
                            <span class="text-sm font-semibold underline underline-offset-4">Kelola Materi &amp; Nilai</span>
                        </a>
                        <a href="{{ route('login', ['role' => 'admin']) }}" class="storybook-card-flat p-5 bg-white text-sb-ink flex flex-col justify-between gap-4 hover:bg-sb-paper transition-transform active:translate-y-[2px]">
                            <div>
                                <div class="text-xs font-bold uppercase tracking-wide text-sb-slate mb-1">Pengelola</div>
                                <div class="font-display font-bold text-xl">Portal Admin</div>
                            </div>
                            <span class="text-sm font-semibold underline underline-offset-4">Kelola Sekolah</span>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <!-- Grounded Ink Footer -->
    <footer class="bg-sb-ink text-white border-t-2 border-sb-ink">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div class="space-y-2 max-w-md">
                <div class="font-display font-bold text-xl">Petualangan Bahasa (AudioBook)</div>
                <p class="text-sm text-slate-300 leading-relaxed">
                    Platform buku cerita audio dan kuis interaktif untuk siswa sekolah dasar.
                </p>
            </div>
            <div class="flex flex-wrap gap-4 sm:gap-6 text-sm font-medium">
                <a href="{{ route('student.login') }}" class="hover:text-sb-amber transition-colors">Masuk Siswa</a>
                <a href="{{ route('login', ['role' => 'teacher']) }}" class="hover:text-sb-amber transition-colors">Portal Guru</a>
                <a href="{{ route('login', ['role' => 'admin']) }}" class="hover:text-sb-amber transition-colors">Portal Admin</a>
                <a href="#alur-belajar" class="hover:text-sb-amber transition-colors">Alur Belajar</a>
            </div>
        </div>
        <div class="border-t border-slate-700">
            <div class="max-w-6xl mx-auto px-4 sm:px-6 py-4 text-xs text-slate-300 flex flex-col sm:flex-row justify-between gap-2">
                <span>&copy; 2026 Petualangan Bahasa. AudioBook Pendidikan Dasar.</span>
                <span>audiobook.my.id</span>
            </div>
        </div>
    </footer>

    <script defer>
        document.addEventListener('DOMContentLoaded', function () {
            const toggleBtn = document.getElementById('mobile-menu-toggle');
            const drawer = document.getElementById('mobile-nav-drawer');

            if (toggleBtn && drawer) {
                const closeDrawer = function () {
                    drawer.hidden = true;
                    toggleBtn.setAttribute('aria-expanded', 'false');
                };

                toggleBtn.addEventListener('click', function () {
                    const isOpen = !drawer.hidden;
                    drawer.hidden = isOpen;
                    toggleBtn.setAttribute('aria-expanded', String(!isOpen));
                });

                drawer.querySelectorAll('.mobile-nav-link').forEach(function (link) {
                    link.addEventListener('click', closeDrawer);
                });

                document.addEventListener('keydown', function (event) {
                    if (event.key === 'Escape' && !drawer.hidden) {
                        closeDrawer();
                        toggleBtn.focus();
                    }
                });
            }

            document.querySelectorAll('[data-flip-card]').forEach(function (card) {
                card.addEventListener('click', function () {
                    const front = card.querySelector('.flip-front');
                    const back = card.querySelector('.flip-back');
                    const isFlipped = card.getAttribute('aria-pressed') === 'true';

                    if (front && back) {
                        front.classList.toggle('hidden', !isFlipped);
                        back.classList.toggle('hidden', isFlipped);
                        card.setAttribute('aria-pressed', String(!isFlipped));
                    }
                });
            });
        });
    </script>
</body>
</html>
