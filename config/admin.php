<?php

// Admin panel login. Set both in .env; while either is empty nobody can log in.
return [
    'email' => env('ADMIN_EMAIL'),
    'password' => env('ADMIN_PASSWORD'),
];
