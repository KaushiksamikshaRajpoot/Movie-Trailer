import { useState } from "react";
import movieTrailer from "movie-trailer";
import "./MovieTrailer.css";

type Movie = {
  Title: string;
  Year: string;
  Poster: string;
  Plot: string;
  imdbRating: string;
  Released: string;
};

const API_KEY = "a7845272";

export default function MovieTrailer() {
  const [movieName, setMovieName] = useState("");
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [trailerId, setTrailerId] = useState<string | null>(null);

  const getYouTubeId = (url: string) => {
    try {
      const parsed = new URL(url);
      if (parsed.hostname.includes("youtube.com")) {
        return parsed.searchParams.get("v");
      }
      if (parsed.hostname.includes("youtu.be")) {
        return parsed.pathname.slice(1);
      }
      return null;
    } catch {
      return null;
    }
  };

  const handleSearch = async (searchValue?: string) => {
    const name = searchValue || movieName;

    if (!name.trim()) {
      setError("Please enter a movie name");
      return;
    }

    setLoading(true);
    setError("");
    setMovie(null);
    setTrailerId(null);

    try {
      let movieData: Movie | null = null;

      const exactRes = await fetch(
        `https://www.omdbapi.com/?t=${encodeURIComponent(name)}&apikey=${API_KEY}`,
      );
      const exactData = await exactRes.json();

      if (exactData.Response === "True") {
        movieData = exactData;
      } else {
        const searchRes = await fetch(
          `https://www.omdbapi.com/?s=${encodeURIComponent(name)}&apikey=${API_KEY}`,
        );
        const searchData = await searchRes.json();

        if (searchData.Response === "True") {
          const firstMovie = searchData.Search[0];
          const detailRes = await fetch(
            `https://www.omdbapi.com/?i=${firstMovie.imdbID}&apikey=${API_KEY}`,
          );
          movieData = await detailRes.json();
        }
      }

      if (!movieData) {
        setError("Movie not found");
        return;
      }

      setMovie(movieData);

      const attempts = [
        movieData.Title,
        `${movieData.Title} ${movieData.Year}`,
        `${movieData.Title} movie trailer`,
      ];

      let trailerUrl: string | null = null;

      for (let attempt of attempts) {
        try {
          const url = await movieTrailer(attempt);
          if (url) {
            trailerUrl = url;
            break;
          }
        } catch {}
      }

      if (!trailerUrl) {
        setError("Trailer not found");
        return;
      }

      const videoId = getYouTubeId(trailerUrl);

      if (videoId) {
        setTrailerId(videoId);
      } else {
        setError("Invalid trailer URL");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="container">
        <h1>🎬 Movie Trailer App</h1>

        <div className="search-box">
          <input
            type="text"
            placeholder="Search for a movie..."
            value={movieName}
            onChange={(e) => setMovieName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSearch();
            }}
          />
          <button onClick={() => handleSearch()}>Search</button>
        </div>

        {loading && <p>Loading...</p>}
        {error && <p className="error">{error}</p>}

        {movie && (
          <div className="movie-card">
            <img
              src={
                movie.Poster !== "N/A"
                  ? movie.Poster
                  : "https://via.placeholder.com/300x450"
              }
              alt={movie.Title}
            />
            <div className="movie-info">
              <h2>
                {movie.Title} ({movie.Year})
              </h2>
              <p>
                <strong>📅 Released:</strong> {movie.Released}
              </p>
              <p>
                <strong>⭐ IMDb Rating:</strong> {movie.imdbRating}
              </p>
              <p>{movie.Plot}</p>

              {trailerId && (
                <div className="trailer">
                  <h3>🎥 Trailer</h3>
                  <iframe
                    width="800"
                    height="450"
                    src={`https://www.youtube.com/embed/${trailerId}`}
                    title="YouTube trailer"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
