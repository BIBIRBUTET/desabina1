@props(['status' => 'LIVE'])

@php
    $isLive = strtoupper((string) $status) === 'LIVE';
    $badgeClass = 'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider '
        . ($isLive
            ? 'bg-emerald/15 text-emerald ring-1 ring-emerald/40'
            : 'bg-gold/15 text-goldLight ring-1 ring-gold/40');
@endphp

<span {{ $attributes->merge(['class' => $badgeClass]) }}>
    <span @class([
        'size-1.5 animate-pulse rounded-full',
        'bg-emerald' => $isLive,
        'bg-gold' => ! $isLive,
    ])></span>
    {{ $status }}
</span>
