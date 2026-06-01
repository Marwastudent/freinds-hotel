<?php

/*
 * ════════════════════════════════════════════════
 * INSTRUCTIONS : Ajouter dans app/Http/Kernel.php
 * ════════════════════════════════════════════════
 *
 * Dans le tableau $middlewareAliases, ajouter :
 *
 *     'admin' => \App\Http\Middleware\AdminMiddleware::class,
 *
 * ────────────────────────────────────────────────
 * OU dans Laravel 11+ (bootstrap/app.php) :
 *
 *     ->withMiddleware(function (Middleware $middleware) {
 *         $middleware->alias([
 *             'admin' => \App\Http\Middleware\AdminMiddleware::class,
 *         ]);
 *     })
 */
