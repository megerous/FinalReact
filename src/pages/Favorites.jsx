import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { fetchFavorites } from "../api/fetchFavorites";
import { useFavorites } from "../hooks/useFavorites";
import axios from "axios";
import { FaTrash } from "react-icons/fa";

export default function Favorites() {
  const [favoritesData, setFavoritesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [removingIds, setRemovingIds] = useState([]); // защита от двойного клика + оптимистичное удаление

  const token = localStorage.getItem("token");

  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const { favorites, removeFromFavorites, isFavorited } = useFavorites(token);

  // loadFavorites
  const loadFavorites = async () => {
    try {
      setLoading(true);
      setMessage("");

      const data = await fetchFavorites();
      setFavoritesData(data);

      if (data.length === 0) {
        setMessage(t("noFavorites"));
      }
    } catch (err) {
      console.error(err);

      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        navigate("/login");
        return;
      }

      setMessage(t("Error loading favorites"));
    } finally {
      setLoading(false);
    }
  };

  // deleteAllFavorites
  const deleteAllFavorites = async () => {
    if (!token) return;

    if (!window.confirm(t("deleteAllFav"))) return;

    try {
      await axios.delete("https://warrior.ge/api/favorites", {
        headers: { Authorization: `Bearer ${token}` },
      });

      setFavoritesData([]);
      setMessage(t("noFavorites"));
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(t("Error removing favorites"));
    }
  };

  useEffect(() => {
    if (!token) {
      setLoading(false);
      const timer = setTimeout(() => navigate("/login"), 3000);
      return () => clearTimeout(timer);
    }

    loadFavorites();
  }, [i18n.language, token]);

  if (loading) return <p>{t("Loading")}...</p>;

  if (!token) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <p>{t("noAuthorized")}</p>
        <p>{t("Redirecting to login ...")}</p>
      </div>
    );
  }

  return (
    <div className="container">
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
        {t("favorites")}
      </h2>

      {/* delete all */}
      {favoritesData.length > 0 && (
        <div style={{ textAlign: "center", marginBottom: "20px" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              marginBottom: "20px",
            }}
          >
            <div className="delete-all-container">
              <button className="delete-all-btn" onClick={deleteAllFavorites}>
                <FaTrash />
              </button>
            </div>
          </div>
        </div>
      )}

      {message && (
        <p style={{ textAlign: "center", fontStyle: "italic" }}>{message}</p>
      )}

      {favoritesData.length > 0 && (
        <div className="movie-list">
          {favoritesData.map((fav) => {
            const removing = removingIds.includes(fav.movie_id);

            // don't show removing card
            if (removing) return null;

            return (
              <div
                key={fav.id}
                className="movie-card"
                onClick={() =>
                  fav.movie?.id && navigate(`/movie/${fav.movie.id}`)
                }
              >
                <h3>{fav.movie?.title || "Unknown"}</h3>

                <p>
                  <strong>{t("genre")}:</strong> {fav.movie?.genre || "-"}
                </p>

                <p>
                  <strong>{t("year")}:</strong> {fav.movie?.year || "-"}
                </p>

                {isFavorited(fav.movie_id) && (
                  <button
                    className="add-btn remove-btn"
                    onClick={async (e) => {
                      e.stopPropagation();

                      setRemovingIds((prev) => [...prev, fav.movie_id]);

                      const favId = favorites.find(
                        (f) => f.movieId === fav.movie_id,
                      )?.favoriteId;

                      try {
                        if (favId) await removeFromFavorites(favId, e);

                        setFavoritesData((prev) =>
                          prev.filter((f) => f.movie_id !== fav.movie_id),
                        );

                        if (favoritesData.length === 1) {
                          setMessage(t("noFavorites"));
                        }
                      } catch (err) {
                        // rollback removed card
                        console.error(err);
                        setRemovingIds((prev) =>
                          prev.filter((id) => id !== fav.movie_id),
                        );
                        alert(t("Delete Error"));
                      }
                    }}
                  >
                    {t("remove_favorites")}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
