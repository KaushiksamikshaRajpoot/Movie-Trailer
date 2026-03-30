
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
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

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const movieName = searchParams.get("query") || "";

  const handleSearch = async () => {
    if (!movieName.trim()) {
      setError("Please enter a movie name");
      return;
    }

    setLoading(true);
    setError("");
    setMovie(null);

    try {
      let movieData: Movie | null = null;

      const exactRes = await fetch(
        `https://www.omdbapi.com/?t=${encodeURIComponent(movieName)}&apikey=${API_KEY}`
      );
      const exactData = await exactRes.json();

      if (exactData.Response === "True") {
        movieData = exactData;
      } else {
        const searchRes = await fetch(
          `https://www.omdbapi.com/?s=${encodeURIComponent(movieName)}&apikey=${API_KEY}`
        );
        const searchData = await searchRes.json();
        if (searchData.Response === "True") {
          const firstMovie = searchData.Search[0];
          const detailRes = await fetch(
            `https://www.omdbapi.com/?i=${firstMovie.imdbID}&apikey=${API_KEY}`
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

      const videoId = new URL(trailerUrl).searchParams.get("v");
      if (!videoId) {
        setError("Invalid trailer URL");
        return;
      }

    
      navigate(`/player?v=${videoId}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (movieName) handleSearch();
  }, [movieName]);

  return (
    <div className="container">
      <h1>🎬 Search Results for "{movieName}"</h1>
      {loading && <p>Loading...</p>}
      {error && <p className="error">{error}</p>}
    </div>
  );
}