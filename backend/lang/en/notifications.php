<?php

return [
    'groups' => [
        'pinjaman' => 'Loans',
        'token' => 'Tokens',
        'kantong' => 'Pockets',
        'biaya_tetap' => 'Fixed Bills',
        'jadwal' => 'Schedule',
    ],

    'types' => [
        'loan_outstanding' => [
            'label' => 'Outstanding loan',
            'description' => 'At the start of the period and every 7 days while a loan remains.',
            'title' => 'Outstanding loan',
            'body' => 'There is still :owed borrowed between pockets.',
        ],
        'token_low' => [
            'label' => 'Tokens running low',
            'description' => 'Once per need per period when the threshold is reached.',
            'title' => ':name tokens running low',
            'body' => ':balance left of this period\'s allotment.',
        ],
        'token_depleted' => [
            'label' => 'Tokens depleted',
            'description' => 'Once per need per period when tokens reach zero.',
            'title' => ':name tokens depleted',
            'body' => 'This period\'s allotment is fully used.',
        ],
        'leftover_accumulating' => [
            'label' => 'Leftover pocket accumulating',
            'description' => 'When the balance passes the threshold in Settings, then at every period close.',
            'title' => 'Leftover pocket accumulating',
            'body' => 'The Leftover pocket balance :balance is above the :threshold threshold.',
        ],
        'shortfall_pocket_low' => [
            'label' => 'Shortfall pocket running low',
            'description' => 'When the Shortfall pocket balance drops below the threshold.',
            'title' => 'Shortfall pocket :name running low',
            'body' => ':balance left of this period\'s allotment.',
        ],
        'shortfall_pocket_depleted' => [
            'label' => 'Shortfall pocket depleted',
            'description' => 'When the Shortfall pocket balance reaches zero.',
            'title' => 'Shortfall pocket :name depleted',
            'body' => 'This period\'s allotment is fully used.',
        ],
        'leftover_covering_shortfall' => [
            'label' => 'Leftover pocket covering a shortfall',
            'description' => 'When the Leftover pocket is used to cover a shortfall.',
            'title' => 'Leftover pocket covered a shortfall',
            'body' => 'The Leftover pocket was used for :amount on :reference.',
            'body_no_reference' => 'The Leftover pocket was used for :amount on a shortfall.',
        ],
        'main_balance_low' => [
            'label' => 'Main Wallet balance low',
            'description' => 'When the balance is below a percentage of the salary estimate.',
            'title' => 'Main Wallet balance low',
            'body' => 'The Main Wallet balance is down to :balance.',
        ],
        'bill_due' => [
            'label' => 'Due date reminder',
            'description' => 'D-3 and D-0, then D+1 if unpaid.',
            'title' => ':name is due in :days days',
            'title_today' => ':name is due today',
            'title_overdue' => ':name was due yesterday',
            'body' => 'Estimated :estimate.',
            'body_unpaid' => 'Not yet recorded as paid.',
        ],
        'period_close_due' => [
            'label' => 'Time to close the period',
            'description' => 'At the end of the period if it has not been closed.',
            'title' => 'Time to close the period',
            'body' => 'Period :period has ended. Close it to summarise and move the remainder.',
        ],
        'allotment_missing' => [
            'label' => 'New period allotment not created',
            'description' => 'The previous period is closed but there is no new allotment.',
            'title' => 'New period allotment not created',
            'body' => 'Create the :period allotment so tokens are filled.',
        ],
        'salary_reminder' => [
            'label' => 'Salary reminder',
            'description' => 'On salary day: has the salary arrived?',
            'title' => 'Has your salary arrived?',
            'body' => 'Record this month\'s salary so the Main Wallet matches.',
        ],
    ],
];
