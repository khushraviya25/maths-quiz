const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Debug: Check current directory
console.log('Current directory:', __dirname);
console.log('Public path:', path.join(__dirname, 'public'));

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Database file path
const DB_FILE = path.join(__dirname, 'results.json');

// Initialize database file if it doesn't exist
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, '[]');
    console.log('Created results.json');
}

// Helper function to read results
function readResults() {
    try {
        const data = fs.readFileSync(DB_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Helper function to write results
function writeResults(data) {
    try {
        fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
        return true;
    } catch (error) {
        return false;
    }
}

// API: Get all results
app.get('/api/results', function(req, res) {
    const results = readResults();
    results.sort(function(a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.time - b.time;
    });
    res.json(results);
});

// API: Save new result
app.post('/api/results', function(req, res) {
    const name = req.body.name;
    const score = req.body.score;
    const total = req.body.total;
    const time = req.body.time;
    const date = req.body.date;

    if (!name || score === undefined || !total || !time || !date) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const results = readResults();
    const newEntry = {
        id: Date.now().toString(),
        name: name,
        score: parseInt(score),
        total: parseInt(total),
        time: parseInt(time),
        date: date,
        created_at: new Date().toISOString()
    };

    results.push(newEntry);

    if (writeResults(results)) {
        console.log('Saved:', name, '-', score, '/', total);
        res.json({ success: true, id: newEntry.id });
    } else {
        res.status(500).json({ error: 'Failed to save' });
    }
});

// API: Clear all results
app.delete('/api/results', function(req, res) {
    writeResults([]);
    res.json({ success: true });
});

// API: Health check
app.get('/api/health', function(req, res) {
    res.json({ status: 'ok' });
});

// Serve index.html for all routes
app.get('/', function(req, res) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('*', function(req, res) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start server
app.listen(PORT, function() {
    console.log('=================================');
    console.log('  MATHS QUIZ SERVER STARTED');
    console.log('=================================');
    console.log('  Port:', PORT);
    console.log('  Database: results.json');
    console.log('=================================');
});