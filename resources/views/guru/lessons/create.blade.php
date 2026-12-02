@extends('guru.layout')

@section('title', 'Tambah Materi: ' . $chapter->title)

@section('content')
<div class="max-w-4xl space-y-5">
    <div class="flex items-center justify-between gap-4">
        <div>
            <p class="text-xs font-bold text-slate-500">Bab: {{ $chapter->title }}</p>
            <h1 class="text-2xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">Tambah Halaman Materi</h1>
        </div>
        <a href="{{ route('guru.chapters.lessons.index', $chapter) }}" class="text-sm font-semibold text-slate-600 hover:underline">Kembali</a>
    </div>

    <form method="POST" action="{{ route('guru.chapters.lessons.store', $chapter) }}" enctype="multipart/form-data">
        @csrf
        @include('guru.lessons._form')
    </form>
</div>
@endsection

