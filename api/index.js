const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const DATA_FILE = '/tmp/results.json'; // Use /tmp for Vercel, but it is NOT persistent

app.use(cors());
app.use(bodyParser.json());

// Helper function to load results
function loadResults() {
    if (fs.existsSync(DATA_FILE)) {
        try {
            return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        } catch (e) {
            return [];
        }
    }
    return [];
}

// In-memory cache for the current lambda execution
let results = loadResults();

app.post('/webhook', (req, res) => {
    const { content, username } = req.body;

    const newEntry = {
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        content: content || 'No data',
        username: username || 'Unknown'
    };

    results.unshift(newEntry);
    if (results.length > 100) results = results.slice(0, 100);

    // Vercel /tmp is temporary and shared across same-region lambdas, but unstable
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(results, null, 2));
    } catch (e) { }

    res.status(200).send({ status: 'success' });
});

app.get('/api/results', (req, res) => {
    res.json(results);
});

module.exports = app;
