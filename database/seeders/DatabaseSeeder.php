<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        \App\Models\AcademicYear::firstOrCreate(
            ['name' => '2026/2027'],
            ['is_active' => true]
        );

        $majors = ['RPL', 'TKJ', 'Multimedia', 'Akuntansi', 'Pemasaran'];
        foreach ($majors as $major) {
            \App\Models\Major::firstOrCreate(['name' => $major]);
        }

        User::firstOrCreate(
            ['email' => 'admin@belajaronline.com'],
            [
                'name' => 'Administrator',
                'password' => bcrypt('password'),
                'role' => 'admin',
            ]
        );

        $teacher = User::firstOrCreate(
            ['email' => 'teacher@belajaronline.com'],
            [
                'name' => 'Budi Santoso',
                'password' => bcrypt('password'),
                'role' => 'teacher',
                'subject' => 'Pemrograman',
                'gender' => 'Laki-laki',
            ]
        );

        $rplMajor = \App\Models\Major::where('name', 'RPL')->first();
        if ($rplMajor) {
            $teacher->majors()->syncWithoutDetaching([$rplMajor->id]);
        }

        $class7A = \App\Models\SchoolClass::firstOrCreate(['name' => '7A']);
        $class7B = \App\Models\SchoolClass::firstOrCreate(['name' => '7B']);
        $classRPL = \App\Models\SchoolClass::firstOrCreate(['name' => 'X RPL 1']);
        $classRPL->teachers()->syncWithoutDetaching([$teacher->id]);

        $masterMath = \App\Models\MasterSubject::firstOrCreate(['name' => 'Matematika']);
        $masterIndo = \App\Models\MasterSubject::firstOrCreate(['name' => 'Bahasa Indonesia']);

        $subjectMath = \App\Models\Subject::firstOrCreate(
            ['name' => $masterMath->name, 'school_class_id' => $classRPL->id],
            ['teacher_id' => $teacher->id]
        );
        $subjectIndo = \App\Models\Subject::firstOrCreate(
            ['name' => $masterIndo->name, 'school_class_id' => $classRPL->id],
            ['teacher_id' => $teacher->id]
        );

        \App\Models\Schedule::firstOrCreate([
            'school_class_id' => $classRPL->id,
            'subject_id' => $subjectMath->id,
            'day_of_week' => 'Senin',
        ]);
        \App\Models\Schedule::firstOrCreate([
            'school_class_id' => $classRPL->id,
            'subject_id' => $subjectIndo->id,
            'day_of_week' => 'Senin',
        ]);
        \App\Models\Schedule::firstOrCreate([
            'school_class_id' => $classRPL->id,
            'subject_id' => $subjectMath->id,
            'day_of_week' => 'Selasa',
        ]);

        \App\Models\Student::firstOrCreate(
            ['student_code' => 'STUDENT123'],
            [
                'name' => 'Muhammad Alief Wardana',
                'class_id' => $classRPL->id,
                'attendance_number' => '12',
            ]
        );

        $this->call(OpiniFaktaModuleSeeder::class);
    }
}
