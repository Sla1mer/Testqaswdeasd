<?php

namespace App\Http\articles\TypesArcticle\Controllers;

use App\Http\articles\TypesArcticle\Service\TypeArticleService;
use App\Http\Controllers\Controller;
use App\Http\directions\borderCrossings\CarsQueue\Services\CarsQueueServices;
use App\Http\directions\borderCrossings\Services\BorderCrossingService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Http;

class TypeArticleController extends Controller
{
    private TypeArticleService $typeArticleService;

    /**
     * @param TypeArticleService $typeArticleService
     */
    public function __construct(TypeArticleService $typeArticleService)
    {
        $this->typeArticleService = $typeArticleService;
    }


    public function index(Request $request)
    {
        try {
            return response()->json($this->typeArticleService->getAllTypes());
        } catch (\ArgumentCountError $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_BAD_REQUEST);
        }
    }

}
