<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ReportController extends Controller
{
    public function __construct(private ReportService $service)
    {
    }

    public function index(Request $request, string $type)
    {
        abort_unless(in_array($type, ['reservations', 'paiements', 'chambres', 'clients'], true), Response::HTTP_NOT_FOUND);

        $data = $this->service->data($type);

        if (in_array($request->query('format'), ['csv', 'excel'], true)) {
            return response($this->service->csv($data), 200, [
                'Content-Type' => 'text/csv; charset=UTF-8',
                'Content-Disposition' => 'attachment; filename="rapport-'.$type.'.csv"',
            ]);
        }

        return response()->json(['data' => $data]);
    }
}
