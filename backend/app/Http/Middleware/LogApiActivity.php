<?php

namespace App\Http\Middleware;

use App\Models\ActivityLog;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class LogApiActivity
{
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        if ($request->user() && in_array($request->method(), ['POST', 'PUT', 'PATCH', 'DELETE'], true)) {
            ActivityLog::create([
                'user_id' => $request->user()->id,
                'action' => strtolower($request->method()).' '.$request->path(),
                'entity_type' => $request->segment(2),
                'entity_id' => $request->route()?->parameter($request->segment(2)),
                'metadata' => ['payload' => $request->except(['password', 'password_confirmation'])],
                'ip_address' => $request->ip(),
                'user_agent' => substr((string) $request->userAgent(), 0, 1000),
            ]);
        }

        return $response;
    }
}
