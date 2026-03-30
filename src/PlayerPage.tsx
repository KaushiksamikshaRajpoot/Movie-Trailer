import { useSearchParams, useNavigate } from "react-router-dom";
import "./MovieTrailer.css";

export default function PlayerPage() {
  const [searchParams] = useSearchParams();
  const videoId = searchParams.get("v");
  const navigate = useNavigate();

  if (!videoId) return <p>No trailer to play</p>;

  return (
    <div className="container">
      <h1>🎥 Movie Trailer</h1>
      <div
        className="back-button"
        onClick={() => navigate(-1, { state: { fromPlayer: true } })}
      >
        ← Back
      </div>

      <iframe
        width="800"
        height="450"
        src={`https://www.youtube.com/embed/${videoId}`}
        title="YouTube trailer"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      ></iframe>
    </div>
  );
}
