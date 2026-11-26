// database.js
const sqlite3 = require('sqlite3').verbose();

// Open or create the database file
const db = new sqlite3.Database('./Albums.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to the SQLite database.');
        
        // Initialize the table
        db.run(`
            CREATE TABLE IF NOT EXISTS Albums (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                released TEXT NOT NULL,
                dateReleased TEXT NOT NULL,
                description TEXT);    
        `, (tableErr) => {
            if (tableErr) {
                console.error('Error creating Albums table:', tableErr.message);
            }
        });

        // db.run(`
        //     CREATE TABLE IF NOT EXISTS vstdbaccounts (
        //         id INTEGER PRIMARY KEY AUTOINCREMENT,
        //         username TEXT NOT NULL,
        //         pword TEXT NOT NULL                
        //     )
        // `, (tableErr) => {
        //     if (tableErr) {
        //         console.error('Error creating vstdbaccounts table:', tableErr.message);
        //     }
        // });

        // db.run(`
        //     CREATE TABLE IF NOT EXISTS VSTDownloads (
        //         id INTEGER PRIMARY KEY AUTOINCREMENT,
        //         VSTID INTEGER NOT NULL,
        //         Downloads INTEGER NOT NULL DEFAULT 0
        //     )
        // `, (tableErr) => {
        //     if (tableErr) {
        //         console.error('Error creating VSTDownloads table:', tableErr.message);
        //     }
        // });
    }
});

module.exports = db;
