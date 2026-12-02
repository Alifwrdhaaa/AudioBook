@extends('guru.layout')

@section('title', 'Edit Materi: ' . $lesson->title)

@section('content')
<div class="max-w-4xl space-y-5">
    <div class="flex items-center justify-between gap-4">
        <div>
            <p class="text-xs font-bold text-slate-500">Bab: {{ $chapter->title }}</p>
            <h1 class="text-2xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">Edit Materi: {{ $lesson->title }}</h1>
        </div>
        <a href="{{ route('guru.chapters.lessons.index', $chapter) }}" class="text-sm font-semibold text-slate-600 hover:underline">Kembali</a>
    </div>

    <form method="POST" action="{{ route('guru.chapters.lessons.update', [$chapter, $lesson]) }}" enctype="multipart/form-data">
        @csrf
        @method('PUT')
        @include('guru.lessons._form')
    </form>
</div>
@endsection

