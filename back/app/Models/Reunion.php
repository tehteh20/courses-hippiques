<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Reunion extends Model
{
    protected $fillable = ['date', 'numero', 'hippodrome_id'];

    protected function casts(): array
    {
        return ['date' => 'date:Y-m-d'];
    }

    public function hippodrome(): BelongsTo
    {
        return $this->belongsTo(Hippodrome::class);
    }

    public function courses(): HasMany
    {
        return $this->hasMany(Course::class)->orderBy('numero');
    }
}
