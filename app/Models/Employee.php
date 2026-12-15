<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use App\Models\User;
use Illuminate\Database\Eloquent\Attributes\Fillable;

#[Fillable([
    'first_name',
    'last_name',
    'email',
    'phone',
    'job_title',
    'salary',
    'created_by',
])]
class Employee extends Model {
    public function creator(): BelongsTo {
        return $this->belongsTo(User::class, 'created_by');
    }
}
