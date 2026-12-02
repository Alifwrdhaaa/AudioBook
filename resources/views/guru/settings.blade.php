@extends('guru.layout')

@section('title', 'Pengaturan Global & Musik Latar')

@section('content')
<div class="max-w-3xl space-y-6">
    <div>
        <h1 class="text-2xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">
            Pengaturan Web &amp; Musik Latar Global
        </h1>
        <p class="text-sm text-slate-600 mt-1">
            Judul aplikasi, label mata pelajaran, kredit footer, dan musik latar (BGM) yang dapat diaktifkan siswa.
        </p>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <form method="POST" action="{{ route('guru.settings.update') }}" enctype="multipart/form-data" class="space-y-5">
            @csrf
            @method('PUT')

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                    <label for="app_title" class="block text-sm font-semibold text-slate-700 mb-1.5">Judul Aplikasi</label>
                    <input id="app_title" name="app_title" type="text" required value="{{ old('app_title', $settings->app_title) }}" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
                </div>
                <div>
                    <label for="subject_label" class="block text-sm font-semibold text-slate-700 mb-1.5">Label Mata Pelajaran</label>
                    <input id="subject_label" name="subject_label" type="text" required value="{{ old('subject_label', $settings->subject_label) }}" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
                </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                    <label for="grade_label" class="block text-sm font-semibold text-slate-700 mb-1.5">Label Kelas</label>
                    <input id="grade_label" name="grade_label" type="text" required value="{{ old('grade_label', $settings->grade_label) }}" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
                </div>
                <div>
                    <label for="footer_credit" class="block text-sm font-semibold text-slate-700 mb-1.5">Teks Kredit Footer</label>
                    <input id="footer_credit" name="footer_credit" type="text" required value="{{ old('footer_credit', $settings->footer_credit) }}" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
                </div>
            </div>

            <div class="pt-4 border-t border-slate-200 space-y-3">
                <label for="bgm_audio" class="block text-sm font-semibold text-slate-700">
                    Musik Latar Global / BGM (MP3/WAV/M4A, maks 20MB)
                </label>

                @if ($settings->bgm_audio_path)
                    <div class="p-4 rounded-xl bg-[#ECF9F2] border border-[#BCE8D1] space-y-2">
                        <p class="text-xs font-bold text-[#1E5E3B]">Musik latar saat ini terpasang:</p>
                        <audio controls class="w-full">
                            <source src="{{ \App\Support\MediaUrl::resolve($settings->bgm_audio_path) }}">
                        </audio>
                        <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer pt-1">
                            <input type="checkbox" name="remove_bgm_audio" value="1" class="rounded border-rose-300 text-rose-600">
                            <span>Hapus file musik latar ini</span>
                        </label>
                    </div>
                @endif

                <input id="bgm_audio" name="bgm_audio" type="file" accept="audio/*" class="block w-full text-sm text-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200">
                <p class="text-xs text-slate-500">Volume musik latar otomatis mengecil (ducking) ketika audio narasi guru diputar.</p>
            </div>

            <div class="pt-3 flex justify-end">
                <button type="submit" class="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white font-bold text-sm cursor-pointer">
                    Simpan Pengaturan
                </button>
            </div>
        </form>
    </div>
</div>
@endsection

