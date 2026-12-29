const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');

const app = require('./index');

// Test 1: Root endpoint
test('GET / should return welcome message', async () => {
    const response = await request(app).get('/');

    assert.strictEqual(response.status, 200);

    assert.strictEqual(
        response.text,
        'Welcome to our Docker CI/CD Project - Automated CI/CD Test!'
    );
});

// Test 2: Health endpoint
test('GET /health should return healthy status', async () => {
    const response = await request(app).get('/health');

    assert.strictEqual(response.status, 200);

    assert.deepStrictEqual(response.body, {
        status: 'OK',
        message: 'Application is healthy'
    });
});
