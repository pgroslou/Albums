const tbodyAlbum = document.querySelector("#album-tbody");
const albumTemplate = document.querySelector("#album-row-template");

const tbodySong = document.querySelector("#song-tbody");
const songTemplate = document.querySelector("#song-row-template");

let clone;
let td;
let url;
let img;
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

    for (let i = 0; i < result.data.length; i++) {

        clone = document.importNode(albumTemplate.content, true);
        td = clone.querySelectorAll("td");
        link = clone.querySelector("a");
        link.textContent = result.data[i].name;
        link.setAttribute("onclick", `loadSongs(${result.data[i].id}, '${result.data[i].name}')`);
        img = td[1].querySelector("img");
        img.src = `images/${result.data[i].name}.jpg`; // Assuming the image filename is based on the album name
        img.classList.add("fit-picture");
        img.setAttribute("onclick", `loadSongs(${result.data[i].id}, '${result.data[i].name}')`);
        td[2].textContent = `${result.data[i].dateReleased} | ${await numSongs(result.data[i].id)} Songs | ${toTimeString(await totalRunTime(result.data[i].id)).split(':')[0]} mins`;
        td[3].textContent = result.data[i].description;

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

        clone = document.importNode(songTemplate.content, true);
        td = clone.querySelectorAll("td");
        td[0].textContent = result.data[x].AlbumOrder;
        td[1].textContent = result.data[x].SongName;
        clone.querySelector('#audioPlayer').setAttribute('src', `./audio/${result.data[x].SongName.trim()}.mp3`);

        td[3].textContent = result.data[x].RunTime.replace('0:0', ''); // Remove leading "0:0" if present

        tbodySong.appendChild(clone);
    }
    const summaryRow = document.createElement("tr");
    summaryRow.innerHTML = `<td></td><td></td><td style="text-align: right;">Total:  </td><td>${toTimeString(songs.reduce((total, song) => total + toSeconds(song.RunTime), 0))}</td>`;
    tbodySong.appendChild(summaryRow);
}

async function numSongs(id) {

    url = `/songs/${id}`;
    const response = await fetch(url);
    const result = await response.json();

    return result.data.length;
}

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
    const s = totalSeconds % 60;
    return [h, m, s].map(n => String(n).padStart(2, '0')).join(':').replace(/^00:/, '');
    // return [h, m, s].map(n => String(n)).join(':');
}

loadAlbums();
loadSongs();
