@php
    $navLink = 'inline-flex items-center border-b-2 px-1 py-2 text-sm font-medium transition-colors duration-200';
    $navIdle = 'border-transparent text-white/80 hover:border-gold hover:text-goldLight';
    $navActive = 'border-goldLight text-goldLight';
@endphp

<header class="sticky top-0 z-50 border-b-4 border-gold bg-green text-white shadow-lg">
    <nav class="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8" aria-label="Navigasi utama">
        <a href="{{ route('home') }}" class="flex items-center gap-3 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-goldLight">
            <span class="grid size-10 shrink-0 place-items-center rounded-full border border-gold bg-white/10 text-goldLight">
                <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6L12 3Z"/>
                    <path d="M9.5 11.5h5v4h-5z"/>
                    <path d="M9.5 11.5 8 9.5h8l-1.5 2"/>
                </svg>
            </span>
            <span class="leading-tight">
                <span class="block text-sm font-semibold tracking-wide sm:text-base">Monitoring CCTV Desa</span>
                <span class="block text-[11px] text-goldLight">Sistem Informasi Pengabdian Masyarakat</span>
            </span>
        </a>

        {{-- Menu desktop --}}
        <div class="hidden items-center gap-7 md:flex">
            <a href="{{ route('home') }}" @class([$navLink, $navIdle, $navActive => request()->routeIs('home')])>
                Beranda
            </a>
            <a href="{{ route('monitoring') }}" @class([$navLink, $navIdle, $navActive => request()->routeIs('monitoring')])>
                Monitoring CCTV
            </a>
            <a href="{{ route('home') }}#titik-lokasi" @class([$navLink, $navIdle])>
                Titik Lokasi
            </a>
        </div>

        <a href="{{ route('login') }}" class="hidden items-center gap-2 rounded-md border border-gold bg-gold px-4 py-2 text-sm font-semibold text-green transition-colors duration-200 hover:bg-goldLight hover:text-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-goldLight md:inline-flex">
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <rect x="4" y="10" width="16" height="10" rx="2"/>
                <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/>
            </svg>
            Login Operator
        </a>

        {{-- Toggle menu mobile: memakai peer, tanpa JavaScript --}}
        <input type="checkbox" id="mobile-nav-toggle" class="peer hidden" aria-label="Buka menu navigasi">
        <label for="mobile-nav-toggle" class="grid size-10 cursor-pointer place-items-center rounded-md border border-white/25 text-white transition-colors hover:border-gold hover:text-goldLight peer-checked:border-gold peer-checked:bg-white/10 md:hidden">
            <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16"/>
            </svg>
            <span class="sr-only">Buka menu</span>
        </label>

        <div class="absolute inset-x-0 top-full hidden border-b-4 border-gold bg-green px-4 pb-5 pt-2 shadow-xl peer-checked:block md:hidden">
            <div class="flex flex-col gap-1">
                <a href="{{ route('home') }}" @class([$navLink, $navIdle, $navActive => request()->routeIs('home')])>
                    Beranda
                </a>
                <a href="{{ route('monitoring') }}" @class([$navLink, $navIdle, $navActive => request()->routeIs('monitoring')])>
                    Monitoring CCTV
                </a>
                <a href="{{ route('home') }}#titik-lokasi" @class([$navLink, $navIdle])>
                    Titik Lokasi
                </a>
                <a href="{{ route('login') }}" class="mt-3 inline-flex items-center justify-center gap-2 rounded-md border border-gold bg-gold px-4 py-2.5 text-sm font-semibold text-green hover:bg-goldLight hover:text-dark">
                    <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                        <rect x="4" y="10" width="16" height="10" rx="2"/>
                        <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2"/>
                    </svg>
                    Login Operator
                </a>
            </div>
        </div>
    </nav>
</header>
