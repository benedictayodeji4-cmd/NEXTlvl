const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use((req, res, next) => {
    console.log(`[Engine] ${req.method} request to ${req.url}`);
    next();
});

// --- API ROUTES ---

// Health Check
app.get('/api/ping', (req, res) => res.json({ status: 'online' }));

// Route for Contact Form
app.post('/api/contact', (req, res) => {
    const { name, email, message } = req.body;
    db.run('INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)', [name, email, message], function (err) {
        if (err) return res.status(500).json({ error: 'Failed to save message' });
        res.status(200).json({ success: true, messageId: this.lastID });
    });
});

// --- STATIC FILES ---
app.use(express.static(path.join(__dirname, '../public')));

// SPA Support (Redirect everything else to index.html)
app.use((req, res) => {
    if (req.url.startsWith('/api')) {
        return res.status(404).json({ error: 'API route not found' });
    }
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
    console.log(`Next LVL Engine running at http://localhost:${PORT}`);
});
