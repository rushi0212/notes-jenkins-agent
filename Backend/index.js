import express from "express";
import cors from "cors";
import pg from "pg";
import 'dotenv/config';

const { Pool } = pg;

const app = express();
const port = 3000;

// PostgreSQL connection
const pool = new Pool({
    user: process.env.DB_USER || "postgres",
    host: process.env.DB_HOST || "localhost",
    database: process.env.DB_NAME || "notes",
    password: process.env.DB_PASSWORD ,
    port: process.env.DB_PORT || 5432
});

app.use(cors());
app.use(express.json());

// GET all notes
app.get("/api/notes", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM note ORDER BY id DESC"
        );

        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to fetch notes" });
    }
});

// POST new note
app.post("/api/notes", async (req, res) => {
    try {
        const { title, content } = req.body;

        const result = await pool.query(
            `INSERT INTO note (title, content)
             VALUES ($1, $2)
             RETURNING *`,
            [title, content]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to create note" });
    }
});

// DELETE note
app.delete("/api/notes/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({ error: "Invalid note ID" });
        }

        const result = await pool.query(
            "DELETE FROM note WHERE id = $1 RETURNING id",
            [id]
        );

        if (result.rowCount === 0) {
            return res.status(404).json({ error: "Note not found" });
        }

        res.sendStatus(200);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to delete note" });
    }
});

// Test PostgreSQL connection and start server
async function startServer() {
    try {
        await pool.query("SELECT NOW()");

        console.log("PostgreSQL connected successfully");

        app.listen(port, () => {
            console.log(`Server running on http://localhost:${port}`);
        });
    } catch (error) {
        console.error("PostgreSQL connection failed:", error);
        process.exit(1);
    }
}

startServer();
