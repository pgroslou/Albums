const tbodyAlbum = document.querySelector("#album-tbody");
const albumTemplate = document.querySelector("#album-row-template");

const tbodySong = document.querySelector("#song-tbody");
const songTemplate = document.querySelector("#song-row-template");

let clone;
let td;
let url;
let img;
let sid = 0;
// let link;
// let numSongs = 0;

// let token = '';

// localStorage.setItem('token', '1');
// token = localStorage.getItem('token');
// console.log(`Login Token: ${token}`);

async function loadAlbums() {
    url = '/albums';
    const response = await fetch(url);
    const result = await response.json();

    clearTable(tbodyAlbum);

    let RelAlbums = result.data.filter(album => album.released === 'Yes');

    for (let i = 0; i < RelAlbums.length; i++) {

        let dateRel = RelAlbums[i].dateReleased;

        clone = document.importNode(albumTemplate.content, true);
        td = clone.querySelectorAll("td");
        link = clone.querySelector("a");
        link.textContent = RelAlbums[i].name;
        link.setAttribute("onclick", `loadSongs(${RelAlbums[i].id}, '${RelAlbums[i].name}')`);
        img = td[1].querySelector("img");
        img.src = `images/${RelAlbums[i].name}.jpg`; // Assuming the image filename is based on the album name
        img.classList.add("fit-picture");
        img.setAttribute("onclick", `loadSongs(${RelAlbums[i].id}, '${RelAlbums[i].name}')`);
        td[2].textContent = `${dateRel} | ${await numSongs(RelAlbums[i].id)} Songs | ${toTimeString(await totalRunTime(RelAlbums[i].id)).split(':')[0]} mins`;
        td[3].textContent = RelAlbums[i].description;

        tbodyAlbum.appendChild(clone);
    }
}

async function loadSongs(id, albumName) {

    const captionSongs = document.querySelector("#CaptionSongs");

    if (id === undefined || id === null) {
        captionSongs.textContent = "Songs";
        return;
    } else {
        captionSongs.textContent = `Songs from ${albumName}`;
        url = `/songs/${id}`;
    }

    clearTable(tbodySong);

    const response = await fetch(url);
    const result = await response.json();
    const songs = result.data;

    for (let x = 0; x < songs.length; x++) {

        let song = songs[x].SongName.trim();
        clone = document.importNode(songTemplate.content, true);
        td = clone.querySelectorAll("td");
        td[0].textContent = songs[x].AlbumOrder;
        td[1].textContent = song;
        sid = x;
        td[2].innerHTML = `<div id="SongPlayer" class="SongPlayer">
                <i data-playing="false" role="switch" class="ph-fill ph-play" id="btnPlayPause${x}" onclick="playSong('#audio${x}', '#btnPlayPause${x}', '#range${x}', '#currentTimeDsp${x}')"></i>
                <i class="ph-fill ph-stop" id="btnStop${x}" onclick="stopSong('#audio${x}', '#btnPlayPause${x}', '#range${x}', '#currentTimeDsp${x}')"></i>                
                <input type="range" class="range" value="0" id="range${x}" onchange="songProgress('#audio${x}', '#btnPlayPause${x}', '#range${x}')" /> 
                <span id="currentTimeDsp${x}">00:00</span> / <span>${songs[x].RunTime.replace('0:0', '')}</span>
                <audio id="audio${x}" src="./audio/${song}.mp3"></audio>
                </div>`;

        // td[3].textContent = songs[x].RunTime.replace('0:0', '');
        td[3].innerHTML = `<i id="btnOpenLyrics" class="ph-fill ph-file" onclick="getLyrics(${songs[x].id})"></i>`

        tbodySong.appendChild(clone);
    }
    const summaryRow = document.createElement("tr");
    summaryRow.innerHTML = `<td></td><td></td><td class="summary" style="text-align: right;">Total runtime: ${toTimeString(songs.reduce((total, song) => total + toSeconds(song.RunTime), 0))}</td><td></td>`;
    tbodySong.appendChild(summaryRow);
}

async function getLyrics(id) {

    const dlgViewLyrics = document.getElementById('dlgViewLyrics');
    const btnClose = document.getElementById('btnClose');
    const title = document.getElementById('SongTitle');

    dlgViewLyrics.showModal();

    const response = await fetch(`/getsong/${id}`);
    const result = await response.json();

    const Songlyrics = document.getElementById('description');
    title.textContent = result.data[0].SongName;
    Songlyrics.value = result.data[0].description;

    btnClose.addEventListener('click', () => {
        dlgViewLyrics.close();
    });
}

let intervalID;

function playSong(audio, playBtn, range, span) {

    const audioContext = new AudioContext();
    const audioElement = document.querySelector(audio);
    const playButton = document.querySelector(playBtn);
    const songRange = document.querySelector(range);
    const ctDisplay = document.querySelector(span);

    console.log(ctDisplay);


    // Check if context is in suspended state (autoplay policy)
    if (audioContext.state === "suspended") {
        audioContext.resume();
    }

    // Play or pause track depending on state
    if (playButton.dataset.playing === "false") {
        audioElement.currentTime = songRange.value;
        audioElement.play();
        playButton.dataset.playing = "true";
        playButton.classList.replace('ph-play', 'ph-pause');

        intervalID = setInterval(() => {
            ctDisplay.textContent = toTimeString(audioElement.currentTime);
        }, 500);

    } else if (playButton.dataset.playing === "true") {
        audioElement.pause();
        clearInterval(intervalID);
        intervalID = null;
        playButton.dataset.playing = "false";
        playButton.classList.replace('ph-pause', 'ph-play');
    }
}

function songProgress(audio, playBtn, range) {

    const audioElement = document.querySelector(audio);
    const playButton = document.querySelector(playBtn);
    const songRange = document.querySelector(range);

    audioElement.currentTime = audioElement.duration * (songRange.value / 100);

    audioElement.play();

    playButton.dataset.playing = "true";
    playButton.classList.replace('ph-play', 'ph-pause');
}

function stopSong(audio, playBtn, range, span) {

    const audioElement = document.querySelector(audio);
    const playButton = document.querySelector(playBtn);
    const songRange = document.querySelector(range);
    const ctDisplay = document.querySelector(span);

    if (playButton.dataset.playing === "true") {
        audioElement.pause();
        audioElement.currentTime = 0;
        songRange.value = 0;
        clearInterval(intervalID);
        intervalID = null;
        ctDisplay.textContent = '00:00';

        playButton.dataset.playing = "false";
        playButton.classList.replace('ph-pause', 'ph-play');
    }
}

// Number of Songs on the Album
async function numSongs(id) {

    url = `/songs/${id}`;
    const response = await fetch(url);
    const result = await response.json();

    return result.data.length;
}

// Total Runtime of the Album
async function totalRunTime(id) {

    url = `/songs/${id}`;
    const response = await fetch(url);
    const result = await response.json();

    return result.data.reduce((total, song) => total + toSeconds(song.RunTime), 0);
}

function clearTable(tableBody) {
    // Remove existing rows from the table body
    if (tableBody.children.length > 0) {
        Array.from(tableBody.children).forEach(row => {
            tableBody.removeChild(row);
        });
    }
}

function toSeconds(timeStr) {
    const [h = 0, m = 0, s = 0] = timeStr.split(':').map(Number);
    return h * 3600 + m * 60 + s;
}

function toTimeString(totalSeconds) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = Math.floor(totalSeconds % 60);
    return [h, m, s].map(n => String(n).padStart(2, '0')).join(':').replace(/^00:/, '');
    // return [h, m, s].map(n => String(n)).join(':');
}

loadAlbums();
loadSongs();
