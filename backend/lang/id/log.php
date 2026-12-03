<?php

return [
    // Teks kolom `reason` untuk baris log baru dalam Indonesia; baris baru ditulis memakai teks Inggris (lang/en/log.php),
    // UI memetakan `reason_key` + `reason_params` ke teksnya sendiri.
    'reasons' => [
        'opening_balance' => 'Saldo awal',
        'allotment_added' => 'Jatah ditambah',
        'allotment_approved' => 'Jatah disetujui',
        'allotment_reduced' => 'Jatah dikurangi',
        'savings_allotment_added' => 'Nabung ditambah (jatah)',
        'savings_allotment_approved' => 'Nabung disetujui (jatah)',
        'use_token' => 'Pakai token',
        'change' => 'Kembalian',
        'shortfall_close' => 'Tutup kekurangan',
        'bill' => 'Tagihan :need',
        'category' => ':name',
        'savings_deposit' => 'Nabung ke :pocket',
        'move' => 'Pindah :from ke :to',
        'loan_repayment' => 'Kembalikan pinjaman ke :pocket',
        'period_close' => 'Tutup Bulan :period',
        'reversal' => 'Batal: :original_reason',
    ],
];
