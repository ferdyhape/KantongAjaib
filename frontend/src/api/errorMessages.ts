import { rp } from '@/lib/money'

/**
 * Peta sementara kode galat API → teks Indonesia (sampai R6 menyediakan i18n sungguhan).
 * Kode adalah kontrak dengan backend (backend/lang/en/errors.php); tes backend memastikan keduanya sama.
 * Placeholder :nama diisi dari `params`; parameter rupiah dikirim mentah dan diformat di sini.
 */
export const errorMessages: Record<string, string> = {
  'auth.invalid_credentials': 'Email atau kata sandi salah.',
  'auth.email_unverified': 'Email belum diverifikasi. Kode baru sudah dikirim.',
  'auth.email_taken': 'Email sudah terdaftar.',
  'auth.code_invalid': 'Kode salah atau sudah kedaluwarsa.',
  'auth.code_throttled': 'Tunggu sebentar sebelum meminta kode lagi.',
  'auth.reset_link_invalid': 'Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru.',
  'auth.registration_closed': 'Pendaftaran sedang ditutup.',
  'backup.forbidden': 'Akun ini tidak diizinkan mengunduh cadangan.',
  'backup.mysql_only': 'Cadangan SQL hanya untuk MySQL.',
  'backup.dump_failed': 'Cadangan SQL gagal dibuat.',
  'category.locked_cannot_archive': 'Kategori aturan tidak boleh diarsipkan.',
  'notification.unknown_group': 'Grup tidak dikenal.',
  'notification.unknown_type': 'Jenis tidak dikenal.',
  'allotment.period_already_has': 'Periode ini sudah punya jatah.',
  'allotment.source_unavailable': 'Sumber draf ini belum tersedia.',
  'allotment.approved_cannot_discard': 'Jatah yang sudah disetujui tidak bisa dibuang.',
  'allotment.savings_row_not_reducible': 'Baris tabungan tidak bisa dikurangi; gunakan Pindah di halaman Tabungan.',
  'allotment.savings_row_approved_not_removable': 'Baris tabungan yang sudah disetujui tidak bisa dihapus.',
  'allotment.already_approved': 'Jatah ini sudah disetujui.',
  'allotment.close_previous_period': 'Tutup bulan periode :period dulu sebelum menyetujui jatah baru.',
  'allotment.empty': 'Jatah masih kosong.',
  'allotment.need_inactive': '":name" sudah nonaktif; buang dari jatah dulu.',
  'allotment.exceeds_main_balance': 'Total jatah :total melebihi saldo Dompet Utama :balance, kelebihan :excess.',
  'allotment.need_archived': 'Kebutuhan ini nonaktif.',
  'allotment.need_already_added': 'Kebutuhan ini sudah ada di jatah.',
  'allotment.bucket_archived': 'Pecahan ini diarsipkan.',
  'allotment.bucket_already_added': 'Pecahan ini sudah ada di jatah.',
  'allotment.item_inactive_no_increase': '":name" nonaktif, jatahnya tidak bisa ditambah.',
  'allotment.main_balance_insufficient': 'Saldo Dompet Utama :balance tidak cukup untuk :amount.',
  'allotment.reduce_exceeds_max': 'Paling banyak bisa dikurangi :max token; sisanya sudah terpakai.',
  'loan.not_borrowed': ':pocket tidak sedang dipinjam.',
  'loan.exceeds_owed': 'Pinjaman hanya :owed.',
  'loan.main_balance_insufficient': 'Saldo Dompet Utama tidak cukup.',
  'period.nothing_to_close': 'Tidak ada periode yang perlu ditutup.',
  'period.not_ended': 'Periode :period baru berakhir :date.',
  'period.unpaid_token_bills': 'Ada tagihan token yang belum dibayar. Bayar dulu atau setujui lanjutkan konversi.',
  'period.invalid_target_pocket': 'Kantong tujuan tidak valid.',
  'period.split_exceeds_main': 'Pecahan melebihi sisa Dompet Utama :splittable.',
  'bill.due_out_of_range': 'Tanggal terlalu jauh dari periode berjalan.',
  'bill.main_balance_below_fund': 'Saldo Dompet Utama akan turun di bawah dana tagihan.',
  'bucket.archive_requires_zero_balance': 'Pecahan hanya bisa diarsipkan bila saldonya nol.',
  'pocket.insufficient_balance': 'Saldo :pocket tidak cukup.',
  'transaction.already_reversed': 'Transaksi ini sudah dibatalkan.',
  'transaction.period_closed': 'Periode :period sudah ditutup; koreksi lewat entri susulan.',
  'transaction.reverse_insufficient_balance': 'Saldo :pocket tidak cukup untuk membatalkan transaksi ini.',
  'transaction.need_not_found': 'Kebutuhan tidak ditemukan.',
  'transaction.shortfall_pocket_not_direct': 'Kantong Tekor tidak dipakai langsung.',
  'transaction.need_pocket_missing': 'Kantong kebutuhan belum ada.',
  'transaction.fixed_bill_not_found': 'Biaya tetap tidak ditemukan.',
  'transaction.source_pocket_not_found': 'Kantong asal tidak ditemukan.',
  'transaction.destination_pocket_not_found': 'Kantong tujuan tidak ditemukan.',
  'transaction.category_not_found': 'Kategori tidak ditemukan.',
  'transaction.other_note_required': 'Teks Other wajib diisi.',
  'transaction.category_kind_mismatch': 'Kategori tidak cocok dengan jenis transaksi.',
  'transaction.cover_required': 'Kekurangan :shortfall perlu ditutup dari kantong lain.',
  'transaction.cover_source_not_allowed': 'Sumber penutup tidak diperbolehkan.',
  'transaction.cover_total_mismatch': 'Total sumber harus pas :shortfall.',
  'transfer.route_not_allowed': 'Perpindahan ini tidak diperbolehkan.',
  'transfer.category_must_be_expense_or_other': 'Pilih kategori Keluar atau Other.',
  'transfer.other_purpose_required': 'Tujuan penarikan wajib diisi untuk Other.',
}

const MONEY_PARAMS = new Set(['amount', 'balance', 'total', 'excess', 'owed', 'shortfall', 'splittable'])

function formatParam(name: string, value: unknown): string {
  if (MONEY_PARAMS.has(name)) return rp(value as string | number)
  if (name === 'date' && typeof value === 'string') return value.split('-').reverse().join('-')
  return String(value)
}

/** Teks Indonesia untuk satu kode galat, atau undefined bila kode tidak dikenal. */
export function errorText(code: string | undefined, params: Record<string, unknown> = {}): string | undefined {
  const template = code ? errorMessages[code] : undefined
  if (template === undefined) return undefined
  return template.replace(/:([a-z_]+)/g, (whole, name: string) => (name in params ? formatParam(name, params[name]) : whole))
}
