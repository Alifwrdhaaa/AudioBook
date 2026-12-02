@extends('guru.layout')

@section('title', 'Ringkasan Dasbor Guru')

@section('content')
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
        <h1 class="text-2xl sm:text-3xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">
            Halo, {{ auth()->user()->name }}
        </h1>
        <p class="text-sm text-slate-600 mt-1">
            Kelola materi Audiobook <strong class="text-slate-800">{{ $settings->app_title }}</strong>, narasi audio, musik latar, dan kuis untuk siswa.
        </p>
    </div>

    <div class="flex flex-wrap gap-2.5">
        <a href="{{ route('guru.settings.edit') }}" class="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-sm font-semibold text-slate-700 inline-flex items-center">
            Pengaturan &amp; BGM
        </a>
        <a href="{{ route('guru.chapters.create') }}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white text-sm font-bold inline-flex items-center shadow-sm">
            + Tambah Bab Baru
        </a>
    </div>
</div>

<!-- Real Database Stats -->
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <div class="bg-white rounded-2xl border border-slate-200 p-5">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-500">Total Bab Audiobook</div>
        <div class="text-3xl font-bold text-[#1E293B] mt-2" style="font-family: 'Fredoka', sans-serif;">{{ $stats['chapters'] }}</div>
        <div class="text-xs text-slate-500 mt-1">{{ $stats['published'] }} bab diterbitkan untuk siswa</div>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 p-5">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-500">Total Halaman Materi</div>
        <div class="text-3xl font-bold text-[#1C64C2] mt-2" style="font-family: 'Fredoka', sans-serif;">{{ $stats['lessons'] }}</div>
        <div class="text-xs text-slate-500 mt-1">Teks, gambar, video, dan audio</div>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 p-5">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-500">Total Soal Kuis</div>
        <div class="text-3xl font-bold text-[#288453] mt-2" style="font-family: 'Fredoka', sans-serif;">{{ $stats['questions'] }}</div>
        <div class="text-xs text-slate-500 mt-1">Siap dimainkan siswa</div>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 p-5">
        <div class="text-xs font-bold uppercase tracking-wide text-slate-500">Musik Latar Global (BGM)</div>
        <div class="text-lg font-bold mt-2 {{ $settings->bgm_audio_path ? 'text-[#288453]' : 'text-amber-700' }}">
            {{ $settings->bgm_audio_path ? 'File MP3 Terpasang' : 'Audio Bawaan Browser' }}
        </div>
        <a href="{{ route('guru.settings.edit') }}" class="text-xs font-semibold text-[#1C64C2] hover:underline mt-1 inline-block">
            Unggah atau ubah BGM
        </a>
    </div>
</div>

<!-- Chapters Overview Table -->
<div class="bg-white rounded-2xl border border-slate-200 overflow-hidden">
    <div class="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
        <h2 class="text-lg font-bold text-[#1E293B]">Daftar Bab Pembelajaran</h2>
        <a href="{{ route('guru.chapters.index') }}" class="text-sm font-semibold text-[#1C64C2] hover:underline">Kelola Semua Bab</a>
    </div>

    @if ($chapters->isEmpty())
        <div class="p-8 text-center text-slate-500 text-sm">
            Belum ada bab pembelajaran. Klik <strong>+ Tambah Bab Baru</strong> untuk mulai membuat konten.
        </div>
    @else
        <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-slate-200 text-sm">
                <thead class="bg-slate-50 text-left text-xs font-bold uppercase text-slate-500">
                    <tr>
                        <th class="px-6 py-3">Urutan</th>
                        <th class="px-6 py-3">Judul Bab</th>
                        <th class="px-6 py-3">Status</th>
                        <th class="px-6 py-3 text-center">Materi</th>
                        <th class="px-6 py-3 text-center">Soal Kuis</th>
                        <th class="px-6 py-3 text-right">Kelola Konten</th>
                    </tr>
                </thead>
                <tbody class="divide-y divide-slate-200">
                    @foreach ($chapters as $chapter)
                        <tr class="hover:bg-slate-50">
                            <td class="px-6 py-4 font-bold text-slate-700">#{{ $chapter->order_number }}</td>
                            <td class="px-6 py-4">
                                <div class="font-bold text-[#1E293B]">{{ $chapter->title }}</div>
                                <div class="text-xs text-slate-500">/bab/{{ $chapter->slug }}</div>
                            </td>
                            <td class="px-6 py-4">
                                @if ($chapter->is_published)
                                    <span class="px-2.5 py-1 rounded-lg bg-[#ECF9F2] text-[#1E5E3B] text-xs font-bold">Tayang</span>
                                @else
                                    <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-bold">Draf</span>
                                @endif
                            </td>
                            <td class="px-6 py-4 text-center font-semibold text-slate-700">{{ $chapter->lessons_count }}</td>
                            <td class="px-6 py-4 text-center font-semibold text-slate-700">{{ $chapter->quiz_questions_count }}</td>
                            <td class="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                                <a href="{{ route('guru.chapters.lessons.index', $chapter) }}" class="inline-flex px-3 py-1.5 rounded-lg bg-blue-50 text-[#1C64C2] hover:bg-blue-100 font-semibold text-xs">
                                    Materi ({{ $chapter->lessons_count }})
                                </a>
                                <a href="{{ route('guru.chapters.questions.index', $chapter) }}" class="inline-flex px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 hover:bg-amber-100 font-semibold text-xs">
                                    Kuis ({{ $chapter->quiz_questions_count }})
                                </a>
                                <a href="{{ route('guru.chapters.edit', $chapter) }}" class="inline-flex px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 font-semibold text-xs">
                                    Edit Bab
                                </a>
                            </td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    @endif
</div>
@endsection

