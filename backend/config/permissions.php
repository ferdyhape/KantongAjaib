<?php

/*
| RBAC sederhana (R11): peran di users.role, izin bernama di sini.
| Peran tidak memberi akses ke data keuangan akun lain; itu selalu dibatasi pemilik.
| Izin per akun (di luar peran) disimpan di tabel user_permissions dan hanya
| diubah operator lewat `php artisan access:grant|revoke`.
*/
return [

    'roles' => ['user', 'admin'],

    'default_role' => 'user',

    // Nama izin => peran yang otomatis memilikinya.
    'permissions' => [
        'backup.export' => ['admin'],
    ],

];
