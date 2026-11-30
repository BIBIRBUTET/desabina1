@props([
    'kamera' => [],
    'wilayahNama' => '',
])

<article data-camera-card data-card-wilayah="{{ $kamera['wilayah'] ?? '' }}" class="group overflow-hidden rounded-xl border border-gold/30 bg-white shadow-sm transition duration-200 hover:-translate-y-1 hover:border-gold hover:shadow-xl">
    {{-- Placeholder embed NVR Adhua: ganti dengan iframe / HLS player ketika stream tersedia --}}
    <div data-player class="relative aspect-video w-full overflow-hidden bg-dark" data-stream="{{ $kamera['stream'] ?? '' }}">
        <div class="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_center,rgba(21,128,61,0.30),transparent_65%)]">
            <svg class="size-14 text-white/20 transition-colors duration-200 group-hover:text-goldLight/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">
                <rect x="3" y="6" width="12" height="12" rx="2"/>
                <path d="M15 10.5 20 8v8l-5-2.5"/>
                <path d="M8 11h2v2H8z"/>
            </svg>
        </div>

        <div class="absolute left-3 top-3">
            <x-status-badge :status="$kamera['status'] ?? 'LIVE'" />
        </div>

        <span class="absolute right-3 top-3 rounded bg-black/55 px-2 py-1 text-[11px] font-semibold tracking-wide text-goldLight">
            {{ $kamera['id'] ?? 'CAM' }}
        </span>

        <div class="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-3 pb-3 pt-10">
            <p class="min-w-0 truncate text-sm font-semibold text-white">{{ $kamera['nama'] ?? 'Titik Kamera' }}</p>
            <button type="button"
                onclick="this.closest('[data-camera-card]').querySelector('[data-player]').requestFullscreen?.()"
                class="grid size-8 shrink-0 place-items-center rounded-md border border-white/30 bg-black/50 text-white transition-colors hover:border-gold hover:text-goldLight focus:outline-none focus-visible:ring-2 focus-visible:ring-goldLight"
                aria-label="Tampilkan layar penuh" title="Layar penuh">
                <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">
                    <path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/>
                </svg>
            </button>
        </div>
    </div>

    <div class="flex items-center justify-between gap-3 px-4 py-3">
        <div class="min-w-0">
            <p class="truncate text-sm font-semibold text-dark">{{ $kamera['nama'] ?? 'Titik Kamera' }}</p>
            <p class="truncate text-xs text-gray-500">{{ $wilayahNama ?: 'Wilayah belum ditentukan' }} · NVR Adhua</p>
        </div>
        <span class="shrink-0 rounded-md bg-green/10 px-2 py-1 text-[11px] font-medium text-green">16:9</span>
    </div>
</article>
