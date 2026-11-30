@props([
    'title' => null,
    'description' => null,
    'hideSiteChrome' => false,
])

{{-- Membungkus kerangka utama di resources/views/layouts/app.blade.php --}}
@include('layouts.app', [
    'title' => $title,
    'description' => $description,
    'hideSiteChrome' => $hideSiteChrome,
    'slot' => $slot,
])
