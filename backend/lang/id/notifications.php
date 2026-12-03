<?php

return [
    'groups' => [
        'pinjaman' => 'Pinjaman',
        'token' => 'Token',
        'kantong' => 'Kantong',
        'biaya_tetap' => 'Biaya Tetap',
        'jadwal' => 'Jadwal',
    ],

    'types' => [
        'loan_outstanding' => [
            'label' => 'Pinjaman belum lunas',
            'description' => 'Awal periode dan tiap 7 hari selama masih ada pinjaman.',
            'title' => 'Pinjaman belum lunas',
            'body' => 'Masih ada pinjaman antar kantong :owed.',
        ],
        'token_low' => [
            'label' => 'Token tinggal sedikit',
            'description' => 'Sekali per kebutuhan per periode saat mencapai ambang.',
            'title' => 'Token :name tinggal sedikit',
            'body' => 'Sisa :balance dari jatah periode ini.',
        ],
        'token_depleted' => [
            'label' => 'Token habis',
            'description' => 'Sekali per kebutuhan per periode saat token nol.',
            'title' => 'Token :name habis',
            'body' => 'Jatah periode ini sudah terpakai semua.',
        ],
        'leftover_accumulating' => [
            'label' => 'Kantong Sisa menumpuk',
            'description' => 'Saat saldo melewati ambang di Pengaturan, lalu tiap Tutup Bulan.',
            'title' => 'Kantong Sisa menumpuk',
            'body' => 'Saldo Kantong Sisa :balance melewati ambang :threshold.',
        ],
        'shortfall_pocket_low' => [
            'label' => 'Kantong Tekor menipis',
            'description' => 'Saat saldo Kantong Tekor turun di bawah ambang.',
            'title' => 'Kantong Tekor :name menipis',
            'body' => 'Sisa :balance dari jatah periode ini.',
        ],
        'shortfall_pocket_depleted' => [
            'label' => 'Kantong Tekor habis',
            'description' => 'Saat saldo Kantong Tekor nol.',
            'title' => 'Kantong Tekor :name habis',
            'body' => 'Jatah periode ini sudah terpakai semua.',
        ],
        'leftover_covering_shortfall' => [
            'label' => 'Kantong Sisa menalangi Tekor',
            'description' => 'Saat Kantong Sisa dipakai menutup kekurangan.',
            'title' => 'Kantong Sisa menalangi kekurangan',
            'body' => 'Kantong Sisa dipakai :amount untuk :reference.',
            'body_no_reference' => 'Kantong Sisa dipakai :amount untuk kekurangan.',
        ],
        'main_balance_low' => [
            'label' => 'Saldo Dompet Utama rendah',
            'description' => 'Saat saldo di bawah ambang persen dari perkiraan gaji.',
            'title' => 'Saldo Dompet Utama rendah',
            'body' => 'Saldo Dompet Utama tinggal :balance.',
        ],
        'bill_due' => [
            'label' => 'Pengingat jatuh tempo',
            'description' => 'H-3 dan H-0, lalu H+1 bila belum dibayar.',
            'title' => ':name jatuh tempo :days hari lagi',
            'title_today' => ':name jatuh tempo hari ini',
            'title_overdue' => ':name lewat jatuh tempo kemarin',
            'body' => 'Perkiraan :estimate.',
            'body_unpaid' => 'Belum dicatat dibayar.',
        ],
        'period_close_due' => [
            'label' => 'Waktunya Tutup Bulan',
            'description' => 'Di akhir periode bila belum ditutup.',
            'title' => 'Waktunya Tutup Bulan',
            'body' => 'Periode :period berakhir. Tutup bulan untuk merangkum dan memindahkan sisa.',
        ],
        'allotment_missing' => [
            'label' => 'Jatah periode baru belum dibuat',
            'description' => 'Periode sebelumnya sudah ditutup tapi jatah baru belum ada.',
            'title' => 'Jatah periode baru belum dibuat',
            'body' => 'Buat jatah periode :period supaya token terisi.',
        ],
        'salary_reminder' => [
            'label' => 'Pengingat gaji',
            'description' => 'Pada tanggal gaji: Gaji sudah masuk?',
            'title' => 'Gaji sudah masuk?',
            'body' => 'Catat gaji bulan ini supaya Dompet Utama sesuai.',
        ],
    ],
];
