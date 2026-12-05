const tbodySongs = document.querySelector("#Mng-song-tbody");
const songTemplate = document.querySelector("#Mng-song-row-template");
const songOptionTemplate = document.querySelector("#Mng-song-form-option");

const form = document.querySelector("#Mng-song-form");
const submitter = document.querySelector("#Mng-song-form-submit");
const saveSong = document.querySelector("#Mng-song-form-update");

let clone;
let td;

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

    form.reset();
    ActionMsg('Song Added!');
    listSongs();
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
    document.getElementById('Mng-song-description').value = result.data[0].description;

    topOfPage();
}

saveSong.addEventListener('click', async (e) => {
    e.preventDefault();
    const formData = new FormData(form, submitter);
    const id = formData.get('id');

    const leveled = formData.get('Leveled') === null ? 0 : 1;
    const ready = formData.get('Ready') === null ? 0 : 1;
    // console.log(`Form Data: ${JSON.stringify(Object.fromEntries(formData.entries()))}`);  

    await fetch(`/patchsong/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ AlbumId: formData.get('AlbumId'), AlbumOrder: formData.get('AlbumOrder'), SongName: formData.get('SongName'), RunTime: formData.get('RunTime'), Singer: formData.get('Singer'), Leveled: formData.get('Leveled'), Ready: formData.get('Ready'), VolAdjustment: formData.get('VolAdjustment'), description: formData.get('description') })
    });

    ActionMsg('Song updated!');
    cleartheForm();
    listSongs();
});

// Delete a product         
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
        fetch(`/songs/${id}`, { method: 'DELETE' });

        modal.close();

        ActionMsg('Song Deleted!');
        cleartheForm();
        listSongs();


    });
}

async function listSongs() {

    clearTable(tbodySongs);
    const url = '/songs';
    let albumOrder;

    const response = await fetch(url);
    const result = await response.json();
    const songs = result.data;

    for (let x = 0; x < songs.length; x++) {

        clone = document.importNode(songTemplate.content, true);
        td = clone.querySelectorAll("td");
        th = clone.querySelectorAll("th");

        albumOrder = result.data[x].AlbumOrder;

        if (albumOrder === 1) {
            th[0].textContent = result.data[x].name;
            th[0].setAttribute("colspan", "9");
        } else {
            th[0].style.display = 'none';
        }

        td[0].textContent = result.data[x].id;

        let link = clone.querySelector("a");
        link.textContent = result.data[x].SongName;
        link.setAttribute("onclick", `loadSong(${result.data[x].id})`);
        td[2].textContent = result.data[x].AlbumOrder;
        td[3].textContent = result.data[x].RunTime.replace('0:0', ''); // Remove leading "0:0" if present        
        td[4].textContent = result.data[x].Singer;
        td[5].textContent = result.data[x].Leveled === 1 ? 'Yes' : 'No';
        td[6].textContent = result.data[x].Ready === 1 ? 'Yes' : 'No';
        td[7].textContent = result.data[x].VolAdjustment;
        td[8].textContent = result.data[x].description;
        tbodySongs.appendChild(clone);
    }
    const summaryRow = document.createElement("tr");
    summaryRow.innerHTML = `<td></td><td></td><td style="text-align: right;">Total:  </td><td>${toTimeString(songs.reduce((total, song) => total + toSeconds(song.RunTime), 0))}</td>`;
    tbodySongs.appendChild(summaryRow);
}

async function addAlbumsToSelect() {

    const response = await fetch('/albums');
    const result = await response.json();

    const albumSelect = document.getElementById('Mng-song-albumName');

    for (let x = 0; x < result.data.length; x++) {
        clone = document.importNode(songOptionTemplate.content, true);
        let option = clone.querySelector("option");
        option.textContent = result.data[x].name;
        option.value = result.data[x].id;
        albumSelect.appendChild(clone);
    }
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
