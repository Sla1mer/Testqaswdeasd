<?php

namespace App\Http\articles\Service;

use App\Http\articles\Models\Article;
use App\Http\directions\borderCrossings\Entities\BorderCrossing;
use App\Http\directions\Entities\Direction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ArticleService
{
    public function getAllArticles()
    {
        $items = Article::query()
            ->with([
                'type:id,name',                  // belongsTo TypeArticle (types_article)
                'direction:id,name',             // belongsTo Direction (directions)
            ])
            ->get(['id','name','content','type_article_id','direction_id']);

        return $items->map(function ($a) {
            return [
                'id'              => $a->id,
                'name'            => $a->name,
                'type_name'       => optional($a->type)->name,
                'crossing_name'  => optional($a->direction)->name,
            ];
        });
    }

    public function getById(int $id)
    {
        return Article::findOrFail($id);
    }

    public function editArticle(Request $request)
    {
        $validated = $request->validate([
            'id'      => ['required','integer','exists:articles,id'],
            'content' => ['required','string'],
        ]);

        $article = DB::transaction(function () use ($validated) {
            $article = Article::findOrFail($validated['id']);

            $update = [
                'content' => $validated['content'],
            ];

            $article->update($update);
            return $article->fresh();
        });

        return response()->json([
            'message' => 'Article updated',
            'data'    => $article,
        ], 200);
    }

    public function getByDirectionId(int $directionId)
    {
        $items = Article::query()
            ->with([
                'type:id,name',
            ])
            ->where('direction_id', $directionId)
            ->get(['id', 'name', "type_article_id"]);

        return $items->map(function ($a) {
            return [
                'id'         => $a->id,
                'name'       => $a->name,
                'type_name'  => optional($a->type)->name,
            ];
        });
    }

    public function getByBorderCrossingId(int $bordercrossingId)
    {
        $items = Article::query()
            ->with([
                'type:id,name',
            ])
            ->where('bordercrossing_id', $bordercrossingId)
            ->get(['id', 'name', "type_article_id"]);

        return $items->map(function ($a) {
            return [
                'id'         => $a->id,
                'name'       => $a->name,
                'type_name'  => optional($a->type)->name,
            ];
        });
    }

    public function createArticle(Request $request)
    {
        $validated = $request->validate([
            'direction_id' => ['nullable','integer'],
            'bordercrossing_id' => ['nullable','integer'],
            'name'             => ['required','string','max:255'],
            'content'          => ['required','string'],
            'typeArticle'      => ['required','integer'],
        ]);

        $article = DB::transaction(function () use ($validated) {

            $key = "";
            $value = "";
            if ($validated["direction_id"] != null) {
                Direction::findOrFail($validated['direction_id']);
                $key = "direction_id";
                $value = $validated["direction_id"];
            } else {
                BorderCrossing::findOrFail($validated['bordercrossing_id']);
                $key = "bordercrossing_id";
                $value = $validated["bordercrossing_id"];
            }

            return Article::create([
                $key => $value,
                'name'               => $validated['name'],
                'content'            => $validated['content'],
                'type_article_id'            => $validated['typeArticle'],
            ]);
        });

        return response()->json([
            'message' => 'Article created',
            'data'    => $article,
        ], 201);
    }

    public function deleteArticle(Request $request)
    {
        $validated = $request->validate([
            'id' => ['required','integer','exists:articles,id'],
        ]);

        DB::transaction(function () use ($validated) {
            $article = Article::findOrFail($validated['id']);
            $article->delete();
        });

        return response()->noContent();
    }
}
