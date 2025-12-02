<?php

namespace App\Http\articles\TypesArcticle\Service;

use App\Http\articles\TypesArcticle\Models\TypeArticle;

class TypeArticleService
{
    public function getAllTypes()
    {
        return TypeArticle::all();
    }
}
