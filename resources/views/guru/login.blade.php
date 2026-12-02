<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Login Guru | Petualangan Bahasa</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body class="bg-[#EBF7F3] text-[#1E293B] antialiased min-h-screen flex flex-col justify-center px-4 py-10" style="font-family: 'Plus Jakarta Sans', sans-serif;">
    <main class="w-full max-w-md mx-auto space-y-6">
        <div class="text-center space-y-2">
            <div class="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#288453] text-white shadow-sm mx-auto">
                <svg class="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                </svg>
            </div>
            <h1 class="text-3xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">
                Portal Guru AudioBook
            </h1>
            <p class="text-sm text-[#475569]">
                Masuk untuk mengelola bab materi, audio narasi, musik latar, dan soal kuis siswa.
            </p>
        </div>

        <div class="bg-white rounded-3xl border-2 border-[#D9ECE6] shadow-sm p-6 sm:p-8">
            @if (session('error'))
                <div class="mb-5 p-3.5 rounded-xl bg-[#FFF1F2] border border-[#EB5757] text-[#B91C1C] text-sm font-semibold" role="alert">
                    {{ session('error') }}
                </div>
            @endif

            <form method="POST" action="{{ route('guru.login.attempt') }}" class="space-y-5">
                @csrf

                <div>
                    <label for="email" class="block text-sm font-semibold text-[#1E293B] mb-1.5">Email Guru</label>
                    <input
                        id="email"
                        type="email"
                        name="email"
                        value="{{ old('email') }}"
                        required
                        autofocus
                        autocomplete="email"
                        placeholder="guru@audiobook.my.id"
                        class="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-[#1E293B] focus:bg-white focus:border-[#2277E0] focus:ring-[#2277E0]"
                    >
                    @error('email')
                        <p class="mt-1.5 text-sm font-medium text-[#D93838]" role="alert">{{ $message }}</p>
                    @enderror
                </div>

                <div>
                    <label for="password" class="block text-sm font-semibold text-[#1E293B] mb-1.5">Kata Sandi</label>
                    <input
                        id="password"
                        type="password"
                        name="password"
                        required
                        autocomplete="current-password"
                        placeholder="Masukkan kata sandi"
                        class="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-[#1E293B] focus:bg-white focus:border-[#2277E0] focus:ring-[#2277E0]"
                    >
                    @error('password')
                        <p class="mt-1.5 text-sm font-medium text-[#D93838]" role="alert">{{ $message }}</p>
                    @enderror
                </div>

                <label for="remember" class="inline-flex items-center gap-2 text-sm text-[#475569] cursor-pointer">
                    <input id="remember" type="checkbox" name="remember" class="rounded border-slate-300 text-[#288453] focus:ring-[#288453]">
                    <span>Ingat sesi saya di perangkat ini</span>
                </label>

                <button
                    type="submit"
                    class="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white font-bold text-sm transition-colors shadow-sm cursor-pointer"
                >
                    Masuk ke Dasbor Guru
                </button>
            </form>
        </div>

        <div class="text-center">
            <a href="{{ route('audiobook.home') }}" class="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E293B] hover:text-[#2277E0]">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="m15 18-6-6 6-6"/>
                </svg>
                <span>Buka Halaman Belajar Siswa</span>
            </a>
        </div>
    </main>
</body>
</html>

