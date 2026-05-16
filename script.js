/* ═══════════════════════════════════════════════════════════════
   Movie Cruiser — script.js
   Place this file at: public/js/script.js

   Functions:
     getMovies()      — fetch & render movies list
     getFavourites()  — fetch & render favourites list
     addFavourite(id) — add a movie to favourites
     deleteFavourite(id) — remove a movie from favourites
═══════════════════════════════════════════════════════════════ */

var BASE = 'http://localhost:3000';

/* ─────────────────────────────────────────────────────────────
   HELPER — Hide loading spinner
───────────────────────────────────────────────────────────── */
function hideSpinner(id) {
  var el = document.getElementById(id);
  if (el) {
    el.style.display = 'none';
  }
}

/* ─────────────────────────────────────────────────────────────
   HELPER — Update count badge text
───────────────────────────────────────────────────────────── */
function updateCount(badgeId, count, label) {
  var el = document.getElementById(badgeId);
  if (el) {
    el.textContent = count + ' ' + label;
  }
}

/* ─────────────────────────────────────────────────────────────
   HELPER — Build a <li> card for the Movies section
   @param {Object} movie  { id, title, posterPath }
   @returns {HTMLLIElement}
───────────────────────────────────────────────────────────── */
function buildMovieCard(movie) {
  var li = document.createElement('li');
  li.dataset.id = movie.id;

  li.innerHTML =
    '<div class="movie-card">' +
      '<img' +
        ' src="' + (movie.posterPath || 'https://via.placeholder.com/160x180?text=No+Image') + '"' +
        ' alt="' + movie.title + '"' +
        ' onerror="this.src=\'https://via.placeholder.com/160x180?text=No+Image\'"' +
      '/>' +
      '<div class="card-body">' +
        '<div class="card-title">' + movie.title + '</div>' +
        '<button class="btn-add-fav" onclick="addFavourite(\'' + movie.id + '\')">' +
          '&#9733; Add to Favourite' +
        '</button>' +
      '</div>' +
    '</div>';

  return li;
}

/* ─────────────────────────────────────────────────────────────
   HELPER — Build a <li> card for the Favourites section
   @param {Object} movie  { id, title, posterPath }
   @returns {HTMLLIElement}
───────────────────────────────────────────────────────────── */
function buildFavCard(movie) {
  var li = document.createElement('li');
  li.dataset.id = movie.id;

  li.innerHTML =
    '<div class="movie-card">' +
      '<img' +
        ' src="' + (movie.posterPath || 'https://via.placeholder.com/160x180?text=No+Image') + '"' +
        ' alt="' + movie.title + '"' +
        ' onerror="this.src=\'https://via.placeholder.com/160x180?text=No+Image\'"' +
      '/>' +
      '<div class="card-body">' +
        '<div class="card-title">' + movie.title + '</div>' +
        '<button class="btn-delete" onclick="deleteFavourite(\'' + movie.id + '\')">' +
          '&#128465; Delete' +
        '</button>' +
      '</div>' +
    '</div>';

  return li;
}

/* ─────────────────────────────────────────────────────────────
   getMovies()
   — Fetches all movies from http://localhost:3000/movies
   — Populates <ul id="moviesList"> in the DOM
   — Returns a Promise that resolves with the JSON array
───────────────────────────────────────────────────────────── */
function getMovies() {
  return fetch(BASE + '/movies')
    .then(function (res) {
      return res.json();
    })
    .then(function (movies) {
      hideSpinner('moviesSpinner');

      var list = document.getElementById('moviesList');
      list.innerHTML = '';

      if (!movies.length) {
        list.innerHTML = '<li class="empty-state">No movies found.</li>';
      } else {
        movies.forEach(function (movie) {
          list.appendChild(buildMovieCard(movie));
        });
      }

      updateCount(
        'moviesCount',
        movies.length,
        movies.length === 1 ? 'movie' : 'movies'
      );

      return movies;
    })
    .catch(function (err) {
      hideSpinner('moviesSpinner');
      document.getElementById('moviesList').innerHTML =
        '<li class="empty-state">Could not load movies. Is json-server running?</li>';
      console.error('getMovies error:', err);
    });
}

/* ─────────────────────────────────────────────────────────────
   getFavourites()
   — Fetches all favourites from http://localhost:3000/favourites
   — Populates <ul id="favouritesList"> in the DOM
   — Returns a Promise that resolves with the JSON array
───────────────────────────────────────────────────────────── */
function getFavourites() {
  return fetch(BASE + '/favourites')
    .then(function (res) {
      return res.json();
    })
    .then(function (favs) {
      hideSpinner('favsSpinner');

      var list = document.getElementById('favouritesList');
      list.innerHTML = '';

      if (!favs.length) {
        list.innerHTML = '<li class="empty-state">No favourites yet. Add some!</li>';
      } else {
        favs.forEach(function (fav) {
          list.appendChild(buildFavCard(fav));
        });
      }

      updateCount(
        'favsCount',
        favs.length,
        favs.length === 1 ? 'favourite' : 'favourites'
      );

      return favs;
    })
    .catch(function (err) {
      hideSpinner('favsSpinner');
      document.getElementById('favouritesList').innerHTML =
        '<li class="empty-state">Could not load favourites. Is json-server running?</li>';
      console.error('getFavourites error:', err);
    });
}

/* ─────────────────────────────────────────────────────────────
   addFavourite(id)
   — Click handler for "Add to Favourite" buttons
   — Fetches the movie by id from /movies/:id
   — POSTs it to http://localhost:3000/favourites
   — Refreshes the favourites list in the DOM
   — Returns a Promise that resolves with the updated favourites list
   @param {number|string} id  — the movie's id
───────────────────────────────────────────────────────────── */
function addFavourite(id) {
  return fetch(BASE + '/favourites')
    .then(function (res) {
      return res.json();
    })
    .then(function (favs) {
      // ✅ Check using movieId field, NOT fav.id
      var alreadyAdded = favs.some(function (fav) {
        return String(fav.movieId) === String(id);
      });

      if (alreadyAdded) {
        alert('⚠️ This movie is already in your favourites!');
        return null;
      }

      return fetch(BASE + '/movies/' + id)
        .then(function (res) {
          return res.json();
        })
        .then(function (movie) {
          var favData = {
            movieId:    movie.id,   // ✅ store original movie id separately
            title:      movie.title,
            posterPath: movie.posterPath
          };
          return fetch(BASE + '/favourites', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(favData)
          });
        })
        .then(function (res) {
          return res.json();
        })
        .then(function () {
          return getFavourites();
        });
    })
    .catch(function (err) {
      console.error('addFavourite error:', err);
    });
}

/* ─────────────────────────────────────────────────────────────
   deleteFavourite(id)
   — Click handler for "Delete" buttons in Favourites section
   — Sends DELETE request to http://localhost:3000/favourites/:id
   — Refreshes the favourites list in the DOM
   — Returns a Promise that resolves with the updated favourites list
   @param {number|string} id  — the favourite's id
───────────────────────────────────────────────────────────── */
function deleteFavourite(id) {
  return fetch(BASE + '/favourites/' + id, {
    method: 'DELETE'
  })
    .then(function () {
      return getFavourites();
    })
    .catch(function (err) {
      console.error('deleteFavourite error:', err);
    });
}

