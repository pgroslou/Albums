const tbodyAlbum = document.querySelector("#album-tbody");
const albumTemplate = document.querySelector("#album-row-template");

const tbodySong = document.querySelector("#song-tbody");
const songTemplate = document.querySelector("#song-row-template");

let clone;
let td;

async function loadAlbums() {
    url = '/albums';
    const response = await fetch(url);
    const result = await response.json();

    clearTable(tbodyAlbum);

    for (let i = 0; i < result.data.length; i++) {

        clone = document.importNode(albumTemplate.content, true);
        td = clone.querySelectorAll("td");
        link = clone.querySelector("a");
        // td[0].textContent = result.data[i].id;
        // td[0].innerHTML = `<a href="" onclick="loadSongs(${result.data[i].id})">${result.data[i].name}</a>`;
        link.textContent = result.data[i].name;
        link.setAttribute("onclick", `loadSongs(${result.data[i].id})`);
        // td[2].textContent = result.data[i].released;
        td[1].querySelector("img").src = `images/${result.data[i].name}.jpg`; // Assuming the image filename is based on the album name
        td[2].textContent = result.data[i].dateReleased;
        td[3].textContent = result.data[i].description;

        tbodyAlbum.appendChild(clone);
    }
}

async function loadSongs(id) {

    if (id === undefined || id === null) {
        url = '/songs';
    } else {
        url = `/songs/${id}`;
    }

    clearTable(tbodySong);

    const response = await fetch(url);
    const result = await response.json();

    for (let x = 0; x < result.data.length; x++) {

        clone = document.importNode(songTemplate.content, true);
        td = clone.querySelectorAll("td");
        td[0].textContent = result.data[x].AlbumOrder;
        // td[1].textContent = result.data[x].id;
        // td[1].textContent = result.data[x].name;
        td[1].textContent = result.data[x].SongName;
        td[2].textContent = result.data[x].RunTime;
        // td[5].textContent = result.data[x].Singer;
        // td[6].textContent = result.data[x].Leveled ? "Yes" : "No"; // Display "Yes" or "No" based on the boolean value
        // td[7].textContent = result.data[x].Ready ? "Yes" : "No"; // Display "Yes" or "No" based on the boolean value
        // td[8].textContent = result.data[x].VolAdjustment;
        // td[9].textContent = result.data[x].description;

        tbodySong.appendChild(clone);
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

loadAlbums();
loadSongs();
