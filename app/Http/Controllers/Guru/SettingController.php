<?php

namespace App\Http\Controllers\Guru;

use App\Http\Controllers\Controller;
use App\Models\AudiobookSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\View\View;

class SettingController extends Controller
{
    public function edit(): View
    {
        $settings = AudiobookSetting::current();

        return view('guru.settings', compact('settings'));
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'app_title' => ['required', 'string', 'max:120'],
            'subject_label' => ['required', 'string', 'max:120'],
            'grade_label' => ['required', 'string', 'max:120'],
            'footer_credit' => ['required', 'string', 'max:255'],
            'bgm_audio' => ['nullable', 'file', 'mimes:mp3,wav,ogg,m4a,aac', 'max:20480'],
        ]);

        $settings = AudiobookSetting::current();

        if ($request->boolean('remove_bgm_audio') && $settings->bgm_audio_path) {
            Storage::disk('public')->delete($settings->bgm_audio_path);
            $settings->bgm_audio_path = null;
        }

        if ($request->hasFile('bgm_audio')) {
            if ($settings->bgm_audio_path) {
                Storage::disk('public')->delete($settings->bgm_audio_path);
            }
            $settings->bgm_audio_path = $request->file('bgm_audio')->store('audiobook/bgm', 'public');
        }

        $settings->update([
            'app_title' => $validated['app_title'],
            'subject_label' => $validated['subject_label'],
            'grade_label' => $validated['grade_label'],
            'footer_credit' => $validated['footer_credit'],
            'bgm_audio_path' => $settings->bgm_audio_path,
        ]);

        return redirect()
            ->route('guru.settings.edit')
            ->with('success', 'Pengaturan global dan musik latar berhasil disimpan.');
    }
}

