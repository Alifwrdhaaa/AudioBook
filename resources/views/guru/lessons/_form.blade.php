@php
    $isEdit = isset($lesson);
    $isUrlVideo = $isEdit && $lesson->video_path && \Illuminate\Support\Str::startsWith($lesson->video_path, ['http://', 'https://']);
    $defaultCards = old('cards', $isEdit && !empty($lesson->interactive_cards) ? $lesson->interactive_cards : []);
@endphp

@push('head')
    <link href="https://cdn.quilljs.com/1.3.7/quill.snow.css" rel="stylesheet">
@endpush

<div
    class="space-y-6"
    x-data="{
        videoSource: '{{ old('video_source', $isUrlVideo ? 'url' : 'upload') }}',
        cards: @js(array_values($defaultCards))
    }"
>
    <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 class="text-lg font-bold text-[#1E293B]">Informasi Halaman Materi</h2>

        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div class="md:col-span-3">
                <label for="title" class="block text-sm font-semibold text-slate-700 mb-1.5">Judul Sub-Bab / Materi *</label>
                <input id="title" name="title" type="text" required value="{{ old('title', $lesson->title ?? '') }}" placeholder="Contoh: Apa Itu Opini dan Fakta?" class="w-full rounded-xl border-slate-300">
            </div>
            <div>
                <label for="order_number" class="block text-sm font-semibold text-slate-700 mb-1.5">Urutan</label>
                <input id="order_number" name="order_number" type="number" min="1" value="{{ old('order_number', $lesson->order_number ?? ($nextOrder ?? 1)) }}" class="w-full rounded-xl border-slate-300">
            </div>
        </div>

        <div>
            <label for="subtitle" class="block text-sm font-semibold text-slate-700 mb-1.5">Subjudul Singkat (Opsional)</label>
            <input id="subtitle" name="subtitle" type="text" value="{{ old('subtitle', $lesson->subtitle ?? '') }}" class="w-full rounded-xl border-slate-300">
        </div>

        <div>
            <label for="lesson-quill-editor" class="block text-sm font-semibold text-slate-700 mb-1.5">Isi Materi Tertulis</label>
            <input type="hidden" name="content_html" id="content_html" value="{{ old('content_html', $lesson->content_html ?? '') }}">
            <div class="rounded-xl border border-slate-300 bg-white overflow-hidden">
                <div id="lesson-quill-editor" style="min-height: 240px; font-size: 15px;"></div>
            </div>
        </div>

        <!-- Highlight Callout (INGAT!) -->
        <div class="p-4 rounded-xl bg-[#FFF8E6] border border-[#F7DF9C] space-y-3">
            <h3 class="text-sm font-bold text-[#1E293B]">Kotak Sorotan (Opsional, contoh: INGAT!)</h3>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                    <label for="highlight_title" class="block text-xs font-semibold text-slate-700 mb-1">Judul Sorotan</label>
                    <input id="highlight_title" name="highlight_title" type="text" value="{{ old('highlight_title', $lesson->highlight_title ?? 'INGAT!') }}" class="w-full rounded-xl border-slate-300 text-sm">
                </div>
                <div class="md:col-span-2">
                    <label for="highlight_body" class="block text-xs font-semibold text-slate-700 mb-1">Isi Pesan Penting</label>
                    <textarea id="highlight_body" name="highlight_body" rows="2" class="w-full rounded-xl border-slate-300 text-sm">{{ old('highlight_body', $lesson->highlight_body ?? '') }}</textarea>
                </div>
            </div>
        </div>
    </div>

    <!-- Interactive Cards Builder -->
    <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
                <h2 class="text-lg font-bold text-[#1E293B]">Kartu Interaktif (Opsional)</h2>
                <p class="text-xs text-slate-500">Tambahkan kartu perbandingan berdampingan atau kartu ketuk-untuk-balik.</p>
            </div>
            <button type="button" @click="cards.push({ type: 'flip', badge: 'FAKTA', color: 'mint', front: '', back: '' })" class="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer">
                + Tambah Kartu
            </button>
        </div>

        <div class="space-y-3" x-show="cards.length > 0">
            <template x-for="(card, idx) in cards" :key="idx">
                <div class="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div class="flex items-center justify-between gap-2">
                        <span class="text-xs font-bold text-slate-600" x-text="'Kartu #' + (idx + 1)"></span>
                        <button type="button" @click="cards.splice(idx, 1)" class="text-xs font-bold text-rose-600 hover:underline cursor-pointer">Hapus</button>
                    </div>
                    <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <select :name="'cards[' + idx + '][type]'" x-model="card.type" class="rounded-xl border-slate-300 text-sm">
                            <option value="flip">Kartu Ketuk-Balik</option>
                            <option value="comparison">Kartu Perbandingan</option>
                        </select>
                        <input type="text" :name="'cards[' + idx + '][badge]'" x-model="card.badge" placeholder="Label (mis. FAKTA / OPINI)" class="rounded-xl border-slate-300 text-sm">
                        <select :name="'cards[' + idx + '][color]'" x-model="card.color" class="rounded-xl border-slate-300 text-sm">
                            <option value="mint">Pastel Mint</option>
                            <option value="blue">Pastel Biru</option>
                            <option value="yellow">Pastel Kuning</option>
                            <option value="peach">Pastel Peach</option>
                        </select>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <textarea :name="'cards[' + idx + '][front]'" x-model="card.front" rows="2" placeholder="Sisi depan / kalimat contoh..." class="rounded-xl border-slate-300 text-sm"></textarea>
                        <textarea :name="'cards[' + idx + '][back]'" x-model="card.back" rows="2" placeholder="Penjelasan / sisi belakang..." class="rounded-xl border-slate-300 text-sm"></textarea>
                    </div>
                </div>
            </template>
        </div>
    </div>

    <!-- Media Uploads (Audio, Image, Video) -->
    <div class="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
        <h2 class="text-lg font-bold text-[#1E293B]">Media Pendukung (Audio Narasi, Gambar, Video)</h2>

        <!-- Audio MP3 -->
        <div class="space-y-2 pb-5 border-b border-slate-200">
            <label for="audio" class="block text-sm font-semibold text-slate-700">Audio Narasi Halaman Ini (MP3/WAV, maks 20MB)</label>
            @if ($isEdit && $lesson->audio_path)
                <div class="p-3 rounded-xl bg-[#ECF9F2] border border-[#BCE8D1] space-y-2">
                    <audio controls class="w-full h-10"><source src="{{ \App\Support\MediaUrl::resolve($lesson->audio_path) }}"></audio>
                    <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                        <input type="checkbox" name="remove_audio" value="1" class="rounded border-rose-300 text-rose-600">
                        <span>Hapus audio materi ini</span>
                    </label>
                </div>
            @endif
            <input id="audio" name="audio" type="file" accept="audio/*" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
        </div>

        <!-- Image -->
        <div class="space-y-3 pb-5 border-b border-slate-200">
            <label for="image" class="block text-sm font-semibold text-slate-700">Gambar Ilustrasi / Foto Materi (JPG/PNG/WEBP)</label>
            @if ($isEdit && $lesson->image_path)
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <img src="{{ \App\Support\MediaUrl::resolve($lesson->image_path) }}" alt="{{ $lesson->image_caption ?: $lesson->title }}" class="h-36 rounded-lg object-cover">
                    <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                        <input type="checkbox" name="remove_image" value="1" class="rounded border-rose-300 text-rose-600">
                        <span>Hapus gambar ini</span>
                    </label>
                </div>
            @endif
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input id="image" name="image" type="file" accept="image/*" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
                <input name="image_caption" type="text" value="{{ old('image_caption', $lesson->image_caption ?? '') }}" placeholder="Keterangan gambar (opsional)" class="rounded-xl border-slate-300 text-sm">
            </div>
        </div>

        <!-- Video -->
        <div class="space-y-3">
            <span class="block text-sm font-semibold text-slate-700">Video Pembelajaran (Opsional)</span>
            @if ($isEdit && $lesson->video_path)
                <div class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <p class="text-xs font-semibold text-slate-700">
                        Video saat ini:
                        <span class="text-[#1C64C2]">{{ $lesson->video_path }}</span>
                    </p>
                    <label class="inline-flex items-center gap-2 text-xs font-semibold text-rose-700 cursor-pointer">
                        <input type="checkbox" name="remove_video" value="1" class="rounded border-rose-300 text-rose-600">
                        <span>Hapus video ini</span>
                    </label>
                </div>
            @endif

            <div class="flex gap-4">
                <label class="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                    <input type="radio" name="video_source" value="upload" x-model="videoSource" class="text-[#288453]">
                    <span>Unggah File MP4</span>
                </label>
                <label class="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 cursor-pointer">
                    <input type="radio" name="video_source" value="url" x-model="videoSource" class="text-[#288453]">
                    <span>Tautan YouTube</span>
                </label>
            </div>

            <div x-show="videoSource === 'upload'">
                <input id="video_file" name="video_file" type="file" accept="video/mp4,video/webm,video/quicktime" class="block w-full text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:bg-slate-100 file:font-semibold">
                <p class="text-xs text-slate-500 mt-1">Format MP4/WEBM, ukuran maksimal 30MB.</p>
            </div>

            <div x-show="videoSource === 'url'" x-cloak>
                <input id="video_url" name="video_url" type="url" value="{{ old('video_url', $isUrlVideo ? $lesson->video_path : '') }}" placeholder="https://www.youtube.com/watch?v=..." class="w-full rounded-xl border-slate-300 text-sm">
            </div>
        </div>
    </div>

    <div class="flex items-center justify-end gap-3">
        <a href="{{ route('guru.chapters.lessons.index', $chapter) }}" class="min-h-[44px] px-5 py-2.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-sm font-semibold inline-flex items-center">
            Batal
        </a>
        <button type="submit" class="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#288453] hover:bg-[#216E45] text-white text-sm font-bold cursor-pointer">
            {{ $isEdit ? 'Simpan Perubahan Materi' : 'Simpan Halaman Materi' }}
        </button>
    </div>
</div>

@push('scripts')
<script src="https://cdn.quilljs.com/1.3.7/quill.min.js" defer></script>
<script defer>
    document.addEventListener('DOMContentLoaded', function () {
        if (typeof Quill === 'undefined') return;
        const hiddenInput = document.getElementById('content_html');
        const quill = new Quill('#lesson-quill-editor', {
            theme: 'snow',
            placeholder: 'Tulis penjelasan materi di sini...',
            modules: {
                toolbar: [
                    [{ header: [2, 3, false] }],
                    ['bold', 'italic', 'underline'],
                    [{ list: 'ordered' }, { list: 'bullet' }],
                    ['clean']
                ]
            }
        });
        if (hiddenInput.value) {
            quill.clipboard.dangerouslyPasteHTML(hiddenInput.value);
        }
        quill.on('text-change', function () {
            const html = quill.root.innerHTML;
            hiddenInput.value = html === '<p><br></p>' ? '' : html;
        });
    });
</script>
@endpush

