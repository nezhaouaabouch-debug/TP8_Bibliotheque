<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\LivreController;

Route::get('/livres', [LivreController::class, 'index']);
Route::get('/livres/{id}', [LivreController::class, 'show']);
Route::post('/livres', [LivreController::class, 'store']);
Route::put('/livres/{id}', [LivreController::class, 'update']);
Route::patch('/livres/{id}', [LivreController::class, 'update']);
Route::delete('/livres/{id}', [LivreController::class, 'destroy']);
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');
