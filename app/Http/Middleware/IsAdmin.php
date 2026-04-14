<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class IsAdmin
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
 public function handle(Request $request, Closure $next): Response
{
    $user = $request->user();

    if ($user && $user->role === 'admin') {
        return $next($request);
    }

    // If it's an API request, return JSON
    if ($request->expectsJson()) {
        return response()->json(['message' => 'Forbidden. Admins only.'], 403);
    }

    // If it's a web request, redirect to dashboard
    return redirect('/dashboard');
}
}
