<?php

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;

require_once __DIR__.'/Helpers.php';

pest()->extend(TestCase::class)->use(RefreshDatabase::class)->in('Feature', 'Unit');
