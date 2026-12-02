<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Masuk Ruang Siswa | Petualangan Bahasa</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Lexend:wght@400;500;600;700&display=swap" rel="stylesheet">
    @vite(['resources/css/student.css'])
</head>
<body class="bg-sb-paper text-sb-ink antialiased min-h-screen flex flex-col">

    <header class="border-b-2 border-sb-ink bg-sb-paper">
        <div class="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <a href="{{ route('welcome') }}" class="inline-flex items-center gap-2 text-sm font-semibold text-sb-ink hover:text-sb-forest transition-colors min-h-[44px]">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m15 18-6-6 6-6"/>
                </svg>
                <span>Kembali ke Beranda</span>
            </a>

            <a href="{{ route('login', ['role' => 'teacher']) }}" class="text-sm font-semibold text-sb-cobaltText hover:underline min-h-[44px] inline-flex items-center">
                Portal Guru
            </a>
        </div>
    </header>

    <main class="flex-1 flex items-center justify-center px-4 py-10">
        <div class="w-full max-w-md space-y-6">
            <div class="text-center space-y-2">
                <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-sb-forest text-white border-2 border-sb-ink shadow-tactile-sm mx-auto" aria-hidden="true">
                    <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                        <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                    </svg>
                </div>
                <h1 class="font-display font-bold text-3xl text-sb-ink">
                    Masuk ke Petualangan Bahasa
                </h1>
                <p class="text-sm sm:text-base text-sb-slate">
                    Isi identitas belajarmu untuk membuka buku audio dan kuis kelasmu.
                </p>
            </div>

            <div class="storybook-card p-6 sm:p-8 bg-white">
                @if (session('status'))
                    <div class="mb-5 p-3.5 rounded-xl bg-sb-forestLight border-2 border-sb-forestBorder text-sb-forestText text-sm font-semibold" role="status">
                        {{ session('status') }}
                    </div>
                @endif

                @if (session('error'))
                    <div class="mb-5 p-3.5 rounded-xl bg-sb-coralLight border-2 border-sb-coral text-sb-coralText text-sm font-semibold" role="alert">
                        {{ session('error') }}
                    </div>
                @endif

                @if ($classes->isEmpty())
                    <div class="p-4 rounded-xl bg-sb-amberLight border-2 border-sb-ink text-sb-ink text-sm space-y-1">
                        <p class="font-bold">Belum ada kelas aktif yang terhubung ke guru.</p>
                        <p>Minta Guru atau Admin sekolah menambahkan kelas terlebih dahulu agar siswa dapat masuk.</p>
                    </div>
                @else
                    <form method="POST" action="{{ route('student.login') }}" class="space-y-5">
                        @csrf

                        <div>
                            <label for="name" class="block text-sm font-bold text-sb-ink mb-2">
                                Nama Lengkap Siswa
                            </label>
                            <input
                                id="name"
                                type="text"
                                name="name"
                                value="{{ old('name') }}"
                                required
                                autofocus
                                autocomplete="name"
                                placeholder="Contoh: Bima Pratama"
                                class="w-full min-h-[48px] px-4 py-3 rounded-xl bg-sb-paper border-2 border-sb-ink text-base font-medium text-sb-ink placeholder:text-sb-slate/70 focus:bg-white focus:border-sb-cobalt focus:ring-0"
                            >
                            @error('name')
                                <p class="mt-2 text-sm font-semibold text-sb-coralText" role="alert">{{ $message }}</p>
                            @enderror
                        </div>

                        <div>
                            <label for="class_id" class="block text-sm font-bold text-sb-ink mb-2">
                                Kelas
                            </label>
                            <select
                                id="class_id"
                                name="class_id"
                                required
                                class="w-full min-h-[48px] px-4 py-3 rounded-xl bg-sb-paper border-2 border-sb-ink text-base font-medium text-sb-ink focus:bg-white focus:border-sb-cobalt focus:ring-0"
                            >
                                <option value="" disabled {{ old('class_id') ? '' : 'selected' }}>Pilih kelasmu...</option>
                                @foreach ($classes as $class)
                                    <option value="{{ $class->id }}" {{ (string) old('class_id') === (string) $class->id ? 'selected' : '' }}>
                                        {{ $class->name }}
                                    </option>
                                @endforeach
                            </select>
                            @error('class_id')
                                <p class="mt-2 text-sm font-semibold text-sb-coralText" role="alert">{{ $message }}</p>
                            @enderror
                        </div>

                        <div>
                            <label for="attendance_number" class="block text-sm font-bold text-sb-ink mb-2">
                                Nomor Absen
                            </label>
                            <input
                                id="attendance_number"
                                type="number"
                                name="attendance_number"
                                min="1"
                                value="{{ old('attendance_number') }}"
                                required
                                placeholder="Contoh: 1"
                                class="w-full min-h-[48px] px-4 py-3 rounded-xl bg-sb-paper border-2 border-sb-ink text-base font-medium text-sb-ink placeholder:text-sb-slate/70 focus:bg-white focus:border-sb-cobalt focus:ring-0"
                            >
                            @error('attendance_number')
                                <p class="mt-2 text-sm font-semibold text-sb-coralText" role="alert">{{ $message }}</p>
                            @enderror
                        </div>

                        <button type="submit" class="storybook-btn-primary w-full text-base">
                            <span>Masuk ke Ruang Belajar</span>
                        </button>
                    </form>
                @endif
            </div>

            <p class="text-center text-xs sm:text-sm text-sb-slate">
                Pastikan nama dan nomor absen sama dengan daftar absen kelasmu agar nilai tersimpan rapi.
            </p>
        </div>
    </main>

</body>
</html>
