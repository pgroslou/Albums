const tbodySongs = document.querySelector("#Mng-song-tbody");
const songTemplate = document.querySelector("#Mng-song-row-template");
const songOptionTemplate = document.querySelector("#Mng-song-form-option");
const albumSelect = document.getElementById('Mng-song-albumName');
// const albumFilter = document.getElementById('AlbumFilter');

const form = document.querySelector("#Mng-song-form");
const submitter = document.querySelector("#Mng-song-form-submit");

const saveSong = document.querySelector("#Mng-song-form-update");

let clone;
let tr;
let td;
let filter = 'Select an Album';
let SourceRow;
let totalNumSongs = 0;

// let token = localStorage.getItem('token');
// console.log(`Login Token: ${token}`);

// Add Songs to the table
form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form, submitter);
    const leveled = formData.get('Leveled') === null ? 0 : 1;
    const ready = formData.get('Ready') === null ? 0 : 1;
    // console.log(`Form Data: ${JSON.stringify(Object.fromEntries(formData.entries()))}`);

    const response = await fetch('/song', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: formData.get('id'), AlbumId: formData.get('AlbumId'), AlbumOrder: formData.get('AlbumOrder'), SongName: formData.get('SongName'), RunTime: formData.get('RunTime'), Singer: formData.get('Singer'), Leveled: leveled, Ready: ready, VolAdjustment: formData.get('VolAdjustment'), description: formData.get('description') })
    });
    const result = await response.json();

    cleartheForm();
    listSongs();
    ActionMsg('Song Added!');
});

async function loadSong(id) {

    const response = await fetch(`/getsong/${id}`);
    const result = await response.json();

    document.getElementById('Mng-song-id').value = result.data[0].id;
    document.getElementById('Mng-song-albumName').value = result.data[0].AlbumId;
    document.getElementById('Mng-song-albumOrder').value = result.data[0].AlbumOrder;
    document.getElementById('Mng-song-name').value = result.data[0].SongName;
    document.getElementById('Mng-song-runtime').value = result.data[0].RunTime;
    document.getElementById('Mng-song-singer').value = result.data[0].Singer;
    document.getElementById('Mng-song-leveled').checked = result.data[0].Leveled === 1 ? true : false;
    document.getElementById('Mng-song-ready').checked = result.data[0].Ready === 1 ? true : false;
    document.getElementById('Mng-song-volAdj').value = result.data[0].VolAdjustment;
    // document.getElementById('Mng-song-description').value = result.data[0].description;

    const albumSelect = document.getElementById('Mng-song-albumName');
    const albumName = albumSelect.options[albumSelect.selectedIndex].textContent;
    // document.getElementById("Mng-album-form-picture").src = `images/${albumName}.jpg`;

    // console.log(albumSelect.options[albumSelect.selectedIndex].textContent);

    topOfPage();
}

saveSong.addEventListener('click', async (e) => {
    e.preventDefault();
    const formData = new FormData(form, submitter);
    const id = formData.get('id');

    const leveled = formData.get('Leveled') === null ? 0 : 1;
    const ready = formData.get('Ready') === null ? 0 : 1;

    await fetch(`/patchsong/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AlbumId: formData.get('AlbumId'), AlbumOrder: formData.get('AlbumOrder'), SongName: formData.get('SongName'), RunTime: formData.get('RunTime'), Singer: formData.get('Singer'), Leveled: formData.get('Leveled'), Ready: formData.get('Ready'), VolAdjustment: formData.get('VolAdjustment') })
    });

    cleartheForm();
    listSongs();
    ActionMsg('Song updated!');
});

// Delete a Song         
function deleteSong() {

    const id = document.getElementById('Mng-song-id').value;

    if (!id) {
        ActionMsg('Please select a song to delete.');
        return;
    }

    const btnDel = document.getElementById("Mng-song-form-delete");
    const modal = document.getElementById("delModal");
    const btnYes = document.getElementById("btnDelYes");
    const btnNo = document.getElementById("btnDelNo");
    const n = document.getElementById('Mng-song-name').value;
    const delMsg = `Are you sure you want to Delete: ${id}: ${n}?`;

    document.getElementById('delMsg').textContent = delMsg;

    modal.showModal();

    btnNo.addEventListener('click', () => {
        modal.close();
    });

    btnYes.addEventListener('click', () => {
        fetch(`/song/${id}`, { method: 'DELETE' });

        modal.close();

        cleartheForm();
        listSongs();
        ActionMsg('Song Deleted!');
    });
}

// List Songs in Table
async function listSongs() {

    clearTable(tbodySongs);

    const url = '/songs';
    let tmpAlbumName = '';

    const response = await fetch(url);
    const result = await response.json();

    if (!filter.includes('Select an Album')) {
        songs = result.data.filter(song => song.name === filter);
    } else {
        songs = result.data;
    }

    totalNumSongs = result.data.length;

    songs.forEach(song => {
        clone = document.importNode(songTemplate.content, true);
        tr = clone.querySelector('.AlbumSongList');
        td = clone.querySelectorAll("td");
        th = clone.querySelectorAll("th");

        if (tmpAlbumName !== song.name) {
            th[0].textContent = song.name;
            th[0].setAttribute("colspan", "10");
        } else {
            th[0].style.display = 'none';
        }

        td[0].textContent = song.id;
        let link = clone.querySelector("a");
        link.textContent = song.SongName;
        link.setAttribute("onclick", `loadSong(${song.id})`);
        td[2].textContent = song.AlbumOrder;
        td[3].textContent = song.RunTime.replace('0:0', ''); // Remove leading "0:0" if present        
        td[4].textContent = song.Singer;
        td[5].textContent = song.Leveled === 1 ? 'Yes' : 'No';
        td[6].textContent = song.Ready === 1 ? 'Yes' : 'No';
        td[7].textContent = song.VolAdjustment;
        td[8].innerHTML = `<i id="btnOpenLyrics" class="ph-fill ph-file" onclick="getLyrics(${song.id})"></i>`;
        tbodySongs.appendChild(clone);

        tmpAlbumName = song.name;

    });

    const summaryRow = document.createElement("tr");
    summaryRow.innerHTML = `<td></td>
    <td class="summary" style="text-align: right;">Totals:</td><td class="summary">${songs.length} Songs</td>
    <td class="summary">${toTimeString(songs.reduce((total, song) => total + toSeconds(song.RunTime), 0))} h:m:s</td>`;
    tbodySongs.appendChild(summaryRow);

    addEventListeners();
    ActionMsg('');
}

let sid = '';

async function getLyrics(id) {

    const dlgViewLyrics = document.getElementById('dlgViewLyrics');
    const btnClose = document.getElementById('btnClose');
    const btnSave = document.querySelector('#btnSave');
    const title = document.getElementById('SongTitle');

    sid = id;

    dlgViewLyrics.showModal();

    const response = await fetch(`/getsong/${id}`);
    const result = await response.json();

    const Songlyrics = document.getElementById('description');
    title.textContent = result.data[0].SongName;
    Songlyrics.value = result.data[0].description;

    btnClose.addEventListener('click', () => {
        lyricsForm.reset();
        dlgViewLyrics.close();
    });
}

const lyricsForm = document.getElementById('lyricsForm');

lyricsForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(lyricsForm, btnSave);

    await fetch(`/songdesc/${sid}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: formData.get('description') })
    });

    lyricsForm.reset();
    dlgViewLyrics.close();
    ActionMsg('Lyrics Saved');
});

//*** Drag & Drop Start - Song Reorder
function dragStart() {
    // console.log('Drag Start', this.textContent);
    SourceRow = this;
}

function dragEnter() {
    this.classList.add('over');
    // console.log('Drag Enter');
}

function dragOver(e) {
    e.preventDefault();
    // console.log('Drag Over');
}

function dragLeave() {
    this.classList.remove('over');
    // console.log('Drag Leave');
}

function dragDrop() {
    // console.log('Drag Drop');

    tbodySongs.insertBefore(SourceRow, this);
    SaveOrder();

    this.classList.remove('over');

    // console.log(SourceRow.children[1].textContent);
    SourceRow = null;
}

function addEventListeners() {
    const draggables = document.querySelectorAll('.draggable-item');

    draggables.forEach(draggable => {
        draggable.addEventListener('drop', dragDrop);
        draggable.addEventListener('dragstart', dragStart);
        draggable.addEventListener('dragenter', dragEnter);
        draggable.addEventListener('dragover', dragOver);
        draggable.addEventListener('dragleave', dragLeave);
    });
}

function SaveOrder() {

    const rows = document.querySelectorAll('.draggable-item');

    if (totalNumSongs === rows.length) {
        ActionMsg(`Can't Drag n Drop when all songs are listed! Select an Album.`);
        return;
    }

    let albumOrder;
    let songID;
    let x = 1;

    rows.forEach(row => {
        // const cells = Array.from(row.children);
        const cells = row.children;
        songID = cells[0].textContent;
        updateAlbumOrder(x, songID);
        x++;
    });

    listSongs();
    ActionMsg('Song order updated!');
}

async function updateAlbumOrder(albumOrder, songID) {

    let url = `/albumorder/${songID}`;

    await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AlbumOrder: albumOrder })
    });
}
//*** DnD Over

async function addAlbumsToSelect() {

    const response = await fetch('/albums');
    const result = await response.json();
    let option;

    for (let x = 0; x < result.data.length; x++) {
        clone = document.importNode(songOptionTemplate.content, true);
        option = clone.querySelector("option");
        option.textContent = result.data[x].name;
        option.value = result.data[x].id;
        albumSelect.appendChild(clone);

        //     clone = document.importNode(songOptionTemplate.content, true);
        //     option = clone.querySelector("option");
        //     option.textContent = result.data[x].name;
        //     option.value = result.data[x].id;
        //     albumFilter.appendChild(clone);

    }
}

// albumFilter.addEventListener('change', async (e) => {
albumSelect.addEventListener('change', async (e) => {

    const idx = e.target.selectedIndex;
    filter = e.target.options[idx].textContent;
    listSongs();
});

// albumSelect.addEventListener('change', async (e) => {

//     const img = document.getElementById('Mng-album-form-picture');
//     const idx = e.target.selectedIndex;
//     if (idx === 0) {
//         img.src = '';
//         return;
//     }

//     img.src = `images/${e.target.options[idx].textContent}.jpg`;
// });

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
function cleartheForm() {
    form.reset();
    ActionMsg('');
    // document.getElementById("Mng-album-form-picture").src = ``;
    // loadProducts('name','','grid', 'ASC');    
}

function topOfPage() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

addAlbumsToSelect();
listSongs();
