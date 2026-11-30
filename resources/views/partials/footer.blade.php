<footer class="border-t-4 border-gold bg-green text-white">
    <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="grid gap-10 md:grid-cols-3">
            <div>
                <div class="flex items-center gap-3">
                    <span class="grid size-10 place-items-center rounded-full border border-gold bg-white/10 text-goldLight">
                        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                            <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z"/>
                            <path d="M9.5 11.5h5v4h-5z"/>
                        </svg>
                    </span>
                    <span class="text-base font-semibold">Desa Binaan</span>
                </div>
                <p class="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
                    Sistem Informasi & Monitoring CCTV Desa untuk meningkatkan rasa aman dan keamanan lingkungan melalui pengawasan titik-titik strategis.
                </p>
            </div>

            <div>
                <h2 class="text-sm font-semibold uppercase tracking-wider text-goldLight">Program</h2>
                <ul class="mt-4 space-y-2 text-sm text-white/70">
                    <li><a class="transition-colors hover:text-goldLight" href="{{ route('home') }}">Beranda</a></li>
                    <li><a class="transition-colors hover:text-goldLight" href="{{ route('monitoring') }}">Monitoring CCTV</a></li>
                    <li><a class="transition-colors hover:text-goldLight" href="{{ route('home') }}#titik-lokasi">Titik Pemasangan</a></li>
                    <li><a class="transition-colors hover:text-goldLight" href="{{ route('login') }}">Portal Operator</a></li>
                </ul>
            </div>

            <div>
                <h2 class="text-sm font-semibold uppercase tracking-wider text-goldLight">Kontak & Mitra</h2>
                <address class="mt-4 space-y-2 text-sm not-italic text-white/70">
                    <p>Kantor Desa Binaan, Jalan Raya Desa No. 1</p>
                    <p>Email: desa.binaan@example.go.id</p>
                    <p>Telepon: (021) 000-0000</p>
                    <p class="pt-2">
                        Penyedia perangkat keras & NVR:
                        <span class="font-semibold text-goldLight">Adhua</span>
                    </p>
                </address>
            </div>
        </div>

        <div class="mt-10 flex flex-col gap-2 border-t border-white/20 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
            <p>&copy; {{ date('Y') }} Pemerintah Desa Binaan. Seluruh hak dilindungi.</p>
            <p>Dibangun untuk kegiatan Pengabdian Masyarakat · Vendor NVR: <span class="font-semibold text-goldLight">Adhua</span></p>
        </div>
    </div>
</footer>
