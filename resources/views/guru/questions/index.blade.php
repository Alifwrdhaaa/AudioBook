@extends('guru.layout')

@section('title', 'Soal Kuis: ' . $chapter->title)

@section('content')
<div class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
            <a href="{{ route('guru.chapters.index') }}" class="text-xs font-bold text-[#1C64C2] hover:underline">
                &larr; Kembali ke Daftar Bab
            </a>
            <h1 class="text-2xl font-bold text-[#1E293B] mt-1" style="font-family: 'Fredoka', sans-serif;">
                Soal Kuis: {{ $chapter->title }}
            </h1>
            <p class="text-sm text-slate-600">Kelola soal kuis 2 opsi cepat (seperti Opini/Fakta) maupun pilihan ganda hingga 4 opsi.</p>
        </div>

        <div class="flex flex-wrap gap-2">
            <a href="{{ route('guru.chapters.lessons.index', $chapter) }}" class="min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-50 border border-blue-200 text-[#1C64C2] text-sm font-bold inline-flex items-center">
                Kelola Materi Bab Ini
            </a>
            <a href="{{ route('guru.chapters.questions.create', $chapter) }}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white text-sm font-bold inline-flex items-center">
                + Tambah Soal Kuis
            </a>
        </div>
    </div>

    @if ($questions->isEmpty())
        <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
            <p class="text-slate-600 font-medium">Belum ada soal kuis untuk bab ini.</p>
            <a href="{{ route('guru.chapters.questions.create', $chapter) }}" class="inline-flex px-4 py-2 rounded-xl bg-[#288453] text-white text-sm font-bold">
                Buat Soal Pertama
            </a>
        </div>
    @else
        <div class="space-y-4">
            @foreach ($questions as $question)
                <div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div class="space-y-1">
                            <span class="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">Soal #{{ $question->order_number }}</span>
                            <h2 class="text-base sm:text-lg font-bold text-[#1E293B]">{{ $question->question_text }}</h2>
                        </div>
                        <div class="flex items-center gap-2 shrink-0">
                            <a href="{{ route('guru.chapters.questions.edit', [$chapter, $question]) }}" class="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold">
                                Edit
                            </a>
                            <form method="POST" action="{{ route('guru.chapters.questions.destroy', [$chapter, $question]) }}" onsubmit="return confirm('Hapus soal ini?');">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer">
                                    Hapus
                                </button>
                            </form>
                        </div>
                    </div>

                    <div class="flex flex-wrap gap-2">
                        @foreach ($question->options as $opt)
                            <span class="px-3 py-1.5 rounded-xl text-xs font-bold border {{ $opt->is_correct ? 'bg-[#ECF9F2] border-[#288453] text-[#1E5E3B]' : 'bg-slate-50 border-slate-200 text-slate-600' }}">
                                {{ $opt->option_text }} {{ $opt->is_correct ? '(Benar)' : '' }}
                            </span>
                        @endforeach
                    </div>

                    @if ($question->explanation)
                        <p class="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
                            <strong>Penjelasan:</strong> {{ $question->explanation }}
                        </p>
                    @endif
                </div>
            @endforeach
        </div>
    @endif
</div>
@endsection

