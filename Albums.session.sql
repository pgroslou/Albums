CREATE TABLE IF NOT EXISTS Albums (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    released TEXT NOT NULL,
    dateReleased TEXT NOT NULL,
    description TEXT
);