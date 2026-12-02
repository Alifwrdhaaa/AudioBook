@php
    $isEdit = isset($chapter);
    $defaultObjectives = old('objectives', $isEdit && !empty($chapter->objectives) ? $chapter->objectives : [
        ['title' => 'Mengenal Pengertian', 'description' => '', 'color' => 'mint'],
        ['title' => 'Menemukan Ciri Penanda', 'description' => '', 'color' => 'blue'],
        ['title' => 'Berlatih Lewat Soal', 'description' => '', 'color' => 'yellow'],
    ]);
@endphp

<div class="space-y-6" x-data="{ objectives: @js(array_values($defaultObjectives)) }">
    <!-- Identitas & Sampul Bab -->
    <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 class="text-lg font-bold text-[#1E293B]">1. Halaman Sampul (Home)</h2>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div class="md:col-span-2">
                <label for="title" class="block text-sm font-semibold text-slate-700 mb-1.5">Judul Bab *</label>
                <input id="title" name="title" type="text" required value="{{ old('title', $chapter->title ?? '') }}" placeholder="Contoh: Opini dan Fakta" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
            </div>
            <div>
                <label for="order_number" class="block text-sm font-semibold text-slate-700 mb-1.5">Urutan Tampil</label>
                <input id="order_number" name="order_number" type="number" min="1" value="{{ old('order_number', $chapter->order_number ?? ($nextOrder ?? 1)) }}" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
            </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label for="badge_text" class="block text-sm font-semibold text-slate-700 mb-1.5">Teks Lencana Atas</label>
                <input id="badge_text" name="badge_text" type="text" value="{{ old('badge_text', $chapter->badge_text ?? 'BELAJAR SAMBIL BERMAIN') }}" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
            </div>
            <div>
                <label for="slug" class="block text-sm font-semibold text-slate-700 mb-1.5">Slug URL (Opsional)</label>
                <input id="slug" name="slug" type="text" value="{{ old('slug', $chapter->slug ?? '') }}" placeholder="Otomatis dari judul bab" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
            </div>
        </div>

        <div>
            <label for="subtitle" class="block text-sm font-semibold text-slate-700 mb-1.5">Subjudul Bab</label>
            <input id="subtitle" name="subtitle" type="text" value="{{ old('subtitle', $chapter->subtitle ?? '') }}" placeholder="Contoh: Membedakan Kenyataan dan Pendapat dalam Bacaan" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">
        </div>

        <div>
            <label for="tagline" class="block text-sm font-semibold text-slate-700 mb-1.5">Kalimat Pengantar / Tagline</label>
            <textarea id="tagline" name="tagline" rows="2" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">{{ old('tagline', $chapter->tagline ?? '') }}</textarea>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div class="space-y-2">
                <label for="cover_image" class="block text-sm font-semibold text-slate-700">Gambar Ilustrasi Sampul (JPG/PNG/WEBP)</label>
                @if ($isEdit && $chapter->cover_image_path)
                    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <img src="{{ \App\Support\MediaUrl::resolve($chapter->cover_image_path) }}" alt="Sampul {{ $chapter->title }}" class="h-32 rounded-lg object-cover">
                        <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                            <input type="checkbox" name="remove_cover_image" value="1" class="rounded border-rose-300 text-rose-600">
                            <span>Hapus gambar sampul</span>
                        </label>
                    </div>
                @endif
                <input id="cover_image" name="cover_image" type="file" accept="image/*" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
            </div>

            <div class="space-y-2">
                <label for="opening_audio" class="block text-sm font-semibold text-slate-700">Audio Pembuka Bab (MP3/WAV)</label>
                @if ($isEdit && $chapter->opening_audio_path)
                    <div class="p-3 rounded-xl bg-[#ECF9F2] border border-[#BCE8D1] space-y-2">
                        <audio controls class="w-full h-10">
                            <source src="{{ \App\Support\MediaUrl::resolve($chapter->opening_audio_path) }}">
                        </audio>
                        <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                            <input type="checkbox" name="remove_opening_audio" value="1" class="rounded border-rose-300 text-rose-600">
                            <span>Hapus audio pembuka</span>
                        </label>
                    </div>
                @endif
                <input id="opening_audio" name="opening_audio" type="file" accept="audio/*" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
            </div>
        </div>

        <label for="is_published" class="inline-flex items-center gap-2 pt-2 cursor-pointer">
            <input id="is_published" name="is_published" type="checkbox" value="1" {{ old('is_published', $chapter->is_published ?? true) ? 'checked' : '' }} class="rounded border-slate-300 text-[#288453] focus:ring-[#288453]">
            <span class="text-sm font-semibold text-slate-700">Publikasikan bab ini di halaman siswa</span>
        </label>
    </div>

    <!-- Tujuan Pembelajaran -->
    <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-lg font-bold text-[#1E293B]">2. Tujuan Pembelajaran</h2>
                <p class="text-xs text-slate-500">Ditampilkan sebagai kartu bernomor 01, 02, 03 dengan warna pastel.</p>
            </div>
            <button type="button" @click="objectives.push({ title: '', description: '', color: 'mint' })" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer">
                + Tambah Tujuan
            </button>
        </div>

        <div class="space-y-3">
            <template x-for="(obj, idx) in objectives" :key="idx">
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold text-slate-600" x-text="'Kartu ' + String(idx + 1).padStart(2, '0')"></span>
                        <button type="button" x-show="objectives.length > 1" @click="objectives.splice(idx, 1)" class="text-xs font-bold text-rose-600 hover:underline cursor-pointer">
                            Hapus
                        </button>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div class="md:col-span-2">
                            <input type="text" :name="'objectives[' + idx + '][title]'" x-model="obj.title" placeholder="Judul singkat tujuan" class="w-full rounded-xl border-slate-300 text-sm">
                        </div>
                        <div>
                            <select :name="'objectives[' + idx + '][color]'" x-model="obj.color" class="w-full rounded-xl border-slate-300 text-sm">
                                <option value="mint">Pastel Mint</option>
                                <option value="blue">Pastel Biru</option>
                                <option value="yellow">Pastel Kuning</option>
                                <option value="peach">Pastel Peach</option>
                            </select>
                        </div>
                    </div>
                    <textarea :name="'objectives[' + idx + '][description]'" x-model="obj.description" rows="2" placeholder="Penjelasan tujuan pembelajaran..." class="w-full rounded-xl border-slate-300 text-sm"></textarea>
                </div>
            </template>
        </div>

        <div class="pt-2 space-y-2">
            <label for="objectives_audio" class="block text-sm font-semibold text-slate-700">Audio Tujuan Pembelajaran (Opsional, MP3)</label>
            @if ($isEdit && $chapter->objectives_audio_path)
                <div class="p-3 rounded-xl bg-[#ECF9F2] border border-[#BCE8D1] space-y-2">
                    <audio controls class="w-full h-10"><source src="{{ \App\Support\MediaUrl::resolve($chapter->objectives_audio_path) }}"></audio>
                    <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                        <input type="checkbox" name="remove_objectives_audio" value="1" class="rounded border-rose-300 text-rose-600">
                        <span>Hapus audio tujuan</span>
                    </label>
                </div>
            @endif
            <input id="objectives_audio" name="objectives_audio" type="file" accept="audio/*" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
        </div>
    </div>

    <!-- Capaian Pembelajaran & Penutup -->
    <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 class="text-lg font-bold text-[#1E293B]">3. Capaian Pembelajaran &amp; Penutup</h2>

        <div>
            <label for="learning_outcome" class="block text-sm font-semibold text-slate-700 mb-1.5">Teks Capaian Pembelajaran</label>
            <textarea id="learning_outcome" name="learning_outcome" rows="3" class="w-full rounded-xl border-slate-300 focus:border-[#2277E0] focus:ring-[#2277E0]">{{ old('learning_outcome', $chapter->learning_outcome ?? '') }}</textarea>
        </div>

        <div class="space-y-2">
            <label for="learning_outcome_audio" class="block text-sm font-semibold text-slate-700">Audio Capaian Pembelajaran (Opsional, MP3)</label>
            @if ($isEdit && $chapter->learning_outcome_audio_path)
                <div class="p-3 rounded-xl bg-[#ECF9F2] border border-[#BCE8D1] space-y-2">
                    <audio controls class="w-full h-10"><source src="{{ \App\Support\MediaUrl::resolve($chapter->learning_outcome_audio_path) }}"></audio>
                    <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                        <input type="checkbox" name="remove_learning_outcome_audio" value="1" class="rounded border-rose-300 text-rose-600">
                        <span>Hapus audio capaian</span>
                    </label>
                </div>
            @endif
            <input id="learning_outcome_audio" name="learning_outcome_audio" type="file" accept="audio/*" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
        </div>

        <div class="pt-3 border-t border-slate-200 grid grid-cols-1 gap-4">
            <div>
                <label for="closing_title" class="block text-sm font-semibold text-slate-700 mb-1.5">Judul Halaman Penutup</label>
                <input id="closing_title" name="closing_title" type="text" value="{{ old('closing_title', $chapter->closing_title ?? 'Hebat! Petualangan Bab Ini Selesai') }}" class="w-full rounded-xl border-slate-300">
            </div>
            <div>
                <label for="closing_message" class="block text-sm font-semibold text-slate-700 mb-1.5">Pesan Penutup</label>
                <textarea id="closing_message" name="closing_message" rows="2" class="w-full rounded-xl border-slate-300">{{ old('closing_message', $chapter->closing_message ?? '') }}</textarea>
            </div>
            <div class="space-y-2">
                <label for="closing_audio" class="block text-sm font-semibold text-slate-700">Audio Penutup (Opsional, MP3)</label>
                @if ($isEdit && $chapter->closing_audio_path)
                    <div class="p-3 rounded-xl bg-[#ECF9F2] border border-[#BCE8D1] space-y-2">
                        <audio controls class="w-full h-10"><source src="{{ \App\Support\MediaUrl::resolve($chapter->closing_audio_path) }}"></audio>
                        <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                            <input type="checkbox" name="remove_closing_audio" value="1" class="rounded border-rose-300 text-rose-600">
                            <span>Hapus audio penutup</span>
                        </label>
                    </div>
                @endif
                <input id="closing_audio" name="closing_audio" type="file" accept="audio/*" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
            </div>
        </div>
    </div>

    <div class="flex items-center justify-end gap-3">
        <a href="{{ route('guru.chapters.index') }}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-sm font-semibold inline-flex items-center">
            Batal
        </a>
        <button type="submit" class="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white text-sm font-bold cursor-pointer">
            {{ $isEdit ? 'Simpan Perubahan Bab' : 'Buat Bab Audiobook' }}
        </button>
    </div>
</div>

