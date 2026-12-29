const express = require('express');

const app = express();

// Basic API endpoint
app.get('/', (req, res) => {
    res.send('Welcome to our Docker CI/CD Project - Automated CI/CD Test!');
});

// Health-check endpoint
app.get('/health', (req, res) => {
    res.status(200).json({
        status: 'OK',
        message: 'Application is healthy'
    });
});

module.exports = app; 
