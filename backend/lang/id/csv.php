<?php

return [
    'period_close' => [
        'filename' => 'tutup-bulan-:period.csv',
        'header' => ['Bagian', 'Nama', 'Nilai', 'Nilai 2'],
        'section' => ['summary' => 'Ringkasan', 'category' => 'Kategori', 'pocket' => 'Kantong', 'bill' => 'Tagihan'],
        'period' => 'Periode',
        'summary' => [
            'income' => 'Pemasukan',
            'spending_total' => 'Pengeluaran',
            'change' => 'Kembalian',
            'shortfall_used' => 'Tekor terpakai',
            'loans_taken' => 'Pinjaman diambil',
            'loans_repaid' => 'Pinjaman dikembalikan',
            'loans_outstanding' => 'Pinjaman belum lunas',
        ],
        'bill_paid' => 'dibayar',
        'bill_unpaid' => 'belum',
    ],
];
