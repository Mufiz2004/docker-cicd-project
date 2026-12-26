const express = require('express');

const app = express();
const PORT = process.env.PORT || 3000;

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

// Start the server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
});
