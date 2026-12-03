<?php

it('melayani endpoint health', function () {
    $this->getJson('/api/health')->assertOk()->assertExactJson(['status' => 'ok', 'registration' => true]);
});
