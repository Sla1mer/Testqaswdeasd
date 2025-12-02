<?php

namespace App\Http\directions\admin\Controllers;

use App\Http\Controllers\Controller;
use App\Http\directions\admin\Services\TGPushService;
use Illuminate\Http\Request;

class TGPushController extends Controller
{
    private TGPushService $pushService;

    /**
     * @param TGPushService $pushService
     */
    public function __construct(TGPushService $pushService)
    {
        $this->pushService = $pushService;
    }


    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return response()->json($this->pushService->getAllPushReport());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     */
    public function show(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }
}
