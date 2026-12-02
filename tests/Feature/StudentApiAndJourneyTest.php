<?php

namespace Tests\Feature;

use App\Models\Chapter;
use App\Models\Material;
use App\Models\Quiz;
use App\Models\QuizAttempt;
use App\Models\QuizAttemptAnswer;
use App\Models\SchoolClass;
use App\Models\Student;
use Database\Seeders\OpiniFaktaModuleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentApiAndJourneyTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_is_idempotent_and_public_portals_remain_accessible(): void
    {
        $this->seed(OpiniFaktaModuleSeeder::class);
        $this->seed(OpiniFaktaModuleSeeder::class);

        $this->assertEquals(1, Chapter::where('slug', 'opini-dan-fakta-kelas-5')->count());
        $this->assertEquals(1, SchoolClass::where('name', 'Kelas 5 SD')->count());

        $this->get('/')->assertOk()->assertSee('Petualangan Bahasa');
        $this->get('/student/login')->assertOk()->assertSee('Kelas 5 SD');
        $this->get('/login?role=teacher')->assertOk();
        $this->get('/login?role=admin')->assertOk();
    }

    public function test_unauthenticated_student_api_returns_json_401(): void
    {
        $this->getJson('/student/api/v1/bootstrap')->assertStatus(401);
    }

    public function test_full_student_learning_journey_and_quiz_api(): void
    {
        $this->seed(OpiniFaktaModuleSeeder::class);

        $schoolClass = SchoolClass::where('name', 'Kelas 5 SD')->firstOrFail();

        $loginResponse = $this->post('/student/login', [
            'name' => 'Bima Pratama',
            'class_id' => $schoolClass->id,
            'attendance_number' => '1',
        ]);
        $loginResponse->assertRedirect(route('student.dashboard'));

        $student = Student::where('student_code', 'KELAS5SD-01')->firstOrFail();
        $initialXp = (int) $student->xp;

        $bootstrap = $this->getJson('/student/api/v1/bootstrap')->assertOk()->json();
        $this->assertEquals('Bima Pratama', $bootstrap['student']['name']);
        $this->assertNotEmpty($bootstrap['modules']);
        $this->assertEquals('opini-dan-fakta-kelas-5', $bootstrap['modules'][0]['slug']);

        $moduleResponse = $this->getJson('/student/api/v1/modules/opini-dan-fakta-kelas-5')
            ->assertOk()
            ->json('module');

        $this->assertCount(4, $moduleResponse['stages']['tujuan']);
        $this->assertCount(3, $moduleResponse['stages']['capaian']);
        $this->assertCount(3, $moduleResponse['stages']['materi']);
        $this->assertCount(1, $moduleResponse['stages']['kuis']);
        $this->assertNotEmpty($moduleResponse['audio_playlist']);
        $this->assertNotEmpty($moduleResponse['stages']['materi'][0]['interactive_data']['flip_cards']);

        $firstMaterialId = $moduleResponse['stages']['materi'][0]['id'];
        $complete1 = $this->postJson("/student/api/v1/materials/{$firstMaterialId}/complete")
            ->assertOk()
            ->json();
        $this->assertEquals(10, $complete1['xp_awarded']);
        $this->assertEquals($initialXp + 10, $complete1['student']['xp']);

        // Idempotent second completion awards 0 extra XP
        $complete2 = $this->postJson("/student/api/v1/materials/{$firstMaterialId}/complete")
            ->assertOk()
            ->json();
        $this->assertEquals(0, $complete2['xp_awarded']);

        $quizId = $moduleResponse['stages']['kuis'][0]['id'];
        $quizPayload = $this->getJson("/student/api/v1/quizzes/{$quizId}")
            ->assertOk()
            ->json('quiz');
        $this->assertCount(6, $quizPayload['questions']);

        // Ensure is_correct is NOT exposed in quiz payload options before answering
        $this->assertArrayNotHasKey('is_correct', $quizPayload['questions'][0]['options'][0]);

        $quizModel = Quiz::with('questions.options')->findOrFail($quizId);
        $firstQuestion = $quizModel->questions->first();
        $correctOption = $firstQuestion->options->firstWhere('is_correct', true);

        $checkRes = $this->postJson("/student/api/v1/quizzes/{$quizId}/check-answer", [
            'question_id' => $firstQuestion->id,
            'option_id' => $correctOption->id,
        ])->assertOk()->json();

        $this->assertTrue($checkRes['is_correct']);
        $this->assertNotEmpty($checkRes['explanation']);

        $allCorrectAnswers = $quizModel->questions->map(function ($q) {
            return [
                'question_id' => $q->id,
                'option_id' => $q->options->firstWhere('is_correct', true)->id,
            ];
        })->values()->all();

        $submitRes = $this->postJson("/student/api/v1/quizzes/{$quizId}/submit", [
            'answers' => $allCorrectAnswers,
        ])->assertOk()->json();

        $this->assertEquals(100, $submitRes['attempt']['score']);
        $this->assertTrue($submitRes['attempt']['is_passed']);
        $this->assertEquals(50, $submitRes['xp_awarded']);

        $attempt = QuizAttempt::where('quiz_id', $quizId)->where('student_id', $student->id)->firstOrFail();
        $this->assertEquals(6, QuizAttemptAnswer::where('quiz_attempt_id', $attempt->id)->where('is_correct', true)->count());

        $leaderboard = $this->getJson('/student/api/v1/leaderboard')->assertOk()->json();
        $this->assertEquals('Kelas 5 SD', $leaderboard['class_name']);
        $this->assertNotEmpty($leaderboard['students']);
    }

    public function test_media_stream_blocks_traversal_and_serves_existing_audio(): void
    {
        $this->get('/media/../.env')->assertStatus(404);
        $this->get('/media/does-not-exist/file.mp3')->assertStatus(404);

        $sampleAudio = collect(glob(storage_path('app/public/materials/audio/*.mp3')))->first();
        if ($sampleAudio) {
            $basename = basename($sampleAudio);
            $this->get('/media/materials/audio/' . $basename)->assertOk();
        }
    }
}

