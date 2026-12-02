<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Dasbor Guru') | Petualangan Bahasa</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('head')
</head>
<body
    x-data="{ mobileNav: false }"
    @keydown.escape.window="mobileNav = false"
    class="bg-slate-50 text-[#1E293B] antialiased min-h-screen flex flex-col"
    style="font-family: 'Plus Jakarta Sans', sans-serif;"
>
    <!-- Top Header -->
    <header class="sticky top-0 z-30 bg-white border-b border-slate-200">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
            <div class="flex items-center gap-3">
                <button
                    type="button"
                    @click="mobileNav = !mobileNav"
                    :aria-expanded="mobileNav.toString()"
                    aria-controls="guru-mobile-menu"
                    aria-label="Toggle menu guru"
                    class="lg:hidden min-h-[44px] min-w-[44px] px-2.5 rounded-xl border border-slate-300 text-slate-700 flex items-center justify-center cursor-pointer"
                >
                    <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <line x1="4" y1="6" x2="20" y2="6"/>
                        <line x1="4" y1="12" x2="20" y2="12"/>
                        <line x1="4" y1="18" x2="20" y2="18"/>
                    </svg>
                </button>

                <a href="{{ route('guru.dashboard') }}" class="flex items-center gap-2.5">
                    <span class="w-9 h-9 rounded-xl bg-[#288453] text-white flex items-center justify-center shrink-0">
                        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                        </svg>
                    </span>
                    <span class="font-bold text-lg text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">
                        Panel Guru AudioBook
                    </span>
                </a>
            </div>

            <nav aria-label="Menu utama guru" class="hidden lg:flex items-center gap-1">
                <a href="{{ route('guru.dashboard') }}" class="px-3.5 py-2 rounded-xl text-sm font-semibold {{ request()->routeIs('guru.dashboard') ? 'bg-[#EBF7F3] text-[#288453]' : 'text-slate-600 hover:bg-slate-100' }}">
                    Ringkasan
                </a>
                <a href="{{ route('guru.chapters.index') }}" class="px-3.5 py-2 rounded-xl text-sm font-semibold {{ request()->routeIs('guru.chapters.*') ? 'bg-[#EBF7F3] text-[#288453]' : 'text-slate-600 hover:bg-slate-100' }}">
                    Bab &amp; Materi
                </a>
                <a href="{{ route('guru.settings.edit') }}" class="px-3.5 py-2 rounded-xl text-sm font-semibold {{ request()->routeIs('guru.settings.*') ? 'bg-[#EBF7F3] text-[#288453]' : 'text-slate-600 hover:bg-slate-100' }}">
                    Pengaturan &amp; BGM
                </a>
                <a href="{{ route('guru.profile.edit') }}" class="px-3.5 py-2 rounded-xl text-sm font-semibold {{ request()->routeIs('guru.profile.*') ? 'bg-[#EBF7F3] text-[#288453]' : 'text-slate-600 hover:bg-slate-100' }}">
                    Profil &amp; Sandi
                </a>
            </nav>

            <div class="flex items-center gap-2 sm:gap-3">
                <a href="{{ route('audiobook.home') }}" target="_blank" rel="noopener" class="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5">
                    <span>Pratinjau Siswa</span>
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
                        <polyline points="15 3 21 3 21 9"/>
                        <line x1="10" y1="14" x2="21" y2="3"/>
                    </svg>
                </a>

                <form method="POST" action="{{ route('guru.logout') }}">
                    @csrf
                    <button type="submit" class="min-h-[40px] px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs sm:text-sm font-semibold cursor-pointer">
                        Keluar
                    </button>
                </form>
            </div>
        </div>

        <!-- Mobile Drawer -->
        <div id="guru-mobile-menu" x-show="mobileNav" x-cloak class="lg:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            <a href="{{ route('guru.dashboard') }}" class="block px-3 py-2.5 rounded-xl text-sm font-semibold {{ request()->routeIs('guru.dashboard') ? 'bg-[#EBF7F3] text-[#288453]' : 'text-slate-700' }}">Ringkasan</a>
            <a href="{{ route('guru.chapters.index') }}" class="block px-3 py-2.5 rounded-xl text-sm font-semibold {{ request()->routeIs('guru.chapters.*') ? 'bg-[#EBF7F3] text-[#288453]' : 'text-slate-700' }}">Bab &amp; Materi</a>
            <a href="{{ route('guru.settings.edit') }}" class="block px-3 py-2.5 rounded-xl text-sm font-semibold {{ request()->routeIs('guru.settings.*') ? 'bg-[#EBF7F3] text-[#288453]' : 'text-slate-700' }}">Pengaturan &amp; BGM</a>
            <a href="{{ route('guru.profile.edit') }}" class="block px-3 py-2.5 rounded-xl text-sm font-semibold {{ request()->routeIs('guru.profile.*') ? 'bg-[#EBF7F3] text-[#288453]' : 'text-slate-700' }}">Profil &amp; Kata Sandi</a>
        </div>
    </header>

    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        @if (session('success'))
            <div class="p-4 rounded-2xl bg-[#ECF9F2] border border-[#288453] text-[#1E5E3B] text-sm font-semibold flex items-center justify-between gap-4" role="status">
                <span>{{ session('success') }}</span>
            </div>
        @endif

        @if (session('error'))
            <div class="p-4 rounded-2xl bg-[#FFF1F2] border border-[#D93838] text-[#B91C1C] text-sm font-semibold" role="alert">
                {{ session('error') }}
            </div>
        @endif

        @if ($errors->any())
            <div class="p-4 rounded-2xl bg-[#FFF1F2] border border-[#D93838] text-[#B91C1C] text-sm space-y-1" role="alert">
                <p class="font-bold">Periksa kembali data berikut:</p>
                <ul class="list-disc pl-5">
                    @foreach ($errors->all() as $err)
                        <li>{{ $err }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        @yield('content')
    </main>

    @stack('scripts')
</body>
</html>

