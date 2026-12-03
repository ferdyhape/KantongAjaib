<?php

/*
 * Teks Indonesia untuk tiap kode galat API (pasangan lang/en/errors.php; kuncinya harus sama persis).
 * Placeholder :nama diisi dari `params`; parameter rupiah dikirim mentah dan diformat di server.
 */
return [
    'auth' => [
        'invalid_credentials' => 'Email atau kata sandi salah.',
        'email_unverified' => 'Email belum diverifikasi. Kode baru sudah dikirim.',
        'email_taken' => 'Email sudah terdaftar.',
        'code_invalid' => 'Kode salah atau sudah kedaluwarsa.',
        'code_throttled' => 'Tunggu sebentar sebelum meminta kode lagi.',
        'reset_link_invalid' => 'Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru.',
        'registration_closed' => 'Pendaftaran sedang ditutup.',
        'unauthenticated' => 'Kamu belum masuk atau sesi sudah berakhir.',
        'forbidden' => 'Kamu tidak punya akses ke sini.',
    ],
    'backup' => [
        'forbidden' => 'Akun ini tidak diizinkan mengunduh cadangan.',
        'mysql_only' => 'Cadangan SQL hanya untuk MySQL.',
        'dump_failed' => 'Cadangan SQL gagal dibuat.',
    ],
    'category' => [
        'locked_cannot_archive' => 'Kategori aturan tidak boleh diarsipkan.',
    ],
    'notification' => [
        'unknown_group' => 'Grup tidak dikenal.',
        'unknown_type' => 'Jenis tidak dikenal.',
    ],
    'allotment' => [
        'period_already_has' => 'Periode ini sudah punya jatah.',
        'source_unavailable' => 'Sumber draf ini belum tersedia.',
        'approved_cannot_discard' => 'Jatah yang sudah disetujui tidak bisa dibuang.',
        'savings_row_not_reducible' => 'Baris tabungan tidak bisa dikurangi; gunakan Pindah di halaman Tabungan.',
        'savings_row_approved_not_removable' => 'Baris tabungan yang sudah disetujui tidak bisa dihapus.',
        'already_approved' => 'Jatah ini sudah disetujui.',
        'close_previous_period' => 'Tutup bulan periode :period dulu sebelum menyetujui jatah baru.',
        'empty' => 'Jatah masih kosong.',
        'need_inactive' => '":name" sudah nonaktif; buang dari jatah dulu.',
        'exceeds_main_balance' => 'Total jatah :total melebihi saldo Dompet Utama :balance, kelebihan :excess.',
        'need_archived' => 'Kebutuhan ini nonaktif.',
        'need_already_added' => 'Kebutuhan ini sudah ada di jatah.',
        'bucket_archived' => 'Pecahan ini diarsipkan.',
        'bucket_already_added' => 'Pecahan ini sudah ada di jatah.',
        'item_inactive_no_increase' => '":name" nonaktif, jatahnya tidak bisa ditambah.',
        'main_balance_insufficient' => 'Saldo Dompet Utama :balance tidak cukup untuk :amount.',
        'reduce_exceeds_max' => 'Paling banyak bisa dikurangi :max token; sisanya sudah terpakai.',
    ],
    'loan' => [
        'not_borrowed' => ':pocket tidak sedang dipinjam.',
        'exceeds_owed' => 'Pinjaman hanya :owed.',
        'main_balance_insufficient' => 'Saldo Dompet Utama tidak cukup.',
    ],
    'period' => [
        'nothing_to_close' => 'Tidak ada periode yang perlu ditutup.',
        'not_ended' => 'Periode :period baru berakhir :date.',
        'unpaid_token_bills' => 'Ada tagihan token yang belum dibayar. Bayar dulu atau setujui lanjutkan konversi.',
        'invalid_target_pocket' => 'Kantong tujuan tidak valid.',
        'split_exceeds_main' => 'Pecahan melebihi sisa Dompet Utama :splittable.',
    ],
    'bill' => [
        'due_out_of_range' => 'Tanggal terlalu jauh dari periode berjalan.',
        'main_balance_below_fund' => 'Saldo Dompet Utama akan turun di bawah dana tagihan.',
    ],
    'bucket' => [
        'archive_requires_zero_balance' => 'Pecahan hanya bisa diarsipkan bila saldonya nol.',
    ],
    'pocket' => [
        'insufficient_balance' => 'Saldo :pocket tidak cukup.',
    ],
    'transaction' => [
        'already_reversed' => 'Transaksi ini sudah dibatalkan.',
        'period_closed' => 'Periode :period sudah ditutup; koreksi lewat entri susulan.',
        'reverse_insufficient_balance' => 'Saldo :pocket tidak cukup untuk membatalkan transaksi ini.',
        'need_not_found' => 'Kebutuhan tidak ditemukan.',
        'shortfall_pocket_not_direct' => 'Kantong Tekor tidak dipakai langsung.',
        'need_pocket_missing' => 'Kantong kebutuhan belum ada.',
        'fixed_bill_not_found' => 'Biaya tetap tidak ditemukan.',
        'source_pocket_not_found' => 'Kantong asal tidak ditemukan.',
        'destination_pocket_not_found' => 'Kantong tujuan tidak ditemukan.',
        'category_not_found' => 'Kategori tidak ditemukan.',
        'other_note_required' => 'Teks Other wajib diisi.',
        'category_kind_mismatch' => 'Kategori tidak cocok dengan jenis transaksi.',
        'cover_required' => 'Kekurangan :shortfall perlu ditutup dari kantong lain.',
        'cover_source_not_allowed' => 'Sumber penutup tidak diperbolehkan.',
        'cover_total_mismatch' => 'Total sumber harus pas :shortfall.',
    ],
    'transfer' => [
        'route_not_allowed' => 'Perpindahan ini tidak diperbolehkan.',
        'category_must_be_expense_or_other' => 'Pilih kategori Keluar atau Other.',
        'other_purpose_required' => 'Tujuan penarikan wajib diisi untuk Other.',
    ],
    'resource' => [
        'not_found' => 'Data yang diminta tidak ditemukan.',
    ],
    'route' => [
        'not_found' => 'Halaman atau alamat yang diminta tidak ditemukan.',
        'method_not_allowed' => 'Metode ini tidak diizinkan untuk alamat ini.',
    ],
    'csrf' => [
        'token_mismatch' => 'Sesi berakhir. Muat ulang halaman lalu coba lagi.',
    ],
    'validation' => [
        'failed' => 'Data yang kamu isi tidak valid.',
    ],
    'rate' => [
        'too_many_requests' => 'Terlalu banyak permintaan. Coba lagi dalam :seconds detik.',
    ],
    'http' => [
        'client_error' => 'Permintaan tidak dapat diproses.',
    ],
    'server' => [
        'error' => 'Terjadi masalah di sisi kami. Coba lagi nanti.',
    ],
];
