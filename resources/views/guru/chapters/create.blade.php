@extends('guru.layout')

@section('title', 'Tambah Bab Baru')

@section('content')
<div class="max-w-4xl space-y-5">
    <div class="flex items-center justify-between gap-4">
        <h1 class="text-2xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">Tambah Bab Audiobook</h1>
        <a href="{{ route('guru.chapters.index') }}" class="text-sm font-semibold text-slate-600 hover:underline">Kembali</a>
    </div>

    <form method="POST" action="{{ route('guru.chapters.store') }}" enctype="multipart/form-data">
        @csrf
        @include('guru.chapters._form')
    </form>
</div>
@endsection

