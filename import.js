const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const args = process.argv;

if (args.length < 3) {
    console.log('Usage: node import.js <filename.csv>');
    return;
}

const filename = args[2];

const db = new sqlite3.Database('./albums', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');

        // Initialize the table
        db.run(`
            CREATE TABLE IF NOT EXISTS Songs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                AlbumId INTEGER NOT NULL,
                AlbumOrder INTEGER NOT NULL,
                SongName TEXT NOT NULL,
                RunTime TEXT NOT NULL,
                Singer TEXT,
                Leveled BOOLEAN DEFAULT FALSE,
                Ready BOOLEAN DEFAULT FALSE,
                VolAdjustment INTEGER DEFAULT 0,
                description TEXT);
        `, (tableErr) => {
            if (tableErr) {
                console.error('Error creating table:', tableErr.message);
            }
        });

        // Read CSV and parse it
        const csv = fs.readFileSync(filename, 'utf8').split('\n').slice(1); // Skip header
        console.log(csv);

        for (const line of csv) {
            if (!line.trim())
                continue;
            const [AlbumId, AlbumOrder, SongName, Singer, RunTime, Leveled, Ready, VolAdjustment, description] = line.split(',');

            db.prepare('INSERT INTO Songs (AlbumId, AlbumOrder, SongName, Singer, RunTime, Leveled, Ready, VolAdjustment, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)').run(AlbumId, AlbumOrder, SongName, Singer, RunTime, Leveled, Ready, VolAdjustment, description);

        }

    }
});


console.log('Import complete!');