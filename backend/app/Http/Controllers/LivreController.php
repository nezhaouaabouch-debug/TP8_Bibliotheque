<?php

namespace App\Http\Controllers;

use App\Models\Livre;
use Illuminate\Http\Request;

class LivreController extends Controller
{
    public function index()
    {
        $livres = Livre::all();

        return response()->json($livres, 200);
    }
    public function show($id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json([
            'message' => 'Livre introuvable'
        ], 404);
    }

    return response()->json($livre, 200);
}
public function store(Request $request)
{
    $data = $request->validate([
        'titre' => 'required|string|max:255',
        'auteur' => 'required|string|max:150',
        'prix' => 'required|numeric|min:0',
        'quantite' => 'required|integer|min:0'
    ]);

    $livre = Livre::create($data);

    return response()->json($livre, 201);
}
public function update(Request $request, $id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json([
            'message' => 'Livre introuvable'
        ], 404);
    }

    $presence = $request->isMethod('patch')
        ? 'sometimes'
        : 'required';

    $data = $request->validate([
        'titre' => "$presence|string|max:255",
        'auteur' => "$presence|string|max:150",
        'prix' => "$presence|numeric|min:0",
        'quantite' => "$presence|integer|min:0"
    ]);

    $livre->update($data);

    return response()->json($livre, 200);
}
public function destroy($id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json([
            'message' => 'Livre introuvable'
        ], 404);
    }

    $livre->delete();

    return response()->json([
        'message' => 'Livre supprimé avec succès'
    ], 200);
}
}