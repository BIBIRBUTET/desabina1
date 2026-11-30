<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\Teams\TeamInvitationController;
use App\Http\Middleware\EnsureTeamMembership;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Dummy Data - UI Scaffolding SCTV Desa
|--------------------------------------------------------------------------
| Seluruh data di bawah bersifat sementara dan hanya dipakai untuk
| merakit tampilan (Blade + Tailwind). Skema database final dan sumber
| stream NVR Adhua akan disambungkan setelah rapat koordinasi Sabtu.
| Jangan menambahkan migration, model Eloquent, atau logika auth di sini.
*/

$daftarWilayah = [
    ['id' => 'semua', 'nama' => 'Semua Wilayah'],
    ['id' => 'krajan', 'nama' => 'Dusun Krajan'],
    ['id' => 'kidul', 'nama' => 'Dusun Kidul'],
    ['id' => 'kulon', 'nama' => 'Dusun Kulon'],
    ['id' => 'wetan', 'nama' => 'Dusun Wetan'],
];

$kameraCctv = [
    ['id' => 'CAM-01', 'nama' => 'Balai Desa', 'wilayah' => 'krajan', 'status' => 'LIVE', 'stream' => null],
    ['id' => 'CAM-02', 'nama' => 'Perempatan Utama', 'wilayah' => 'krajan', 'status' => 'LIVE', 'stream' => null],
    ['id' => 'CAM-03', 'nama' => 'Pos Kamling RW 01', 'wilayah' => 'kidul', 'status' => 'LIVE', 'stream' => null],
    ['id' => 'CAM-04', 'nama' => 'Pintu Masuk Desa', 'wilayah' => 'kulon', 'status' => 'LIVE', 'stream' => null],
    ['id' => 'CAM-05', 'nama' => 'Pasar Desa', 'wilayah' => 'wetan', 'status' => 'LIVE', 'stream' => null],
    ['id' => 'CAM-06', 'nama' => 'Jembatan Irigasi', 'wilayah' => 'kidul', 'status' => 'LIVE', 'stream' => null],
];

$statistikDesa = [
    ['label' => 'Total Titik Kamera', 'nilai' => (string) count($kameraCctv), 'keterangan' => 'Titik contoh untuk scaffolding'],
    ['label' => 'Status Sistem', 'nilai' => 'Online', 'keterangan' => 'NVR Adhua terhubung'],
    ['label' => 'Area Terpantau', 'nilai' => (string) (count($daftarWilayah) - 1), 'keterangan' => 'Dusun yang tercakup'],
];

$titikPemasangan = [
    ['nama' => 'Balai Desa', 'wilayah' => 'Dusun Krajan', 'keterangan' => 'Mengawasi akses utama dan halaman gedung desa.'],
    ['nama' => 'Perempatan Utama', 'wilayah' => 'Dusun Krajan', 'keterangan' => 'Pantauan arus lalu lintas di persimpangan desa.'],
    ['nama' => 'Pos Kamling RW 01', 'wilayah' => 'Dusun Kidul', 'keterangan' => 'Menunjang keamanan lingkungan pada malam hari.'],
    ['nama' => 'Pintu Masuk Desa', 'wilayah' => 'Dusun Kulon', 'keterangan' => 'Pintu gerbang utama dan jalur masuk kendaraan.'],
];

/*
|--------------------------------------------------------------------------
| Halaman Publik (UI Scaffolding)
|--------------------------------------------------------------------------
| Route -route view- ini sengaja memakai data dummy. Halaman login
| mengganti sementara GET /login bawaan Fortify (Inertia); endpoint POST
| Fortify tetap dipertahankan untuk integrasi backend tahap berikutnya.
*/

Route::view('/', 'home', [
    'statistik' => $statistikDesa,
    'titikPemasangan' => $titikPemasangan,
])->name('home');

Route::view('/monitoring', 'monitoring', [
    'wilayah' => $daftarWilayah,
    'kameras' => $kameraCctv,
])->name('monitoring');

Route::view('/login', 'auth.login', ['hideSiteChrome' => true])->name('login');

Route::prefix('{current_team}')
    ->middleware(['auth', 'verified', EnsureTeamMembership::class])
    ->group(function () {
        Route::get('dashboard', DashboardController::class)->name('dashboard');
    });

Route::middleware(['auth'])->group(function () {
    Route::post('invitations/{invitation}/accept', [TeamInvitationController::class, 'accept'])->name('invitations.accept');
    Route::delete('invitations/{invitation}', [TeamInvitationController::class, 'decline'])->name('invitations.decline');
});

require __DIR__.'/settings.php';
