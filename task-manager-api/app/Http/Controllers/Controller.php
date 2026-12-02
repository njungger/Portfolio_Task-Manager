<?php

namespace App\Http\Controllers;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;
use Illuminate\Foundation\Validation\ValidatesRequests;

// Laravel 11+: base Controller kosong. Trait ini yang menyediakan $this->authorize().
abstract class Controller
{
    use AuthorizesRequests, ValidatesRequests;
}
