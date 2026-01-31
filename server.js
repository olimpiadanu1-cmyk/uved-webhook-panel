const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DATA_FILE = path.join(__dirname, 'results.json');

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Load existing results
let results = [];
if (fs.existsSync(DATA_FILE)) {
    try {
        results = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    } catch (e) {
        results = [];
    }
}

// Webhook endpoint
app.post('/webhook', (req, res) => {
    const { content, username } = req.body;
    
    const newEntry = {
        id: Date.now(),
        timestamp: new Date().toLocaleString(),
        content: content || 'No data',
        username: username || 'Unknown'
    };

    results.unshift(newEntry);
    
    // Keep only last 100 entries
    if (results.length > 100) results = results.slice(0, 100);

    fs.writeFileSync(DATA_FILE, JSON.stringify(results, null, 2));
    
    console.log('Received webhook:', newEntry);
    res.status(200).send({ status: 'success' });
});

// API for the frontend
app.get('/api/results', (req, res) => {
    res.json(results);
});

app.listen(PORT, () => {
    console.log(`Uved Webhook Panel running at http://localhost:${PORT}`);
    console.log(`Your webhook URL to put in XenForo: http://YOUR_SERVER_IP:${PORT}/webhook`);
});
