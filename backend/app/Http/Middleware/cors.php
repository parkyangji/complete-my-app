<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class Cors
{
    private const ALLOWED_METHODS = 'GET, POST, PUT, DELETE, OPTIONS';

    private const ALLOWED_HEADERS = 'Content-Type, Authorization, X-Requested-With, X-XSRF-TOKEN';

    /**
     * 들어오는 요청을 처리합니다.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $origin = $request->headers->get('Origin');
        $isAllowedOrigin = $origin !== null
            && in_array($origin, config('cors.allowed_origins', []), true);

        if ($request->isMethod('OPTIONS')) {
            $response = response('OK', 200);

            return $isAllowedOrigin
                ? $this->addCorsHeaders($response, $origin)
                : $response;
        }

        $response = $next($request);

        return $isAllowedOrigin
            ? $this->addCorsHeaders($response, $origin)
            : $response;
    }

    private function addCorsHeaders(Response $response, string $origin): Response
    {
        $response->headers->set('Access-Control-Allow-Origin', $origin);
        $response->headers->set('Access-Control-Allow-Methods', self::ALLOWED_METHODS);
        $response->headers->set('Access-Control-Allow-Headers', self::ALLOWED_HEADERS);
        $response->headers->set('Access-Control-Allow-Credentials', 'true');
        $response->headers->set('Vary', 'Origin', false);

        return $response;
    }
}
