<x-app-layout title="Monitoring CCTV - Desa Binaan">
    @php
        $petaWilayah = collect($wilayah)->pluck('nama', 'id');
    @endphp

    {{-- Header halaman --}}
    <section class="border-b-4 border-gold bg-green py-10 text-white">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <nav class="flex items-center gap-2 text-xs text-white/60" aria-label="Breadcrumb">
                <a href="{{ route('home') }}" class="hover:text-goldLight">Beranda</a>
                <span aria-hidden="true">/</span>
                <span class="text-white/80">Monitoring CCTV</span>
            </nav>
            <h1 class="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Monitoring <span class="text-goldLight">CCTV Desa</span>
            </h1>
            <p class="mt-2 max-w-2xl text-sm leading-relaxed text-white/75">
                Pantau titik-titik kamera di seluruh dusun. Area pemutar video di bawah merupakan placeholder yang siap disambungkan ke stream NVR Adhua (iframe / HLS / RTSP).
            </p>
        </div>
    </section>

    <section class="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-labelledby="daftar-kamera-title">
        <div class="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
                <h2 id="daftar-kamera-title" class="text-xl font-bold text-green sm:text-2xl">Daftar Kamera</h2>
                <p class="mt-1 text-sm text-gray-500">{{ count($kameras) }} titik terdaftar · klik filter untuk memilih wilayah/dusun</p>
            </div>

            <div class="flex flex-wrap gap-2" role="group" aria-label="Filter wilayah">
                @foreach ($wilayah as $item)
                    <button type="button"
                        data-filter="{{ $item['id'] }}"
                        aria-pressed="{{ $loop->first ? 'true' : 'false' }}"
                        @class([
                            'rounded-md border px-3 py-2 text-xs font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald',
                            'border-emerald bg-emerald text-white' => $loop->first,
                            'border-gold/40 bg-white text-dark hover:border-gold hover:bg-gold/10' => ! $loop->first,
                        ])>
                        {{ $item['nama'] }}
                    </button>
                @endforeach
            </div>
        </div>

        <div class="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            @foreach ($kameras as $kamera)
                <x-camera-card
                    :kamera="$kamera"
                    :wilayah-nama="$petaWilayah[$kamera['wilayah']] ?? ''"
                />
            @endforeach
        </div>

        <p class="mt-8 rounded-lg border border-gold/30 bg-gold/5 px-4 py-3 text-xs leading-relaxed text-gray-600">
            <span class="font-semibold text-green">Catatan integrasi:</span> ganti area berlatar gelap pada kartu dengan embed player NVR Adhua setelah URL stream tersedia. Tombol layar penuh sudah disiapkan pada setiap kartu.
        </p>
    </section>

    @push('scripts')
        <script>
            document.addEventListener('DOMContentLoaded', function () {
                const filters = document.querySelectorAll('[data-filter]');
                const cards = document.querySelectorAll('[data-card-wilayah]');

                filters.forEach(function (filter) {
                    filter.addEventListener('click', function () {
                        const selected = filter.dataset.filter;

                        filters.forEach(function (item) {
                            const active = item === filter;
                            item.classList.toggle('bg-emerald', active);
                            item.classList.toggle('border-emerald', active);
                            item.classList.toggle('text-white', active);
                            item.classList.toggle('bg-white', ! active);
                            item.classList.toggle('border-gold/40', ! active);
                            item.classList.toggle('text-dark', ! active);
                            item.classList.toggle('hover:border-gold', ! active);
                            item.classList.toggle('hover:bg-gold/10', ! active);
                            item.setAttribute('aria-pressed', active ? 'true' : 'false');
                        });

                        cards.forEach(function (card) {
                            card.hidden = selected !== 'semua' && card.dataset.cardWilayah !== selected;
                        });
                    });
                });
            });
        </script>
    @endpush
</x-app-layout>
