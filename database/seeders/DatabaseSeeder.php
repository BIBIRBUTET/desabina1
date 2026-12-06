<?php

namespace Database\Seeders;

use App\Models\ActivityLog;
use App\Models\Camera;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::updateOrCreate(
            ['email' => 'admin@cipetir.desa.id'],
            [
                'name' => 'Admin',
                'password' => Hash::make('cipetir123'),
            ],
        );

        $cam1 = Camera::updateOrCreate(
            ['slug' => 'cam-1'],
            [
                'code' => 'Kamera 1',
                'name' => 'Terusan Buah Batu 2',
                'location' => 'Desa Cipetir • Jalur Utama (Demo Bandung)',
                'source_url' => 'https://pelindung.bandung.go.id:3443/video/HIKSVISION/TerusanBuahBatudua.m3u8',
                'quality' => '1080p',
                'recording_mode' => 'Rekam 24 jam',
                'motion_detection' => true,
                'night_vision' => false,
                'motion_sensitivity' => 70,
                'sd_card' => 'Aktif (Cadangan Lokal)',
                'is_online' => true,
                'last_seen' => 'Baru saja',
            ],
        );

        $cam2 = Camera::updateOrCreate(
            ['slug' => 'cam-2'],
            [
                'code' => 'Kamera 2',
                'name' => 'Terusan Buah Batu 1',
                'location' => 'Desa Cipetir • Akses Kampoeng Doeloe (Demo Bandung)',
                'source_url' => 'https://pelindung.bandung.go.id:3443/video/HIKSVISION/Terbuahbatu.m3u8',
                'quality' => '1080p',
                'recording_mode' => 'Rekam 24 jam',
                'motion_detection' => true,
                'night_vision' => true,
                'motion_sensitivity' => 60,
                'sd_card' => 'Aktif (Cadangan Lokal)',
                'is_online' => true,
                'last_seen' => 'Baru saja',
            ],
        );

        if (ActivityLog::count() === 0) {
            ActivityLog::create([
                'camera_id' => $cam1->id,
                'icon' => 'person',
                'title' => 'Gerakan terdeteksi',
                'detail' => $cam1->name,
                'camera_name' => $cam1->name,
                'type' => 'sistem',
                'color' => 'bg-[#FACC15]/20 text-[#854D0E] dark:bg-[#EAB308]/20 dark:text-[#FACC15]',
                'is_read' => false,
                'occurred_time' => '10:42',
            ]);

            ActivityLog::create([
                'camera_id' => $cam2->id,
                'icon' => 'car',
                'title' => 'Kendaraan melintas',
                'detail' => $cam2->name,
                'camera_name' => $cam2->name,
                'type' => 'sistem',
                'color' => 'bg-[#15803D]/12 text-[#064E3B] dark:bg-[#15803D]/25 dark:text-emerald-300',
                'is_read' => false,
                'occurred_time' => '10:38',
            ]);

            ActivityLog::create([
                'camera_id' => null,
                'icon' => 'shield',
                'title' => 'Sistem normal',
                'detail' => 'NVR Desa Cipetir',
                'camera_name' => 'Semua',
                'type' => 'sistem',
                'color' => 'bg-[#111827]/8 text-[#111827] dark:bg-white/10 dark:text-slate-200',
                'is_read' => false,
                'occurred_time' => '09:30',
            ]);
        }

        SystemSetting::setBool('recording_enabled', true);
        SystemSetting::setBool('notifications_enabled', true);
    }
}
