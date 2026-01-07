import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.resolve(__dirname, '../database.sqlite');

const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

function initializeDatabase() {
    db.serialize(() => {
        // Users Table
        db.run(`
            CREATE TABLE IF NOT EXISTS users (
              id TEXT PRIMARY KEY,
              name TEXT NOT NULL,
              email TEXT UNIQUE NOT NULL,
              password TEXT NOT NULL,
              plan TEXT DEFAULT 'free',
              role TEXT DEFAULT 'user',
              avatar TEXT,
              refresh_token TEXT,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `, (err) => {
            if (err) console.error('Error creating users table:', err.message);
            else {
                // Check and add missing columns for existing table
                const columnsToAdd = ['role', 'refresh_token', 'two_factor_secret', 'two_factor_enabled'];
                columnsToAdd.forEach(col => {
                    db.run(`ALTER TABLE users ADD COLUMN ${col} TEXT`, (err) => {
                        // Ignore error if column exists
                    });
                });
            }
        });

        // Images Table
        db.run(`
            CREATE TABLE IF NOT EXISTS images (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                prompt TEXT NOT NULL,
                image_url TEXT NOT NULL,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY(user_id) REFERENCES users(id)
            )
        `, (err) => {
            if (err) console.error('Error creating images table:', err.message);
        });

        // Password Reset Tokens
        db.run(`
            CREATE TABLE IF NOT EXISTS password_reset_tokens (
                email TEXT NOT NULL,
                token TEXT NOT NULL,
                expires_at DATETIME NOT NULL
            )
        `, (err) => {
            if (err) console.error('Error creating password_reset_tokens table:', err.message);
        });

        console.log('Database initialized');
    });
}

export default db;
