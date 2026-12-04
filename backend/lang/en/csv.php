<?php

return [
    'period_close' => [
        'filename' => 'period-close-:period.csv',
        'header' => ['Section', 'Name', 'Value', 'Value 2'],
        'section' => ['summary' => 'Summary', 'category' => 'Category', 'pocket' => 'Pocket', 'bill' => 'Bill'],
        'period' => 'Period',
        'summary' => [
            'income' => 'Income',
            'spending_total' => 'Spending',
            'change' => 'Change',
            'shortfall_used' => 'Shortfall used',
            'loans_taken' => 'Loans taken',
            'loans_repaid' => 'Loans repaid',
            'loans_outstanding' => 'Outstanding loans',
        ],
        'bill_paid' => 'paid',
        'bill_unpaid' => 'unpaid',
    ],
];
