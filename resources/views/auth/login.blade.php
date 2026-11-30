<x-app-layout title="Login Operator - Monitoring CCTV Desa" :hide-site-chrome="true">
    <div class="grid min-h-screen lg:grid-cols-2">
        {{-- Panel kiri: identitas program --}}
        <div class="relative hidden overflow-hidden bg-green p-12 text-white lg:flex lg:flex-col lg:justify-center">
            <div class="pointer-events-none absolute -bottom-24 -left-24 size-80 rounded-full border border-gold/20"></div>
            <div class="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full border border-gold/10"></div>

            <div class="relative max-w-md">
                <div class="flex items-center gap-3">
                    <span class="grid size-11 place-items-center rounded-full border border-gold bg-white/10 text-goldLight">
                        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                            <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z"/>
                            <path d="M9.5 11.5h5v4h-5z"/>
                        </svg>
                    </span>
                    <span class="text-lg font-semibold">Monitoring CCTV Desa</span>
                </div>

                <h1 class="mt-10 text-3xl font-bold leading-tight xl:text-4xl">
                    Portal Akses <span class="text-goldLight">Operator & Perangkat Desa</span>
                </h1>
                <p class="mt-5 text-sm leading-relaxed text-white/70">
                    Masuk untuk mengelola titik kamera, memantau status NVR Adhua, dan melihat rekaman area desa secara terpusat.
                </p>

                <ul class="mt-8 space-y-4 text-sm text-white/80">
                    <li class="flex items-start gap-3">
                        <span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald text-white">
                            <svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>
                        </span>
                        Akses monitoring real-time seluruh titik CCTV
                    </li>
                    <li class="flex items-start gap-3">
                        <span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald text-white">
                            <svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>
                        </span>
                        Status perangkat dan koneksi NVR Adhua
                    </li>
                    <li class="flex items-start gap-3">
                        <span class="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald text-white">
                            <svg class="size-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>
                        </span>
                        Laporan keamanan lingkungan desa
                    </li>
                </ul>

                <p class="mt-10 text-xs text-white/60">
                    Perangkat keras & NVR oleh <span class="font-semibold text-goldLight">Adhua</span>
                </p>
            </div>
        </div>

        {{-- Panel kanan: form --}}
        <div class="flex items-center justify-center bg-gray-50 px-4 py-12 sm:px-6 lg:px-8">
            <div class="w-full max-w-md">
                <div class="mb-8 flex items-center gap-3 lg:hidden">
                    <span class="grid size-10 place-items-center rounded-full border border-gold bg-green text-goldLight">
                        <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                            <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z"/>
                            <path d="M9.5 11.5h5v4h-5z"/>
                        </svg>
                    </span>
                    <span class="text-sm font-semibold text-green">Monitoring CCTV Desa</span>
                </div>

                <div class="rounded-2xl border border-gold/30 bg-white p-6 shadow-xl shadow-green/5 sm:p-8">
                    <h2 class="text-2xl font-bold text-dark">Masuk ke Sistem</h2>
                    <p class="mt-2 text-sm leading-relaxed text-gray-500">
                        Gunakan akun operator atau perangkat desa yang telah terdaftar.
                    </p>

                    {{-- Form UI scaffolding: belum terhubung ke autentikasi backend --}}
                    <form class="mt-8 space-y-5" action="#" method="POST" onsubmit="return false;">
                        <div>
                            <label for="email" class="block text-sm font-semibold text-dark">Email / NIP</label>
                            <input id="email" name="email" type="text" required autocomplete="username" placeholder="operator@desa.go.id" class="mt-2 w-full rounded-lg border border-gold/40 bg-white px-4 py-3 text-sm text-dark placeholder:text-gray-400 transition-colors focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/30">
                        </div>

                        <div>
                            <div class="flex items-center justify-between">
                                <label for="password" class="block text-sm font-semibold text-dark">Kata Sandi</label>
                                <a href="#" class="text-xs font-medium text-emerald hover:text-green hover:underline">Lupa kata sandi?</a>
                            </div>
                            <input id="password" name="password" type="password" required autocomplete="current-password" placeholder="••••••••" class="mt-2 w-full rounded-lg border border-gold/40 bg-white px-4 py-3 text-sm text-dark placeholder:text-gray-400 transition-colors focus:border-emerald focus:outline-none focus:ring-2 focus:ring-emerald/30">
                        </div>

                        <label class="flex items-center gap-2 text-sm text-gray-600">
                            <input type="checkbox" name="remember" class="size-4 rounded border-gold text-emerald focus:ring-emerald/30">
                            Ingat saya di perangkat ini
                        </label>

                        <button type="submit" class="w-full rounded-lg bg-emerald px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald/20 transition duration-200 hover:bg-green focus:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2">
                            Masuk
                        </button>
                    </form>

                    <p class="mt-6 border-t border-gold/20 pt-5 text-center text-xs leading-relaxed text-gray-500">
                        Akses hanya untuk perangkat desa dan operator yang berwenang.
                    </p>
                </div>

                <div class="mt-6 text-center">
                    <a href="{{ route('home') }}" class="inline-flex items-center gap-1.5 text-sm font-medium text-green transition-colors hover:text-emerald hover:underline">
                        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5m6 6-6-6 6-6"/></svg>
                        Kembali ke beranda
                    </a>
                </div>
            </div>
        </div>
    </div>
</x-app-layout>
