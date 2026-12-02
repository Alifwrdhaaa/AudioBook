<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Petualangan Bahasa | Ruang Belajar Siswa</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700&family=Lexend:wght@400;500;600;700&display=swap" rel="stylesheet">
    @viteReactRefresh
    @vite(['resources/css/student.css', 'resources/js/student/main.jsx'])
</head>
<body class="bg-sb-paper text-sb-ink antialiased">
    <div id="student-app"></div>
    <script id="student-initial-context" type="application/json">@json($initialData)</script>
</body>
</html>

