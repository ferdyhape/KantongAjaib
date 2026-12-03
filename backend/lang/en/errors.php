<?php

/*
 * Teks bawaan (Inggris) untuk tiap kode galat API. Kode adalah kontrak stabil;
 * UI memetakan kode ke teksnya sendiri (frontend/src/api/errorMessages.ts).
 * Placeholder :nama diisi dari `params`; parameter rupiah dikirim mentah dan diformat di sini.
 */
return [
    'auth' => [
        'invalid_credentials' => 'Incorrect email or password.',
        'email_unverified' => 'Email not verified. A new code has been sent.',
        'email_taken' => 'Email is already registered.',
        'code_invalid' => 'Code is wrong or has expired.',
        'code_throttled' => 'Please wait a moment before requesting another code.',
        'reset_link_invalid' => 'Link is invalid or has expired. Request a new one.',
        'registration_closed' => 'Registration is currently closed.',
        'unauthenticated' => 'You are not signed in or your session has expired.',
        'forbidden' => 'You do not have access to this.',
    ],
    'backup' => [
        'forbidden' => 'This account is not allowed to download backups.',
        'mysql_only' => 'SQL backup is only available for MySQL.',
        'dump_failed' => 'Failed to create the SQL backup.',
    ],
    'category' => [
        'locked_cannot_archive' => 'Rule categories cannot be archived.',
    ],
    'notification' => [
        'unknown_group' => 'Unknown group.',
        'unknown_type' => 'Unknown type.',
    ],
    'allotment' => [
        'period_already_has' => 'This period already has an allotment.',
        'source_unavailable' => 'This draft source is not available yet.',
        'approved_cannot_discard' => 'An approved allotment cannot be discarded.',
        'savings_row_not_reducible' => 'A savings row cannot be reduced; use Move on the Savings page.',
        'savings_row_approved_not_removable' => 'An approved savings row cannot be removed.',
        'already_approved' => 'This allotment is already approved.',
        'close_previous_period' => 'Close period :period first before approving a new allotment.',
        'empty' => 'The allotment is still empty.',
        'need_inactive' => '":name" is inactive; remove it from the allotment first.',
        'exceeds_main_balance' => 'Allotment total :total exceeds Main Wallet balance :balance, over by :excess.',
        'need_archived' => 'This need is inactive.',
        'need_already_added' => 'This need is already in the allotment.',
        'bucket_archived' => 'This bucket is archived.',
        'bucket_already_added' => 'This bucket is already in the allotment.',
        'item_inactive_no_increase' => '":name" is inactive; its allotment cannot be increased.',
        'main_balance_insufficient' => 'Main Wallet balance :balance is not enough for :amount.',
        'reduce_exceeds_max' => 'At most :max tokens can be reduced; the rest are already used.',
    ],
    'loan' => [
        'not_borrowed' => ':pocket is not currently borrowed.',
        'exceeds_owed' => 'The loan is only :owed.',
        'main_balance_insufficient' => 'Main Wallet balance is not enough.',
    ],
    'period' => [
        'nothing_to_close' => 'There is no period to close.',
        'not_ended' => 'Period :period only ends on :date.',
        'unpaid_token_bills' => 'There are unpaid token bills. Pay them first or agree to continue the conversion.',
        'invalid_target_pocket' => 'The destination pocket is not valid.',
        'split_exceeds_main' => 'The split exceeds the Main Wallet remainder of :splittable.',
    ],
    'bill' => [
        'due_out_of_range' => 'The date is too far from the current period.',
        'main_balance_below_fund' => 'Main Wallet balance will drop below the bill fund.',
    ],
    'bucket' => [
        'archive_requires_zero_balance' => 'A bucket can only be archived when its balance is zero.',
    ],
    'pocket' => [
        'insufficient_balance' => ':pocket balance is not enough.',
    ],
    'transaction' => [
        'already_reversed' => 'This transaction has already been cancelled.',
        'period_closed' => 'Period :period is closed; correct it with a backdated entry.',
        'reverse_insufficient_balance' => ':pocket balance is not enough to cancel this transaction.',
        'need_not_found' => 'Need not found.',
        'shortfall_pocket_not_direct' => 'The Shortfall pocket is not used directly.',
        'need_pocket_missing' => 'The need pocket does not exist yet.',
        'fixed_bill_not_found' => 'Fixed bill not found.',
        'source_pocket_not_found' => 'Source pocket not found.',
        'destination_pocket_not_found' => 'Destination pocket not found.',
        'category_not_found' => 'Category not found.',
        'other_note_required' => 'The Other text is required.',
        'category_kind_mismatch' => 'The category does not match the transaction type.',
        'cover_required' => 'A shortfall of :shortfall must be covered from other pockets.',
        'cover_source_not_allowed' => 'The cover source is not allowed.',
        'cover_total_mismatch' => 'The cover sources must total exactly :shortfall.',
    ],
    'transfer' => [
        'route_not_allowed' => 'This move is not allowed.',
        'category_must_be_expense_or_other' => 'Choose an Expense or Other category.',
        'other_purpose_required' => 'A withdrawal purpose is required for Other.',
    ],
    'resource' => [
        'not_found' => 'The requested data was not found.',
    ],
    'route' => [
        'not_found' => 'The requested page or endpoint was not found.',
        'method_not_allowed' => 'This method is not allowed for this endpoint.',
    ],
    'csrf' => [
        'token_mismatch' => 'Your session expired. Reload the page and try again.',
    ],
    'validation' => [
        'failed' => 'The data you entered is not valid.',
    ],
    'rate' => [
        'too_many_requests' => 'Too many requests. Try again in :seconds seconds.',
    ],
    'http' => [
        'client_error' => 'The request could not be processed.',
    ],
    'server' => [
        'error' => 'Something went wrong on our side. Please try again later.',
    ],
];
