import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function App() {
  const [movieName, setMovieName] = useState("");
  const navigate = useNavigate();

  const handleSubmit = () => {
    if (movieName.trim()) {
      navigate(`/search?query=${encodeURIComponent(movieName)}`);
    }
  };

  return (
    <div className="container">
      <h1>🎬 Movie Trailer App</h1>
      <div className="search-box">
        <input
          type="text"
          placeholder="Search for a movie..."
          value={movieName}
          onChange={(e) => setMovieName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSubmit();
          }}
        />
        <button onClick={handleSubmit}>Search</button>
      </div>
    </div>
  );
}
