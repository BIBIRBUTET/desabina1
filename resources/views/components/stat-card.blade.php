@props([
    'label' => '',
    'nilai' => '',
    'keterangan' => '',
    'icon' => 'camera',
])

@php
    $icons = [
        'camera' => '<path d="M15 10.5 19.5 8v8L15 13.5"/><rect x="3" y="6" width="12" height="12" rx="2"/>',
        'signal' => '<path d="M5 18v-3M10 18v-6M15 18v-9M20 18V6"/>',
        'map' => '<path d="m9 4-6 2v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14"/>',
    ];
@endphp

<div class="relative overflow-hidden rounded-xl border border-gold/30 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-lg">
    <div class="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-green via-emerald to-gold"></div>

    <div class="flex items-start justify-between gap-4">
        <div class="min-w-0">
            <p class="text-xs font-semibold uppercase tracking-wider text-gray-500">{{ $label }}</p>
            <p class="mt-2 text-3xl font-bold text-green">{{ $nilai }}</p>
            @if ($keterangan)
                <p class="mt-1 text-xs text-gray-500">{{ $keterangan }}</p>
            @endif
        </div>

        <span class="grid size-11 shrink-0 place-items-center rounded-lg bg-green/10 text-emerald">
            <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                {!! $icons[$icon] ?? $icons['camera'] !!}
            </svg>
        </span>
    </div>
</div>
