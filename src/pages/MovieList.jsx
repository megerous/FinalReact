import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaSearch,
  FaChevronLeft,
  FaChevronRight,
  FaAngleDoubleLeft,
  FaAngleDoubleRight,
} from "react-icons/fa";
import { useFavorites } from "../hooks/useFavorites";
import axios from "axios";

export default function MovieList() {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [lastPage, setLastPage] = useState(1);
  const [loadingFavs, setLoadingFavs] = useState([]);

  const token = localStorage.getItem("token");
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentPage = Number(searchParams.get("page")) || 1;

  const { favorites, addToFavorites, removeFromFavorites, isFavorited } =
    useFavorites(token);

  // Fetch movies
  const fetchMovies = async (page = 1) => {
    try {
      setLoading(true);
      setMessage("");
      const res = await axios.get(`https://warrior.ge/api/movies?page=${page}`);
      setMovies(res.data.data);
      setLastPage(res.data.last_page);
      // current page for URL
      setSearchParams({ page });
    } catch (err) {
      console.error(err.response?.data || err.message);
      setMessage(t("Error loading movies"));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies(currentPage);
  }, []);

  const filteredMovies = movies.filter((movie) =>
    movie.title.toLowerCase().includes(search.toLowerCase()),
  );

  if (loading) return <p>{t("Loading")}...</p>;

  return (
    <div className="container">
      <h2 className="page-title">{t("movies")}</h2>

      {/* Search */}
      <div className="search-box">
        <FaSearch className="search-icon" />
        <input
          type="text"
          placeholder={t("search") || "Search movie..."}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        {search && (
          <button className="clear-btn" onClick={() => setSearch("")}>
            ✕
          </button>
        )}
      </div>

      {/* Error */}
      {message && <h3>{message}</h3>}

      {/* Movie List */}
      <div className="movie-list">
        {filteredMovies.map((movie) => {
          const favorited = isFavorited(movie.id);
          const isLoading = loadingFavs.includes(movie.id);

          return (
            <div
              key={movie.id}
              className="movie-card"
              onClick={() => navigate(`/movie/${movie.id}?page=${currentPage}`)}
            >
              <h3>{movie.title}</h3>
              <p>
                <strong>{t("genre")}:</strong> {movie.genre}
              </p>
              <p>
                <strong>{t("year")}:</strong> {movie.year}
              </p>

              {favorited ? (
                <button
                  className="add-btn remove-btn"
                  disabled={isLoading}
                  onClick={async (e) => {
                    e.stopPropagation();
                    const favId = favorites.find(
                      (f) => f.movieId === movie.id,
                    )?.favoriteId;
                    if (!favId) return;

                    setLoadingFavs((prev) => [...prev, movie.id]);
                    await removeFromFavorites(favId, e);
                    setLoadingFavs((prev) =>
                      prev.filter((id) => id !== movie.id),
                    );
                  }}
                >
                  {t("remove_favorites")}
                </button>
              ) : (
                <button
                  className="add-btn"
                  disabled={isLoading}
                  onClick={async (e) => {
                    e.stopPropagation();
                    if (!token) {
                      alert(t("Error adding comment"));
                      return;
                    }

                    setLoadingFavs((prev) => [...prev, movie.id]);
                    await addToFavorites(movie.id, e);
                    setLoadingFavs((prev) =>
                      prev.filter((id) => id !== movie.id),
                    );
                  }}
                >
                  {t("add_favorites")}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {!search && (
        <div className="pagination">
          <button disabled={currentPage === 1} onClick={() => fetchMovies(1)}>
            <FaAngleDoubleLeft />
          </button>

          <button
            disabled={currentPage === 1}
            onClick={() => fetchMovies(currentPage - 1)}
          >
            <FaChevronLeft />
          </button>

          <span>
            {currentPage} / {lastPage}
          </span>

          <button
            disabled={currentPage === lastPage}
            onClick={() => fetchMovies(currentPage + 1)}
          >
            <FaChevronRight />
          </button>

          <button
            disabled={currentPage === lastPage}
            onClick={() => fetchMovies(lastPage)}
          >
            <FaAngleDoubleRight />
          </button>
        </div>
      )}
    </div>
  );
}
