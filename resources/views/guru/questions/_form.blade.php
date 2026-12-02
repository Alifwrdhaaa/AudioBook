@php
    $isEdit = isset($question);
    $initialOptions = old('options');
    $initialCorrect = old('correct_option');

    if (!$initialOptions) {
        if ($isEdit && $question->options->isNotEmpty()) {
            $initialOptions = $question->options->map(fn ($o) => [
                'option_text' => $o->option_text,
                'color_key' => $o->color_key ?: 'blue',
            ])->values()->all();
            $foundCorrect = $question->options->search(fn ($o) => (bool) $o->is_correct);
            $initialCorrect = $foundCorrect !== false ? $foundCorrect : 0;
        } else {
            $initialOptions = [
                ['option_text' => 'OPINI', 'color_key' => 'coral'],
                ['option_text' => 'FAKTA', 'color_key' => 'blue'],
            ];
            $initialCorrect = 0;
        }
    }
@endphp

<div
    class="space-y-6"
    x-data="{
        options: @js(array_values($initialOptions)),
        correctOption: {{ (int) ($initialCorrect ?? 0) }}
    }"
>
    <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="md:col-span-3">
                <label for="question_text" class="block text-sm font-semibold text-slate-700 mb-1.5">Pertanyaan / Kalimat Soal *</label>
                <textarea id="question_text" name="question_text" rows="3" required class="w-full rounded-xl border-slate-300">{{ old('question_text', $question->question_text ?? '') }}</textarea>
            </div>
            <div>
                <label for="order_number" class="block text-sm font-semibold text-slate-700 mb-1.5">Nomor Urut</label>
                <input id="order_number" name="order_number" type="number" min="1" value="{{ old('order_number', $question->order_number ?? ($nextOrder ?? 1)) }}" class="w-full rounded-xl border-slate-300">
            </div>
        </div>

        <div>
            <label for="explanation" class="block text-sm font-semibold text-slate-700 mb-1.5">Penjelasan Jawaban (Muncul setelah siswa menjawab)</label>
            <textarea id="explanation" name="explanation" rows="2" placeholder="Contoh: Kalimat tersebut fakta karena dapat dibuktikan dengan tanggal resmi." class="w-full rounded-xl border-slate-300">{{ old('explanation', $question->explanation ?? '') }}</textarea>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div class="space-y-2">
                <label for="image" class="block text-sm font-semibold text-slate-700">Gambar Pendukung Soal (Opsional)</label>
                @if ($isEdit && $question->image_path)
                    <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                        <img src="{{ \App\Support\MediaUrl::resolve($question->image_path) }}" alt="Gambar soal" class="h-28 rounded-lg object-cover">
                        <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                            <input type="checkbox" name="remove_image" value="1" class="rounded border-rose-300 text-rose-600">
                            <span>Hapus gambar soal</span>
                        </label>
                    </div>
                @endif
                <input id="image" name="image" type="file" accept="image/*" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
            </div>

            <div class="space-y-2">
                <label for="audio" class="block text-sm font-semibold text-slate-700">Audio Soal (Opsional, MP3/WAV)</label>
                @if ($isEdit && $question->audio_path)
                    <div class="p-3 rounded-xl bg-[#ECF9F2] border border-[#BCE8D1] space-y-2">
                        <audio controls class="w-full h-10"><source src="{{ \App\Support\MediaUrl::resolve($question->audio_path) }}"></audio>
                        <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                            <input type="checkbox" name="remove_audio" value="1" class="rounded border-rose-300 text-rose-600">
                            <span>Hapus audio soal</span>
                        </label>
                    </div>
                @endif
                <input id="audio" name="audio" type="file" accept="audio/*" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
            </div>
        </div>
    </div>

    <!-- Dynamic Options -->
    <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-lg font-bold text-[#1E293B]">Pilihan Jawaban (2 sampai 4 Opsi)</h2>
                <p class="text-xs text-slate-500">Pilih tombol radio di sebelah kiri untuk menentukan jawaban yang benar.</p>
            </div>
            <button
                type="button"
                x-show="options.length < 4"
                @click="options.push({ option_text: '', color_key: options.length === 2 ? 'green' : 'amber' })"
                class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
            >
                + Tambah Opsi
            </button>
        </div>

        <div class="space-y-3">
            <template x-for="(opt, idx) in options" :key="idx">
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-3">
                    <label class="inline-flex items-center gap-2 text-xs font-bold text-[#288453] shrink-0 cursor-pointer">
                        <input
                            type="radio"
                            name="correct_option"
                            :value="idx"
                            x-model.number="correctOption"
                            class="text-[#288453] focus:ring-[#288453]"
                        >
                        <span>Benar</span>
                    </label>

                    <input
                        type="text"
                        required
                        :name="'options[' + idx + '][option_text]'"
                        x-model="opt.option_text"
                        placeholder="Teks pilihan jawaban"
                        class="flex-1 rounded-xl border-slate-300 text-sm"
                    >

                    <select :name="'options[' + idx + '][color_key]'" x-model="opt.color_key" class="rounded-xl border-slate-300 text-sm">
                        <option value="coral">Merah Koral</option>
                        <option value="blue">Biru Langit</option>
                        <option value="green">Hijau Segar</option>
                        <option value="amber">Kuning Emas</option>
                    </select>

                    <button
                        type="button"
                        x-show="options.length > 2"
                        @click="options.splice(idx, 1); if (correctOption >= options.length) correctOption = 0;"
                        class="text-xs font-bold text-rose-600 hover:underline cursor-pointer shrink-0"
                    >
                        Hapus
                    </button>
                </div>
            </template>
        </div>
    </div>

    <div class="flex items-center justify-end gap-3">
        <a href="{{ route('guru.chapters.questions.index', $chapter) }}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-sm font-semibold inline-flex items-center">
            Batal
        </a>
        <button type="submit" class="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white text-sm font-bold cursor-pointer">
            {{ $isEdit ? 'Simpan Perubahan Soal' : 'Simpan Soal Kuis' }}
        </button>
    </div>
</div>

