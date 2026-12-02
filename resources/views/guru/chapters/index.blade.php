@extends('guru.layout')

@section('title', 'Kelola Bab Audiobook')

@section('content')
<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
    <div>
        <h1 class="text-2xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">
            Daftar Bab Audiobook
        </h1>
        <p class="text-sm text-slate-600 mt-1">Atur halaman sampul, tujuan pembelajaran, capaian, materi, dan soal kuis per bab.</p>
    </div>

    <a href="{{ route('guru.chapters.create') }}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white font-bold text-sm inline-flex items-center justify-center">
        + Tambah Bab Baru
    </a>
</div>

@if ($chapters->isEmpty())
    <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
        <p class="text-slate-600 font-medium">Belum ada bab audiobook yang dibuat.</p>
        <a href="{{ route('guru.chapters.create') }}" class="inline-flex px-4 py-2 rounded-xl bg-[#288453] text-white text-sm font-bold">Buat Bab Pertama</a>
    </div>
@else
    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        @foreach ($chapters as $chapter)
            <div class="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between gap-4">
                <div class="space-y-3">
                    <div class="flex items-center justify-between gap-2">
                        <span class="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                            Bab #{{ $chapter->order_number }}
                        </span>
                        @if ($chapter->is_published)
                            <span class="px-2.5 py-1 rounded-lg bg-[#ECF9F2] text-[#1E5E3B] text-xs font-bold">Tayang</span>
                        @else
                            <span class="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 text-xs font-bold">Draf</span>
                        @endif
                    </div>

                    <div>
                        <h2 class="text-xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">{{ $chapter->title }}</h2>
                        @if ($chapter->subtitle)
                            <p class="text-sm text-slate-600 mt-1">{{ $chapter->subtitle }}</p>
                        @endif
                    </div>

                    <div class="flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                        <span class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">{{ count($chapter->objectives ?? []) }} Tujuan</span>
                        <span class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">{{ $chapter->lessons_count }} Halaman Materi</span>
                        <span class="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200">{{ $chapter->quiz_questions_count }} Soal Kuis</span>
                    </div>
                </div>

                <div class="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div class="flex flex-wrap gap-2">
                        <a href="{{ route('guru.chapters.lessons.index', $chapter) }}" class="px-3 py-2 rounded-xl bg-blue-50 text-[#1C64C2] hover:bg-blue-100 text-xs font-bold">
                            Kelola Materi
                        </a>
                        <a href="{{ route('guru.chapters.questions.index', $chapter) }}" class="px-3 py-2 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100 text-xs font-bold">
                            Kelola Kuis
                        </a>
                    </div>

                    <div class="flex items-center gap-2">
                        <a href="{{ route('guru.chapters.edit', $chapter) }}" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
                            Edit
                        </a>
                        <form method="POST" action="{{ route('guru.chapters.destroy', $chapter) }}" onsubmit="return confirm('Hapus bab ini beserta seluruh materi dan kuisnya?');">
                            @csrf
                            @method('DELETE')
                            <button type="submit" class="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer">
                                Hapus
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        @endforeach
    </div>
@endif
@endsection

