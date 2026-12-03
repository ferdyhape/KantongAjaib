<?php

return [
    // Bahasa yang diterima API (user_settings.locale, Accept-Language). Tiap bahasa wajib punya lang/{kode}.
    'supported' => ['id', 'en'],

    // Pengunjung tanpa akun dan tanpa header yang cocok (D3: cadangan Inggris).
    'default' => 'en',

    // Akun lama tanpa baris pengaturan tetap Indonesia (tampilan tidak berubah).
    'legacy' => 'id',
];
