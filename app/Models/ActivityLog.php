<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ActivityLog extends Model
{
    protected $fillable = [
        'camera_id',
        'icon',
        'title',
        'detail',
        'camera_name',
        'type',
        'color',
        'snapshot_data',
        'is_read',
        'occurred_time',
    ];

    protected function casts(): array
    {
        return [
            'is_read' => 'boolean',
        ];
    }

    public function toFrontendArray(): array
    {
        return [
            'id' => 'act-' . $this->id,
            'icon' => $this->icon,
            'title' => $this->title,
            'detail' => $this->detail,
            'camera' => $this->camera_name,
            'time' => $this->occurred_time,
            'type' => $this->type,
            'color' => $this->color,
            'isRead' => (bool) $this->is_read,
        ];
    }
}
