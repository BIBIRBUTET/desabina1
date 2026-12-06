<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Camera extends Model
{
    protected $fillable = [
        'slug',
        'code',
        'name',
        'location',
        'source_url',
        'quality',
        'recording_mode',
        'motion_detection',
        'night_vision',
        'motion_sensitivity',
        'sd_card',
        'is_online',
        'last_seen',
    ];

    protected function casts(): array
    {
        return [
            'motion_detection' => 'boolean',
            'night_vision' => 'boolean',
            'motion_sensitivity' => 'integer',
            'is_online' => 'boolean',
        ];
    }

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->slug,
            'dbId' => $this->id,
            'code' => $this->code,
            'name' => $this->name,
            'location' => $this->location,
            'sourceUrl' => $this->source_url,
            'streamUrl' => "/cctv-dvr/{$this->slug}/live.m3u8",
            'recorded' => '0 detik',
            'sdCard' => $this->sd_card,
            'online' => (bool) $this->is_online,
            'lastSeen' => $this->last_seen,
            'settings' => [
                'quality' => $this->quality,
                'recordingMode' => $this->recording_mode,
                'motionDetection' => (bool) $this->motion_detection,
                'nightVision' => (bool) $this->night_vision,
                'motionSensitivity' => (int) $this->motion_sensitivity,
            ],
        ];
    }
}
