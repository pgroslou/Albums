// index.js
const express = require('express');
const db = require('./database');
// const fs = require('fs/promises');
// const multer = require('multer');
// const path = require('path');
const net = require('net');
// const bcrypt = require('bcrypt');

const app = express();
const PORT = 3000;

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

// GET VSTDownloads records
// app.get('/VSTDownloads', (req, res) => { 

//     let sql = `SELECT VSTDownloads.VSTID, vstplugins.name, VSTDownloads.Downloads 
//     FROM vstplugins, VSTDownloads 
//     WHERE VSTDownloads.VSTID = vstplugins.id
//     ORDER BY vstplugins.name;`;

//     db.all(sql, [], (err, rows) => {
//         if (err) return res.status(500).json({ error: err.message });
//         res.json({ data: rows });
//     });
// });

// Full Text Search
// app.get('/search/:item', (req, res) => {   

//     const { item } = req.params;
//     let i = item;
//     if (item.includes('-')) {
//       i = item.replace('-',' ');
//     }

//     let sql = `SELECT * FROM Search WHERE Search='${i}'`;        

//     db.all(sql, [], (err, rows) => {
//         if (err) return res.status(500).json({ error: err.message });
//         res.json({ data: rows });
//     });
// });


// PATCH: Update Album record
app.patch('/albums/:id', (req, res) => {
  const { id } = req.params;
  const { name, released, dateReleased, description } = req.body;
  const sql = `UPDATE Albums SET name=?, released=?, dateReleased=?, description=? WHERE id=${id}`;
  // const sql2 = `UPDATE Search SET name=?, type=?, category=?, folder=? WHERE name='${name}'`;    
  // console.log(sql);
  // console.log(sql2);

  db.run(sql, [name, released, dateReleased, description], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ id: this.lastID, name, released, dateReleased, description });
  });

  // console.log(`Album with ID ${id} updated: name=${name}, released=${released}, dateReleased=${dateReleased}, description=${description}`);

  // db.run(sql2, [name, type, category, folder], function (err) {
  //     if (err) return res.status(500).json({ error: err.message });
  //     res.status(200);
  // }); 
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
  const { AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment, description } = req.body;
  const sql = `UPDATE Songs SET AlbumId=?, AlbumOrder=?, SongName=?, RunTime=?, Singer=?, Leveled=?, Ready=?, VolAdjustment=?, description=? WHERE id=${id}`;


  db.run(sql, [AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment, description], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json({ id: this.lastID, AlbumId, AlbumOrder, SongName, RunTime, Singer, Leveled, Ready, VolAdjustment, description });
  });

});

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
  // const sql2 = 'DELETE FROM Search WHERE name = ?';   
  // const sql3 = 'DELETE FROM VSTDownloads WHERE VSTID = ?';        

  db.run(sql, req.params.id, function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'Deleted successfully' });
  });

  // PATCH: VSTDownloads
  // app.patch('/VSTDownloads/:id', (req, res) => {
  //   const { id } = req.params;    
  //   const sql = `UPDATE VSTDownloads SET Downloads = COALESCE(Downloads, 0) + 1 WHERE VSTID = ?;`;        

  //   db.run(sql, id, function (err) {
  //     if (err) {
  //       console.log(err.message);
  //       return res.status(500).json({ error: err.message });    }
  //     res.status(200);
  //   }); 
  // });

  // app.get('/VSTDownloads/:id', (req, res) => {     
  //     const sql = `SELECT * FROM VSTDownloads WHERE id = ?`;                    

  //     db.all(sql, req.params.id, (err, rows) => {
  //         if (err) return res.status(500).json({ error: err.message });
  //         res.json({ data: rows });           
  //     });
  // });

  // Add Downloads record...
  // app.post('/AddVSTDownloads/:vstid', (req, res) => {

  //     const sql = `INSERT INTO VSTDownloads (VSTID, Downloads) VALUES (?, 0)`;        

  //     db.run(sql, [req.params.vstid], function (err) {
  //       if (err) return res.status(500).json({ error: err.message });
  //       res.status(200);  
  //     });
  // });


  // Login query...
  // app.get('/login/:username/:pword', (req, res) => {     
  //     const { username, pword } = req.params;    
  //     const sql = `SELECT * FROM vstdbaccounts WHERE username = '${username}'`;                
  //     let token = 0;
  //     let errMsg = '';

  //     db.all(sql, [],  async (err, rows) => {     

  //       if(rows.length) {        
  //         try {
  //           if(await bcrypt.compare(pword, rows[0].pword)) {        
  //             token = 1;                        
  //             errMsg = 'Login Successfull!';
  //           } else {
  //             errMsg = 'Password not Valid';             
  //           }
  //         } catch {
  //           res.status(500).send();
  //         }
  //       } else {
  //         errMsg = 'User Not Found';        
  //       }
  //       // console.log(errMsg);

  //       res.json({ data: rows, token: token, errMsg: errMsg });           
  //     });
  // });


  // db.run(sql2, req.params.name, function (err) {
  //     if (err) {
  //       return res.status(500).json({ error: err.message }); 
  //     }
  //     res.status(200);
  // });

  // db.run(sql3, req.params.id, function (err) {
  //     if (err) {
  //       return res.status(500).json({ error: err.message }); 
  //     }
  //     res.status(200);
  // });
});

// const DESTINATIONS = {
//   plugins: 'public/plugins/',  
//   images: 'public/images/'
// };

// Upload Plugins...
// const storage = multer.diskStorage({

//   destination: (req, file, cb) => {    
//     const dir = DESTINATIONS[req.body.fileupload];    
//     if (!dir) return cb(new Error('Invalid destination'));
//     cb(null, dir);
//   },
//   filename: (req, file, cb) => {
//     // never trust the client's filename
//     const fn = file.originalname;  
//     cb(null, `${fn}`);
//   }
// });

// const upload = multer({
//   storage,
//   limits: { fileSize: 5 * 1024 * 1024 * 100 }, // 524 MB
//   fileFilter: (req, file, cb) => {
//     const ok = "*.*";
//     cb(ok ? null : new Error('Unsupported file type'), ok);
//   }
// });

// app.post('/api/vstplugins/plugins', upload.array('files', 5), (req, res) => {

//   if(!req.files.length) return res.status(400).send(`<h2>Error: No file(s) Selected</h2><br/><a href="/">Back Home</a>`); 
//   let fl = req.files.map(f => f.filename);
//   res.status(200).send(`<h2>File(s) uploaded: ${fl} </h2><br/><a href="/">Back Home</a>`);

// });

// app.use((err, req, res, next) => {

//   if (err) {
//     if (err.code === 'LIMIT_UNEXPECTED_FILE') {      
//       return res.status(400).send(`<h2>Error: More than 5 files selected</h2><br/><a href="/">Back Home</a>`); 
//     }    
//     return res.status(400).send(`<h2>Error: ${err.message}</h2><br/><a href="/">Back Home</a>`); 
//   }
//   next(err);
// });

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
