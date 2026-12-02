@extends('guru.layout')

@section('title', 'Ubah Profil & Kata Sandi')

@section('content')
<div class="max-w-3xl space-y-6">
    <div>
        <h1 class="text-2xl font-bold text-[#1E293B]" style="font-family: 'Fredoka', sans-serif;">
            Profil Guru &amp; Keamanan Akun
        </h1>
        <p class="text-sm text-slate-600 mt-1">Perbarui nama, email masuk, atau kata sandi akun Guru Anda.</p>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <h2 class="text-lg font-bold text-[#1E293B] mb-4">Informasi Akun</h2>
        <form method="POST" action="{{ route('guru.profile.update') }}" class="space-y-4 max-w-lg">
            @csrf
            @method('PUT')

            <div>
                <label for="name" class="block text-sm font-semibold text-slate-700 mb-1.5">Nama Lengkap</label>
                <input id="name" name="name" type="text" required value="{{ old('name', $user->name) }}" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
            </div>

            <div>
                <label for="email" class="block text-sm font-semibold text-slate-700 mb-1.5">Alamat Email</label>
                <input id="email" name="email" type="email" required value="{{ old('email', $user->email) }}" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
            </div>

            <button type="submit" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white font-bold text-sm cursor-pointer">
                Simpan Profil
            </button>
        </form>
    </div>

    <div class="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8">
        <h2 class="text-lg font-bold text-[#1E293B] mb-4">Ganti Kata Sandi</h2>
        <form method="POST" action="{{ route('guru.profile.password') }}" class="space-y-4 max-w-lg">
            @csrf
            @method('PUT')

            <div>
                <label for="current_password" class="block text-sm font-semibold text-slate-700 mb-1.5">Kata Sandi Saat Ini</label>
                <input id="current_password" name="current_password" type="password" required autocomplete="current-password" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
            </div>

            <div>
                <label for="password" class="block text-sm font-semibold text-slate-700 mb-1.5">Kata Sandi Baru (minimal 8 karakter)</label>
                <input id="password" name="password" type="password" required autocomplete="new-password" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
            </div>

            <div>
                <label for="password_confirmation" class="block text-sm font-semibold text-slate-700 mb-1.5">Konfirmasi Kata Sandi Baru</label>
                <input id="password_confirmation" name="password_confirmation" type="password" required autocomplete="new-password" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
            </div>

            <button type="submit" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1C64C2] hover:bg-[#1753A1] text-white font-bold text-sm cursor-pointer">
                Perbarui Kata Sandi
            </button>
        </form>
    </div>
</div>
@endsection

