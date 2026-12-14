<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckPermission {
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(
        Request $request,
        Closure $next,
        string $permission
        ): Response {
        $user = $request->user();

        // check if the user is login
        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated.'
            ], 401);
        }
        
        // check if the user has a permission
        if (!$user->hasPermissionTo($permission)) {
            return response()->json([
                'message' => 'Forbidden. You do not have the required permission.'
            ], 403);
        }
        return $next($request);
    }
}
