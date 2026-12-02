<?php

namespace Tests\Feature;

use App\Models\AudiobookChapter;
use App\Models\AudiobookLesson;
use App\Models\AudiobookQuizQuestion;
use App\Models\AudiobookSetting;
use App\Models\User;
use Database\Seeders\AudiobookOpiniFaktaSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AudiobookPlatformTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_is_idempotent_and_student_endpoints_are_public(): void
    {
        $this->seed(AudiobookOpiniFaktaSeeder::class);
        $this->seed(AudiobookOpiniFaktaSeeder::class);

        $this->assertEquals(1, AudiobookChapter::where('slug', 'opini-dan-fakta')->count());
        $this->assertEquals(3, AudiobookLesson::count());
        $this->assertEquals(10, AudiobookQuizQuestion::count());

        $this->get('/')->assertOk()->assertSee('audiobook-app');
        $this->get('/bab/opini-dan-fakta')->assertOk()->assertSee('audiobook-app');

        $bootstrap = $this->getJson('/api/v1/audiobook/bootstrap')->assertOk()->json();
        $this->assertEquals('Petualangan Bahasa', $bootstrap['settings']['app_title']);
        $this->assertCount(1, $bootstrap['chapters']);
        $this->assertEquals('opini-dan-fakta', $bootstrap['chapters'][0]['slug']);
        $this->assertCount(3, $bootstrap['chapters'][0]['lessons']);
        $this->assertCount(10, $bootstrap['chapters'][0]['quiz_questions']);
        $this->assertEquals(9, $bootstrap['chapters'][0]['total_pages']);

        $this->getJson('/api/v1/audiobook/chapters/opini-dan-fakta')
            ->assertOk()
            ->assertJsonPath('chapter.title', 'Opini dan Fakta');
    }

    public function test_legacy_student_login_admin_and_register_routes_are_removed(): void
    {
        $this->get('/student/login')->assertStatus(404);
        $this->get('/admin/dashboard')->assertStatus(404);
        $this->get('/register')->assertStatus(404);
        $this->get('/guru/dashboard')->assertRedirect(route('guru.login'));
    }

    public function test_teacher_can_login_manage_settings_chapters_lessons_questions_and_profile(): void
    {
        Storage::fake('public');
        $this->seed(AudiobookOpiniFaktaSeeder::class);

        $teacher = User::where('email', 'guru@audiobook.my.id')->firstOrFail();

        $this->get('/guru/login')->assertOk();
        $this->post('/guru/login', [
            'email' => $teacher->email,
            'password' => 'password',
        ])->assertRedirect(route('guru.dashboard'));

        $this->get('/guru/dashboard')->assertOk()->assertSee('Opini dan Fakta');

        // 1. Settings & Global BGM upload
        $this->put('/guru/settings', [
            'app_title' => 'Petualangan Bahasa SD',
            'subject_label' => 'Bahasa Indonesia',
            'grade_label' => 'Kelas 5 SD',
            'footer_credit' => 'Bahasa Indonesia • Kelas 5 SD',
            'bgm_audio' => UploadedFile::fake()->create('bgm.mp3', 100, 'audio/mpeg'),
        ])->assertRedirect(route('guru.settings.edit'));

        $setting = AudiobookSetting::current()->fresh();
        $this->assertEquals('Petualangan Bahasa SD', $setting->app_title);
        $this->assertNotNull($setting->bgm_audio_path);
        Storage::disk('public')->assertExists($setting->bgm_audio_path);

        // 2. Chapter CRUD
        $this->post('/guru/chapters', [
            'badge_text' => 'BAB BARU',
            'title' => 'Teks Eksplanasi',
            'subtitle' => 'Mengenal Fenomena Alam',
            'tagline' => 'Mari belajar sebab dan akibat.',
            'objectives' => [
                ['title' => 'Memahami Teks', 'description' => 'Menjelaskan isi teks eksplanasi.', 'color' => 'mint'],
            ],
            'learning_outcome' => 'Siswa memahami teks eksplanasi.',
            'order_number' => 2,
            'is_published' => '1',
        ])->assertRedirect(route('guru.chapters.index'));

        $newChapter = AudiobookChapter::where('slug', 'teks-eksplanasi')->firstOrFail();

        // 3. Lesson CRUD inside Chapter
        $this->post("/guru/chapters/{$newChapter->id}/lessons", [
            'title' => 'Struktur Teks Eksplanasi',
            'subtitle' => 'Pernyataan umum dan deret penjelas',
            'content_html' => '<p>Teks eksplanasi menjelaskan proses terjadinya sesuatu.</p>',
            'highlight_title' => 'INGAT!',
            'highlight_body' => 'Gunakan kata hubung sebab akibat.',
            'image' => UploadedFile::fake()->image('diagram.png'),
            'audio' => UploadedFile::fake()->create('narasi.mp3', 120, 'audio/mpeg'),
            'order_number' => 1,
        ])->assertRedirect(route('guru.chapters.lessons.index', $newChapter));

        $lesson = AudiobookLesson::where('chapter_id', $newChapter->id)->firstOrFail();
        Storage::disk('public')->assertExists($lesson->image_path);
        Storage::disk('public')->assertExists($lesson->audio_path);

        // 4. Quiz Question CRUD inside Chapter
        $this->post("/guru/chapters/{$newChapter->id}/questions", [
            'question_text' => 'Bagian pembuka teks eksplanasi disebut pernyataan umum.',
            'explanation' => 'Benar, pernyataan umum memperkenalkan topik.',
            'order_number' => 1,
            'correct_option' => 0,
            'options' => [
                ['option_text' => 'BENAR', 'color_key' => 'blue'],
                ['option_text' => 'SALAH', 'color_key' => 'coral'],
            ],
        ])->assertRedirect(route('guru.chapters.questions.index', $newChapter));

        $this->assertEquals(1, $newChapter->quizQuestions()->count());

        // 5. Teacher Profile & Password Update
        $this->put('/guru/profile', [
            'name' => 'Ibu Maziyah Zainiena',
            'email' => $teacher->email,
        ])->assertRedirect(route('guru.profile.edit'));

        $this->put('/guru/profile/password', [
            'current_password' => 'password',
            'password' => 'rahasia123',
            'password_confirmation' => 'rahasia123',
        ])->assertRedirect(route('guru.profile.edit'));

        $this->assertTrue(Hash::check('rahasia123', $teacher->fresh()->password));
    }

    public function test_media_stream_blocks_traversal_and_serves_existing_files(): void
    {
        $this->get('/media/../.env')->assertStatus(404);
        $this->get('/media/missing/audio.mp3')->assertStatus(404);

        $sampleAudio = collect(glob(storage_path('app/public/materials/audio/*.mp3')))->first();
        if ($sampleAudio) {
            $this->get('/media/materials/audio/' . basename($sampleAudio))->assertOk();
        }
    }
}

