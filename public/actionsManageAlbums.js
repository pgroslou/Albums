const tbodyAlbum = document.querySelector("#Mng-album-tbody");
const albumTemplate = document.querySelector("#Mng-album-row-template");
const form = document.querySelector("#Mng-album-form");
const submitter = document.querySelector("#Mng-album-form-submit");
const saveAlbum = document.querySelector("#Mng-album-form-update");

let clone;
let td;

async function listAlbums() {

    const response = await fetch('/albums');
    const result = await response.json();

    clearTable(tbodyAlbum);

    for (let i = 0; i < result.data.length; i++) {

        clone = document.importNode(albumTemplate.content, true);
        td = clone.querySelectorAll("td");
        link = clone.querySelector("a");
        link.textContent = result.data[i].name;
        link.setAttribute("onclick", `loadAlbum(${result.data[i].id})`);
        td[0].textContent = result.data[i].id;
        // td[1].textContent = result.data[i].name;
        td[2].textContent = result.data[i].released;
        td[3].textContent = result.data[i].dateReleased;
        td[4].textContent = result.data[i].description;
        td[5].querySelector("img").src = `images/${result.data[i].name}.jpg`; // Assuming the image filename is based on the album name

        tbodyAlbum.appendChild(clone);
    }
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form, submitter);
    const rel = formData.get('released') === null ? 'No' : 'Yes';
    const relDate = document.getElementById('Mng-album-dateReleased');

    if (!valReleaseDate(formData, relDate)) { return; }

    const response = await fetch('/album', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: formData.get('id'), name: formData.get('name'), released: rel, dateReleased: formData.get('dateReleased'), description: formData.get('description') })
    });
    const result = await response.json();

    cleartheForm();
    listAlbums();
    ActionMsg('Album Added!');
});

async function loadAlbum(id) {

    const response = await fetch(`/albums/${id}`);
    const result = await response.json();

    const AlbumName = result.data[0].name;
    // console.log(`Loading album: ${AlbumName} (ID: ${id})`);

    document.getElementById('Mng-album-id').value = result.data[0].id;
    document.getElementById('Mng-album-name').value = AlbumName;
    document.getElementById('Mng-album-released').checked = result.data[0].released === "Yes" ? true : false;
    document.getElementById('Mng-album-dateReleased').value = result.data[0].dateReleased;
    document.getElementById('Mng-album-description').value = result.data[0].description;

    if (AlbumName !== null || AlbumName !== undefined) {
        document.getElementById("Mng-album-form-picture").src = `images/${AlbumName}.jpg`;
        // document.getElementById("Mng-album-form-picture").alt = ` - ${AlbumName}`;
    }

    topOfPage();
}

saveAlbum.addEventListener('click', async (e) => {
    e.preventDefault();
    const formData = new FormData(form, submitter);
    const id = formData.get('id');
    const rel = formData.get('released') === null ? 'No' : 'Yes';
    const relDate = document.getElementById('Mng-album-dateReleased');

    if (!valReleaseDate(formData, relDate)) { return; }

    await fetch(`/albums/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: formData.get('name'), released: rel, dateReleased: formData.get('dateReleased'), description: formData.get('description') })
    });

    cleartheForm();
    listAlbums();
    ActionMsg('Album updated!');
});

// Delete a product         
function deleteAlbum() {

    const id = document.getElementById('Mng-album-id').value;

    if (!id) {
        ActionMsg('Please select an album to delete.');
        return;
    }

    const btnDel = document.getElementById("Mng-album-form-delete");
    const modal = document.getElementById("delModal");
    const btnYes = document.getElementById("btnDelYes");
    const btnNo = document.getElementById("btnDelNo");
    const n = document.getElementById('Mng-album-name').value;
    const delMsg = `Are you sure you want to Delete: ${id}: ${n}, and the songs?`;

    document.getElementById('delMsg').textContent = delMsg;

    modal.showModal();

    btnNo.addEventListener('click', () => {
        modal.close();
    });

    btnYes.addEventListener('click', () => {
        fetch(`/albums/${id}`, { method: 'DELETE' });
        fetch(`/songs/${id}`, { method: 'DELETE' });

        modal.close();

        cleartheForm();
        listAlbums();
        ActionMsg('Album & Songs Deleted!');
    });
}

function clearTable(tableBody) {
    // Remove existing rows from the table body
    if (tableBody.children.length > 0) {
        Array.from(tableBody.children).forEach(row => {
            tableBody.removeChild(row);
        });
    }
}

function valReleaseDate(formData, relDate) {

    const rel = formData.get('released') === null ? 'No' : 'Yes';

    if (rel === "No") {
        if (formData.get('dateReleased') !== '') {
            relDate.value = '';
            ActionMsg('Album needs to be Released inorder to enter a Release Date');
            return false;
        } else {
            return true;
        }
    } else if (rel === "Yes") {
        if (formData.get('dateReleased') === '') {
            ActionMsg('Album needs a Release Date');
            return false;
        }
    }
    return true;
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
    document.getElementById("Mng-album-form-picture").src = ``;
    // loadProducts('name','','grid', 'ASC');    
}

function topOfPage() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

listAlbums();
// loadSongs();
