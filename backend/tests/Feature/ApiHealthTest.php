<?php

it('returns ok from v1 health endpoint', function () {
    $response = $this->getJson('/api/v1/health');

    $response->assertOk()
        ->assertJson([
            'data' => [
                'status' => 'ok',
                'version' => 'v1',
            ],
        ]);
});

it('exposes sanctum csrf cookie endpoint', function () {
    $response = $this->get('/sanctum/csrf-cookie');

    $response->assertNoContent();
});
