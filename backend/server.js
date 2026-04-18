const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// --- DATABASE CONNECTION ---
const dbConfig = { 
    host: 'localhost', 
    user: 'root', 
    password: '', 
    database: 'growth_tracker' 
};

let db;
async function initDB() {
    try {
        db = await mysql.createPool(dbConfig);
        console.log("✅ Database Connected");
    } catch (e) { 
        console.error("❌ DB Connection Error:", e.message); 
    }
}
initDB();

// --- API ROUTES ---

// GET: Fetch History
app.get('/api/history', async (req, res) => {
    try {
        const [rows] = await db.execute(`
            SELECT h.*, a.advice 
            FROM habits h 
            LEFT JOIN ai_responses a ON h.id = a.habit_id 
            ORDER BY h.created_at DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: "Failed to fetch history" });
    }
});

// POST: Save Activity & Generate Advice
app.post('/api/habits', async (req, res) => {
    try {
        const { activity, category, description, duration, mood } = req.body;
        const aiAdvice = `Excellent progress on your ${duration}m ${activity} session! Tracking ${category} while in a ${mood} state is key to growth. ${description ? 'Your notes provide great context for improvement.' : 'Keep it up!'}`;

        const [result] = await db.execute(
            'INSERT INTO habits (activity, category, description, duration, mood) VALUES (?, ?, ?, ?, ?)', 
            [activity, category, description, duration, mood]
        );
        
        await db.execute('INSERT INTO ai_responses (habit_id, advice) VALUES (?, ?)', 
            [result.insertId, aiAdvice]);

        res.status(201).json({ success: true, advice: aiAdvice });
    } catch (error) {
        res.status(500).json({ error: "Failed to save" });
    }
});

// DELETE: Remove Activity
// Dapat ganito ang hitsura ng iyong delete route sa server.js
app.delete('/api/habits/:id', async (req, res) => {
    try {
        const { id } = req.params;
        // Siguraduhing tama ang table name mo (habits)
        await db.execute('DELETE FROM habits WHERE id = ?', [id]);
        res.json({ success: true });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Delete failed" });
    }
});

app.listen(3000, () => console.log('🚀 Server running on http://localhost:3000'));