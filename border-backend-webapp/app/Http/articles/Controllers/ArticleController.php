<?php

namespace App\Http\articles\Controllers;

use App\Http\articles\Service\ArticleService;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class ArticleController extends Controller
{
    private ArticleService $articleService;

    /**
     * @param ArticleService $articleService
     */
    public function __construct(ArticleService $articleService)
    {
        $this->articleService = $articleService;
    }

    public function index(Request $request)
    {
        try {
            return response()->json($this->articleService->getAllArticles());
        } catch (\ArgumentCountError $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_BAD_REQUEST);
        }
    }

    public function show(int $id)
    {
        $item = $this->articleService->getById($id);
        if (!$item) {
            return response()->json(['message' => 'Not found'], 404);
        }
        return response()->json($item, 200);
    }

    public function showByDirectionId(int $id)
    {
        $item = $this->articleService->getByDirectionId($id);
        if (!$item) {
            return response()->json(['message' => 'Not found'], 404);
        }
        return response()->json($item, 200);
    }

    public function showByBorderCrossingId(int $id)
    {
        $item = $this->articleService->getByBorderCrossingId($id);
        if (!$item) {
            return response()->json(['message' => 'Not found'], 404);
        }
        return response()->json($item, 200);
    }

    public function store(Request $request)
    {
        try {
            return response()->json($this->articleService->createArticle($request));
        } catch (\ArgumentCountError $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_BAD_REQUEST);
        }
    }

    public function edit(Request $request)
    {
        try {
            return response()->json($this->articleService->editArticle($request));
        } catch (\ArgumentCountError $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_BAD_REQUEST);
        }
    }

    public function delete(Request $request)
    {
        try {
            return response()->json($this->articleService->deleteArticle($request));
        } catch (\ArgumentCountError $e) {
            return response()->json(['message' => $e->getMessage()], Response::HTTP_BAD_REQUEST);
        }
    }
}
