@extends('guru.layout')

@section('title', 'Edit Bab: ' . $chapter->title)

@section('content')
<div class="max-w-4xl space-y-5">
    <div class="flex flex-wrap items-center justify-between gap-4">
        <div>
            <h1 class="text-2xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">Edit Bab: {{ $chapter->title }}</h1>
            <div class="flex gap-3 mt-1 text-xs font-semibold">
                <a href="{{ route('guru.chapters.lessons.index', $chapter) }}" class="text-[#1C64C2] hover:underline">Kelola Materi Bab Ini</a>
                <a href="{{ route('guru.chapters.questions.index', $chapter) }}" class="text-amber-700 hover:underline">Kelola Soal Kuis Bab Ini</a>
            </div>
        </div>
        <a href="{{ route('guru.chapters.index') }}" class="text-sm font-semibold text-slate-600 hover:underline">Kembali ke Daftar Bab</a>
    </div>

    <form method="POST" action="{{ route('guru.chapters.update', $chapter) }}" enctype="multipart/form-data">
        @csrf
        @method('PUT')
        @include('guru.chapters._form')
    </form>
</div>
@endsection

