import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";

export default function Detail() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [imdb, setImdb] = useState(null);

  const token = localStorage.getItem("token");
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const page = Number(searchParams.get("page")) || 1;

  // fetch IMDb
  const fetchImdb = async (title) => {
    try {
      const res = await axios.get(
        `https://www.omdbapi.com/?s=${title}&apikey=318c081`,
      );

      if (res.data?.Search) {
        const exactMatch = res.data.Search.find(
          (item) => item.Title.toLowerCase() === title.toLowerCase(),
        );

        if (exactMatch) {
          const details = await axios.get(
            `https://www.omdbapi.com/?i=${exactMatch.imdbID}&apikey=318c081`,
          );
          setImdb(details.data);
        } else {
          setImdb(null);
        }
      } else {
        setImdb(null);
      }
    } catch (err) {
      console.error("OMDB error:", err);
      setImdb(null);
    }
  };

  // fetch Movie
  const fetchMovie = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`https://warrior.ge/api/movies/${id}`);
      setMovie(res.data.data);
      fetchImdb(res.data.data.title);
    } catch (err) {
      console.error(err.response?.data || err.message);
      setMessage(t("Error loading movie"));
    } finally {
      setLoading(false);
    }
  };

  // fetch Comments
  const fetchComments = async () => {
    try {
      const res = await axios.get(
        `https://warrior.ge/api/movies/${id}/comments`,
      );
      setComments(res.data || []);
    } catch (err) {
      console.error(err.response?.data || err.message);
      setComments([]);
    }
  };

  // Add comment
  const handleAddComment = async () => {
    if (!token) {
      alert(t("onlyAuth"));
      return;
    }
    if (!newComment.trim()) return;

    try {
      await axios.post(
        `https://warrior.ge/api/movies/${id}/comments`,
        { content: newComment },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setNewComment("");
      fetchComments();
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(t("Error adding comment"));
    }
  };

  useEffect(() => {
    fetchMovie();
    fetchComments();
  }, [id, i18n.language]);

  if (loading) return <p>{t("Loading")}...</p>;
  if (message) return <p>{message}</p>;
  if (!movie) return <p>{t("Movie not found")}</p>;

  return (
    <div className="container">
      <div className="detail-card">
        <h2>{movie.title}</h2>
        <p>
          <strong>{t("genre")}:</strong> {movie.genre}
        </p>
        <p>
          <strong>{t("year")}:</strong> {movie.year}
        </p>
        <p>
          <strong>{t("description")}:</strong> {movie.description || "-"}
        </p>
        <hr />

        {imdb && (
          <>
            <p>
              <strong>{t("IMDb Rating")}:</strong> ⭐ {imdb.imdbRating || "-"}
            </p>
            <p>
              <strong>{t("Votes")}:</strong> {imdb.imdbVotes || "-"}
            </p>
            <p>
              <strong>{t("director")}:</strong> {imdb.Director || "-"}
            </p>
            <p>
              <strong>{t("duration")}:</strong> {imdb.Runtime || "-"}
            </p>
            {imdb.Poster && imdb.Poster !== "N/A" && (
              <img
                src={imdb.Poster}
                alt={movie.title}
                style={{
                  width: "200px",
                  borderRadius: "8px",
                  marginBottom: "15px",
                }}
              />
            )}
          </>
        )}

        <button
          className="back-btn"
          onClick={() => navigate(`/movies?page=${page}`)}
        >
          {t("Back")}
        </button>

        {/* Comments */}
        <div style={{ marginTop: "20px" }}>
          <h3>{t("Comments")}</h3>

          {token ? (
            <div style={{ marginBottom: "15px" }}>
              <input
                type="text"
                placeholder={t("Add a comment...")}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                style={{
                  width: "80%",
                  padding: "6px",
                  borderRadius: "4px",
                  border: "1px solid #ccc",
                }}
              />
              <button
                onClick={handleAddComment}
                style={{
                  padding: "6px 12px",
                  marginLeft: "6px",
                  borderRadius: "4px",
                  backgroundColor: "#646cff",
                  color: "white",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                {t("Add")}
              </button>
            </div>
          ) : (
            <p style={{ fontStyle: "italic", color: "#a80e0e" }}>
              {t("To add a comment, please log in")}
            </p>
          )}

          {comments.length === 0 ? (
            <p>{t("No comments yet")}</p>
          ) : (
            <ul>
              {comments.map((c) => (
                <li
                  key={c.id}
                  style={{
                    borderBottom: "1px solid #eee",
                    padding: "8px 0",
                    display: "flex",
                    gap: "10px",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <strong>{c.user?.name || t("User")}:</strong> {c.content}
                    <br />
                    <small style={{ color: "#888" }}>
                      {new Date(c.created_at).toLocaleString()}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
