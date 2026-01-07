import dotenv from 'dotenv';
dotenv.config({ path: '.env.server' });
import bcrypt from 'bcrypt';
import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'server/database.sqlite');

const db = new sqlite3.Database(dbPath);

async function createTestUser() {
    const email = 'test@gmail.com';
    const password = '123456';
    const name = 'Test User';

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = uuidv4();
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`;

    db.run(
        'INSERT OR REPLACE INTO users (id, name, email, password, avatar) VALUES (?, ?, ?, ?, ?)',
        [userId, name, email, hashedPassword, avatar],
        (err) => {
            if (err) {
                console.error('Error creating test user:', err);
            } else {
                console.log('✅ Test user created successfully!');
                console.log('Email: test@gmail.com');
                console.log('Password: 123456');
            }
            db.close();
        }
    );
}

createTestUser();
