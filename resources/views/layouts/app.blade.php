<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="{{ $description ?? 'Sistem Informasi & Monitoring CCTV Desa untuk keamanan lingkungan, didukung perangkat keras dan NVR Adhua.' }}">
    <title>{{ $title ?? 'Sistem Informasi & Monitoring CCTV Desa' }}</title>

    <link rel="icon" href="/favicon.ico" sizes="any">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png">

    {{-- Font bawaan Starter Kit (Instrument Sans) --}}
    @fonts
    @vite(['resources/css/app.css'])
</head>
<body class="flex min-h-screen flex-col bg-white font-sans text-dark antialiased">
    @unless($hideSiteChrome ?? false)
        @include('partials.navbar')
    @endunless

    <main class="flex-1">
        {{ $slot }}
    </main>

    @unless($hideSiteChrome ?? false)
        @include('partials.footer')
    @endunless

    @stack('scripts')
</body>
</html>
