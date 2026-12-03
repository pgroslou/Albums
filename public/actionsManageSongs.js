const tbodySongs = document.querySelector("#Mng-song-tbody");
const songTemplate = document.querySelector("#Mng-song-row-template");
// const form = document.querySelector("#Mng-song-form");
// const submitter = document.querySelector("#Mng-song-form-submit");
// const saveSong = document.querySelector("#Mng-song-form-update");

let clone;
let td;

// async function listAlbums() {
//     url = '/albums';
//     const response = await fetch(url);
//     const result = await response.json();

//     clearTable(tbodyAlbum);

//     for (let i = 0; i < result.data.length; i++) {

//         clone = document.importNode(albumTemplate.content, true);
//         td = clone.querySelectorAll("td");
//         link = clone.querySelector("a");
//         link.textContent = result.data[i].name;
//         link.setAttribute("onclick", `loadAlbum(${result.data[i].id})`);
//         td[0].textContent = result.data[i].id;
//         // td[1].textContent = result.data[i].name;
//         td[2].textContent = result.data[i].released;
//         td[3].textContent = result.data[i].dateReleased;
//         td[4].textContent = result.data[i].description;
//         td[5].querySelector("img").src = `images/${result.data[i].name}.jpg`; // Assuming the image filename is based on the album name

//         tbodyAlbum.appendChild(clone);
//     }
// }

// form.addEventListener('submit', async (e) => {
//     e.preventDefault();
//     const formData = new FormData(form, submitter);

//     const response = await fetch('/album', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ id: formData.get('id'), name: formData.get('name'), released: formData.get('released'), dateReleased: formData.get('dateReleased'), description: formData.get('description') })
//     });
//     const result = await response.json();

//     form.reset();
//     ActionMsg('Album Added!');
//     listAlbums();
// });

// async function loadAlbum(id) {

//     const response = await fetch(`/albums/${id}`);
//     const result = await response.json();

//     const AlbumName = result.data[0].name;
//     // console.log(`Loading album: ${AlbumName} (ID: ${id})`);

//     document.getElementById('Mng-album-id').value = result.data[0].id;
//     document.getElementById('Mng-album-name').value = AlbumName;
//     document.getElementById('Mng-album-released').checked = result.data[0].released === "Yes" ? true : false;
//     document.getElementById('Mng-album-dateReleased').value = result.data[0].dateReleased;
//     document.getElementById('Mng-album-description').value = result.data[0].description;

//     if (AlbumName !== null || AlbumName !== undefined) {
//         document.getElementById("Mng-album-form-picture").src = `images/${AlbumName}.jpg`;
//         // document.getElementById("Mng-album-form-picture").alt = ` - ${AlbumName}`;
//     }

//     topOfPage();
// }

// saveAlbum.addEventListener('click', async (e) => {
//     e.preventDefault();
//     const formData = new FormData(form, submitter);
//     const id = formData.get('id');
//     const rel = formData.get('released') === null ? 'No' : 'Yes';

//     await fetch(`/albums/${id}`, {
//         method: 'PATCH',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ name: formData.get('name'), released: rel, dateReleased: formData.get('dateReleased'), description: formData.get('description') })
//     });

//     ActionMsg('Album updated!');
//     cleartheForm();
//     listAlbums();
// });

// async function deleteAlbum() {
//     const id = document.getElementById('Mng-album-id').value;

//     if (!id) {
//         ActionMsg('Please select an album to delete.');
//         return;
//     }

//     if (confirm('Are you sure you want to delete this album?')) {
//         await fetch(`/albums/${id}`, {
//             method: 'DELETE'
//         });

//         ActionMsg('Album deleted!');
//         cleartheForm();
//         listAlbums();
//     }
// }

async function listSongs() {

    clearTable(tbodySongs);
    const url = '/songs';

    const response = await fetch(url);
    const result = await response.json();
    const songs = result.data;

    for (let x = 0; x < songs.length; x++) {

        clone = document.importNode(songTemplate.content, true);
        td = clone.querySelectorAll("td");
        td[0].textContent = result.data[x].id;
        td[1].textContent = result.data[x].name;
        td[2].textContent = result.data[x].AlbumOrder;
        td[3].textContent = result.data[x].SongName;
        td[4].textContent = result.data[x].RunTime.replace('0:0', ''); // Remove leading "0:0" if present        
        td[5].textContent = result.data[x].Singer;
        td[6].textContent = result.data[x].Leveled;
        td[7].textContent = result.data[x].Ready;
        td[8].textContent = result.data[x].VolAdjustment;
        td[9].textContent = result.data[x].Description;
        tbodySongs.appendChild(clone);
    }
    const summaryRow = document.createElement("tr");
    summaryRow.innerHTML = `<td></td><td></td><td></td><td style="text-align: right;">Total:  </td><td>${toTimeString(songs.reduce((total, song) => total + toSeconds(song.RunTime), 0))}</td>`;
    tbodySongs.appendChild(summaryRow);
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

function ActionMsg(msg) {
    if (msg === '') {
        document.getElementById('ActionMsg').textContent = ``;
    } else {
        document.getElementById('ActionMsg').textContent = `${msg}`;
    }
}

// Clear the Form
// function cleartheForm() {
//     form.reset();
//     ActionMsg('');
//     document.getElementById("Mng-album-form-picture").src = ``;
//     // loadProducts('name','','grid', 'ASC');    
// }

function topOfPage() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// listAlbums();
listSongs();
