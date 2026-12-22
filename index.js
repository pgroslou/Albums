// index.js
const express = require('express');
const db = require('./database');
// const fs = require('fs/promises');
const multer = require('multer');
// const path = require('path');
const net = require('net');
// const bcrypt = require('bcrypt');

const app = express();
const PORT = 5000;

app.use(express.json());
app.use(express.static('public')); // Serves your HTML UI

// GET: Retrieve all Albums records
app.get('/Albums', (req, res) => {

  let sql = `SELECT * FROM Albums ORDER BY dateReleased DESC;`;
  // console.log(sql);

  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

// GET: Retrieve all Songs
app.get('/Songs', (req, res) => {

  // let sql = `SELECT * FROM Songs;`;
  let sql = `
  SELECT 
    Songs.id,
    Albums.name,
    Songs.SongName,
    Songs.AlbumOrder,
    Songs.RunTime,
    Songs.Singer,
    Songs.Leveled,
    Songs.Ready,
    Songs.VolAdjustment,
    Songs.description
  FROM Albums, Songs
  WHERE Albums.id = Songs.AlbumId
  ORDER BY Albums.name, Songs.AlbumOrder ASC`;
  // console.log(sql);

  db.all(sql, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

// GET: Retrieve Songs by Album ID
app.get('/Songs/:albumid', (req, res) => {

  let sql = `
  SELECT 
    Songs.id,
    Albums.name,
    Songs.SongName,
    Songs.AlbumOrder,
    Songs.RunTime,
    Songs.Singer,
    Songs.Leveled,
    Songs.Ready,
    Songs.VolAdjustment,
    Songs.description
  FROM Albums, Songs
  WHERE Albums.id = Songs.AlbumId AND Songs.AlbumId = ?
  ORDER BY Songs.AlbumOrder ASC`;
  // console.log(sql);

  db.all(sql, [req.params.albumid], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

// POST: Add a new Album
app.post('/album', (req, res) => {
  const { name, released, dateReleased, description } = req.body;
  const sql = 'INSERT INTO Albums (name, released, dateReleased, description) VALUES (?, ?, ?, ?)';

  db.run(sql, [name, released, dateReleased, description], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ id: this.lastID, name, released, dateReleased, description });
  });
});

// POST: Add a new Song
app.post('/song', (req, res) => {
  const { AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment, description } = req.body;
  const sql = 'INSERT INTO Songs (AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';

  db.run(sql, [AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment, description], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ id: this.lastID, AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment, description });
  });
});

// PATCH: Update Album record
app.patch('/albums/:id', (req, res) => {
  const { id } = req.params;
  const { name, released, dateReleased, description } = req.body;
  const sql = `UPDATE Albums SET name=?, released=?, dateReleased=?, description=? WHERE id=${id}`;

  db.run(sql, [name, released, dateReleased, description], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ id: this.lastID, name, released, dateReleased, description });
  });
});

app.get('/albums/:id', (req, res) => {
  const sql = `SELECT * FROM albums WHERE id = ?`;

  db.all(sql, req.params.id, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

// PATCH: Update Song record
app.patch('/patchsong/:id', (req, res) => {
  const { id } = req.params;
  const { AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment } = req.body;
  const sql = `UPDATE Songs SET AlbumId=?, AlbumOrder=?, SongName=?, RunTime=?, Singer=?, Leveled=?, Ready=?, VolAdjustment=? WHERE id=${id}`;
  // console.log(id, SongName);

  db.run(sql, [AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ id: this.lastID, AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment });
  });
});

// PATCH: Update Song AlbumOrder
app.patch('/albumorder/:id', (req, res) => {
  const { id } = req.params;
  const { AlbumOrder } = req.body;
  const sql = `UPDATE Songs SET AlbumOrder=? WHERE id=${id}`;

  db.run(sql, [AlbumOrder], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ id: this.lastID, AlbumOrder });
  });
});

// PATCH: Update Song Description
app.patch('/songdesc/:id', (req, res) => {
  const { id } = req.params;
  const { description } = req.body;
  const sql = `UPDATE Songs SET description=? WHERE id=${id}`;

  db.run(sql, [description], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ id: this.lastID, description });
  });

});

// GET: Song by ID
app.get('/getsong/:id', (req, res) => {
  const sql = `SELECT * FROM Songs WHERE id = ?`;
  // console.log(`Fetching song with ID: ${req.params.id} : ${sql}`);

  db.all(sql, req.params.id, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ data: rows });
  });
});

// DELETE: Remove an Album by ID
app.delete('/albums/:id', (req, res) => {
  const sql = 'DELETE FROM Albums WHERE id = ?';

  db.run(sql, req.params.id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Deleted Album successfully' });
  });
});

// DELETE: Remove a Song by Song ID
app.delete('/song/:id', (req, res) => {
  const sql = 'DELETE FROM Songs WHERE id = ?';

  db.run(sql, req.params.id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Deleted successfully' });
  });
});

// DELETE: Remove a Song by Album ID
app.delete('/songs/:albumid', (req, res) => {
  const sql = 'DELETE FROM Songs WHERE AlbumId = ?';

  db.run(sql, req.params.albumid, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Deleted Songs successfully' });
  });
});

// Upload Files...
const DESTINATIONS = {
  song: 'public/audio/',
  images: 'public/images/'
};

const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    const dir = DESTINATIONS[req.body.fileupload];
    if (!dir) return cb(new Error('Invalid destination'));
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    // never trust the client's filename
    const fn = file.originalname;
    cb(null, `${fn}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 * 100 }, // 524 MB
  fileFilter: (req, file, cb) => {
    const ok = "*.*";
    cb(ok ? null : new Error('Unsupported file type'), ok);
  }
});

app.post('/songUpload', upload.array('files', 5), (req, res) => {

  if (!req.files.length) return res.status(400).send(`<h2>Error: No file(s) Selected</h2><br/><a href="/Songs.html">Back to Songs</a><br><br><a href="/Albums.html">Back to Albums</a>`);
  let fl = req.files.map(f => f.filename);
  res.status(200).send(`<h2>File(s) uploaded: ${fl} </h2><br/><a href="/Songs.html">Back to Songs</a><br><br><a href="/Albums.html">Back to Albums</a>`);

});

app.use((err, req, res, next) => {

  if (err) {
    if (err.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).send(`<h2>Error: More than 5 files selected</h2><br/><a href="/Songs.html">Back to Songs</a><br><br><a href="/Albums.html">Back to Albums</a>`);
    }
    return res.status(400).send(`<h2>Error: ${err.message}</h2><br/><a href="/Songs.html">Back to Songs</a><br><br><a href="/Albums.html">Back to Albums</a>`);
  }
  next(err);
});
// End File Upload


function isPortAvailable(port, host = 'localhost') {
  return new Promise((resolve) => {
    const tester = net.createServer()
      .once('error', (err) => {
        resolve(err.code !== 'EADDRINUSE');
      })
      .once('listening', () => {
        tester.close(() => resolve(true));
      })
    app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
  });
}

// usage    
(async () => {
  console.log(await isPortAvailable(PORT)); // true or false
})();

// app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}?orderBy=name`));
