const API_KEY = "d1ea4d88";

const movieInput = document.getElementById("movieInput");
const searchBtn = document.getElementById("searchBtn");
const moviesDiv = document.getElementById("movies");
const favoritesDiv = document.getElementById("favorites");
const movieDetails = document.getElementById("movieDetails");
const themeBtn = document.getElementById("themeBtn");

searchBtn.addEventListener("click", searchMovie);

movieInput.addEventListener("keypress", function (e) {
    if (e.key === "Enter") {
        searchMovie();
    }
});

async function searchMovie() {

    const movieName = movieInput.value.trim();

    if (movieName === "") {
        alert("Please enter a movie name");
        return;
    }

    localStorage.setItem("lastSearch", movieName);

    moviesDiv.innerHTML = "<h2>Loading...</h2>";

    try {

        const response = await fetch(
            `https://www.omdbapi.com/?s=${movieName}&apikey=${API_KEY}`
        );

        const data = await response.json();

        if (data.Response === "False") {
            moviesDiv.innerHTML = "<h2>Movie Not Found 😢</h2>";
            return;
        }

        displayMovies(data.Search);

    } catch (error) {

        moviesDiv.innerHTML =
            "<h2>Error fetching data</h2>";

        console.log(error);
    }
}

function displayMovies(movies) {

    moviesDiv.innerHTML = "";

    movies.forEach(movie => {

        const card = document.createElement("div");

        card.classList.add("card");

        const poster =
            movie.Poster !== "N/A"
                ? movie.Poster
                : "https://via.placeholder.com/220x300?text=No+Image";

        card.innerHTML = `
            <img src="${poster}">
            <h3>${movie.Title}</h3>
            <p>${movie.Year}</p>

            <button onclick="showDetails('${movie.imdbID}')">
                View Details
            </button>

            <button onclick="addFavorite('${movie.imdbID}')">
                Add to Favorites
            </button>
        `;

        moviesDiv.appendChild(card);
    });
}

async function showDetails(id) {

    const response = await fetch(
        `https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}&plot=full`
    );

    const movie = await response.json();

    moviesDiv.innerHTML = "";
    favoritesDiv.innerHTML = "";

    movieDetails.innerHTML = `
        <div class="movie-page">

            <img class="movie-poster"
                 src="${movie.Poster}"
                 onerror="this.src='https://placehold.co/300x450?text=No+Image'">

            <div class="movie-info">

                <h1>${movie.Title}</h1>

                <p><strong>⭐ IMDb Rating:</strong> ${movie.imdbRating}</p>

                <p><strong>📅 Year:</strong> ${movie.Year}</p>

                <p><strong>🎭 Actors:</strong> ${movie.Actors}</p>

                <p><strong>🎬 Director:</strong> ${movie.Director}</p>

                <p><strong>✍ Writer:</strong> ${movie.Writer}</p>

                <p><strong>🎵 Genre:</strong> ${movie.Genre}</p>

                <p><strong>⏱ Runtime:</strong> ${movie.Runtime}</p>

                <p><strong>🌍 Language:</strong> ${movie.Language}</p>

                <p><strong>🏆 Awards:</strong> ${movie.Awards}</p>

                <p><strong>📖 Plot:</strong></p>
                <p>${movie.Plot}</p>

                <button onclick="goBack()">
                    ← Back to Search
                </button>

            </div>

        </div>
    `;
}
function goBack() {
    movieDetails.innerHTML = "";
    searchMovie();
}
async function addFavorite(id) {

    const response = await fetch(
        `https://www.omdbapi.com/?i=${id}&apikey=${API_KEY}`
    );

    const movie = await response.json();

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    const exists = favorites.some(
        item => item.imdbID === movie.imdbID
    );

    if (!exists) {

        favorites.push(movie);

        localStorage.setItem(
            "favorites",
            JSON.stringify(favorites)
        );

        loadFavorites();
    }
}

function removeFavorite(id) {

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    favorites = favorites.filter(
        movie => movie.imdbID !== id
    );

    localStorage.setItem(
        "favorites",
        JSON.stringify(favorites)
    );

    loadFavorites();
}

function loadFavorites() {

    let favorites =
        JSON.parse(localStorage.getItem("favorites")) || [];

    favoritesDiv.innerHTML = "";

    favorites.forEach(movie => {

        const card = document.createElement("div");

        card.classList.add("card");

        const poster =
            movie.Poster !== "N/A"
                ? movie.Poster
                : "https://via.placeholder.com/220x300?text=No+Image";

        card.innerHTML = `
            <img src="${poster}">
            <h3>${movie.Title}</h3>
            <p>${movie.Year}</p>

            <button onclick="removeFavorite('${movie.imdbID}')">
                Remove
            </button>
        `;

        favoritesDiv.appendChild(card);
    });
}

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme", "dark");
    } else {
        localStorage.setItem("theme", "light");
    }
});

if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
}

const lastSearch = localStorage.getItem("lastSearch");

if (lastSearch) {
    movieInput.value = lastSearch;
}

loadFavorites();