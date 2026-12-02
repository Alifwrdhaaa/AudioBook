@extends('guru.layout')

@section('title', 'Materi Bab: ' . $chapter->title)

@section('content')
<div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <a href="{{ route('guru.chapters.index') }}" class="text-xs font-bold text-[#1C64C2] hover:underline">
                &larr; Kembali ke Daftar Bab
            </a>
            <h1 class="text-2xl font-bold text-[#1E293B] mt-1" style="font-family: 'Fredoka', sans-serif;">
                Sub-Bab Materi: {{ $chapter->title }}
            </h1>
            <p class="text-sm text-slate-600">Kelola halaman materi tertulis, kartu interaktif, gambar, video, dan audio narasi.</p>
        </div>

        <div class="flex flex-wrap gap-2">
            <a href="{{ route('guru.chapters.questions.index', $chapter) }}" class="min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-bold inline-flex items-center">
                Kelola Kuis Bab Ini
            </a>
            <a href="{{ route('guru.chapters.lessons.create', $chapter) }}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white text-sm font-bold inline-flex items-center">
                + Tambah Halaman Materi
            </a>
        </div>
    </div>

    @if ($lessons->isEmpty())
        <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <p class="text-slate-600 font-medium">Belum ada halaman materi di bab ini.</p>
            <a href="{{ route('guru.chapters.lessons.create', $chapter) }}" class="inline-flex px-4 py-2 rounded-xl bg-[#288453] text-white text-sm font-bold">
                Buat Halaman Materi Pertama
            </a>
        </div>
    @else
        <div class="space-y-4">
            @foreach ($lessons as $lesson)
                <div class="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div class="space-y-2">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">Materi #{{ $lesson->order_number }}</span>
                            @if ($lesson->audio_path)
                                <span class="px-2.5 py-1 rounded-lg bg-[#ECF9F2] text-[#1E5E3B] text-xs font-bold">Audio MP3</span>
                            @endif
                            @if ($lesson->image_path)
                                <span class="px-2.5 py-1 rounded-lg bg-blue-50 text-[#1C64C2] text-xs font-bold">Gambar</span>
                            @endif
                            @if ($lesson->video_path)
                                <span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-bold">Video</span>
                            @endif
                            @if (!empty($lesson->interactive_cards))
                                <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">{{ count($lesson->interactive_cards) }} Kartu</span>
                            @endif
                        </div>
                        <h2 class="text-lg font-bold text-[#1E293B]">{{ $lesson->title }}</h2>
                        @if ($lesson->subtitle)
                            <p class="text-sm text-slate-600">{{ $lesson->subtitle }}</p>
                        @endif
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                        <a href="{{ route('guru.chapters.lessons.edit', [$chapter, $lesson]) }}" class="min-h-[40px] px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center">
                            Edit Materi
                        </a>
                        <form method="POST" action="{{ route('guru.chapters.lessons.destroy', [$chapter, $lesson]) }}" onsubmit="return confirm('Hapus halaman materi ini?');">
                            @csrf
                            @method('DELETE')
                            <button type="submit" class="min-h-[40px] px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer">
                                Hapus
                            </button>
                        </form>
                    </div>
                </div>
            @endforeach
        </div>
    @endif
</div>
@endsection

