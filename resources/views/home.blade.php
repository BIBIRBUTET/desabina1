<x-app-layout title="Beranda - Monitoring CCTV Desa">
    {{-- Hero --}}
    <section class="relative overflow-hidden bg-green text-white">
        <div class="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full border border-gold/20"></div>
        <div class="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full border border-gold/10"></div>

        <div class="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
            <div>
                <span class="inline-flex items-center gap-2 rounded-full border border-gold/60 bg-white/5 px-3 py-1 text-xs font-semibold text-goldLight">
                    <span class="size-1.5 rounded-full bg-gold"></span>
                    Program Pengabdian Masyarakat
                </span>

                <h1 class="mt-6 text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                    Keamanan Lingkungan melalui
                    <span class="text-goldLight">Monitoring CCTV Desa</span>
                </h1>

                <p class="mt-5 max-w-xl text-sm leading-relaxed text-white/75 sm:text-base">
                    Program pemasangan kamera pengawas di titik-titik strategis desa untuk membantu pemerintah desa dan warga memantau kondisi lingkungan secara real-time, setiap saat.
                </p>

                <div class="mt-8 flex flex-col gap-3 sm:flex-row">
                    <a href="{{ route('monitoring') }}" class="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald/20 transition duration-200 hover:bg-emerald/90 hover:shadow-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-goldLight">
                        Lihat Monitoring CCTV
                        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                            <path d="M5 12h14m-6-6 6 6-6 6"/>
                        </svg>
                    </a>
                    <a href="#titik-lokasi" class="inline-flex items-center justify-center gap-2 rounded-lg border border-gold px-5 py-3 text-sm font-semibold text-goldLight transition duration-200 hover:bg-gold hover:text-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-goldLight">
                        Lihat Titik Lokasi
                    </a>
                </div>

                <p class="mt-7 text-xs text-white/60">
                    Perangkat keras dan NVR disediakan oleh mitra vendor
                    <span class="font-semibold text-goldLight">Adhua</span>.
                </p>
            </div>

            {{-- Ilustrasi frame monitoring --}}
            <div class="relative mx-auto w-full max-w-lg">
                <div class="rounded-2xl border border-gold/40 bg-dark/80 p-3 shadow-2xl shadow-black/30">
                    <div class="flex items-center justify-between px-1 pb-3">
                        <div class="flex items-center gap-1.5">
                            <span class="size-2 rounded-full bg-gold"></span>
                            <span class="size-2 rounded-full bg-gold/60"></span>
                            <span class="size-2 rounded-full bg-gold/30"></span>
                        </div>
                        <span class="text-[11px] font-medium tracking-wide text-goldLight">NVR ADHUA · LIVE VIEW</span>
                    </div>
                    <div class="relative grid aspect-video place-items-center overflow-hidden rounded-lg bg-dark">
                        <div class="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(21,128,61,0.25),transparent_70%)]"></div>
                        <svg class="relative size-20 text-white/15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" aria-hidden="true">
                            <rect x="3" y="6" width="12" height="12" rx="2"/>
                            <path d="M15 10.5 20 8v8l-5-2.5"/>
                        </svg>
                        <span class="absolute bottom-3 left-3 rounded bg-black/50 px-2 py-1 text-[11px] font-semibold text-white/80">CAM-01 · Balai Desa</span>
                        <span class="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-emerald px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                            <span class="size-1.5 animate-pulse rounded-full bg-white"></span>
                            LIVE
                        </span>
                    </div>
                </div>
                <div class="absolute -bottom-5 -left-5 hidden rounded-lg border border-gold/40 bg-emerald px-4 py-3 text-xs font-semibold text-white shadow-lg sm:block">
                    24 jam · Siap dipantau
                </div>
            </div>
        </div>
    </section>

    {{-- Statistik ringkas --}}
    <section class="bg-gray-50 py-14 sm:py-16" aria-labelledby="ringkasan-title">
        <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p class="text-xs font-semibold uppercase tracking-widest text-emerald">Ringkasan Sistem</p>
                    <h2 id="ringkasan-title" class="mt-2 text-2xl font-bold text-green sm:text-3xl">CCTV Desa dalam Angka</h2>
                </div>
                <p class="max-w-md text-sm text-gray-500">Data ringkas berikut masih menggunakan contoh dan akan disambungkan ke database setelah skema backend disepakati.</p>
            </div>

            <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                @foreach ($statistik as $index => $item)
                    <x-stat-card
                        :label="$item['label']"
                        :nilai="$item['nilai']"
                        :keterangan="$item['keterangan']"
                        :icon="['camera', 'signal', 'map'][$index] ?? 'camera'"
                    />
                @endforeach
            </div>
        </div>
    </section>

    {{-- Daftar titik lokasi --}}
    <section id="titik-lokasi" class="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8" aria-labelledby="titik-title">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
                <p class="text-xs font-semibold uppercase tracking-widest text-emerald">Titik Pemasangan</p>
                <h2 id="titik-title" class="mt-2 text-2xl font-bold text-green sm:text-3xl">Lokasi Kamera CCTV Desa</h2>
            </div>
            <a href="{{ route('monitoring') }}" class="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald transition-colors hover:text-green hover:underline">
                Buka halaman monitoring
                <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                    <path d="M5 12h14m-6-6 6 6-6 6"/>
                </svg>
            </a>
        </div>

        <div class="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            @foreach ($titikPemasangan as $index => $titik)
                <article class="group rounded-xl border border-gold/30 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-gold hover:shadow-lg">
                    <div class="flex items-center justify-between">
                        <span class="text-[11px] font-bold uppercase tracking-widest text-gold">Titik {{ str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT) }}</span>
                        <span class="grid size-9 place-items-center rounded-lg bg-green/10 text-emerald transition-colors group-hover:bg-green group-hover:text-goldLight">
                            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                                <rect x="3" y="6" width="12" height="12" rx="2"/>
                                <path d="M15 10.5 20 8v8l-5-2.5"/>
                            </svg>
                        </span>
                    </div>
                    <h3 class="mt-4 text-base font-bold text-dark">{{ $titik['nama'] }}</h3>
                    <p class="mt-1 text-xs font-semibold text-emerald">{{ $titik['wilayah'] }}</p>
                    <p class="mt-3 text-sm leading-relaxed text-gray-500">{{ $titik['keterangan'] }}</p>
                </article>
            @endforeach
        </div>
    </section>
</x-app-layout>
