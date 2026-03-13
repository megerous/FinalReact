import { useState, useEffect } from "react";
import axios from "axios";
import { fetchFavorites } from "../api/fetchFavorites";

export function useFavorites(token, alertEnabled = false) {
  const [favorites, setFavorites] = useState([]);
  const [loadingFavs, setLoadingFavs] = useState([]); // double click

  //  loadFavorites
  const loadFavorites = async () => {
    try {
      const data = await fetchFavorites();

      const favArray = data.map((f) => ({
        movieId: f.movie_id,
        favoriteId: f.id,
      }));
      setFavorites(favArray);
    } catch (err) {
      setFavorites([]);
      console.error(err);
    }
  };

  // addToFavorites
  const addToFavorites = async (movieId, e) => {
    e?.stopPropagation();
    if (!token || favorites.some((f) => f.movieId === movieId)) return;

    // block doubleclick
    if (loadingFavs.includes(movieId)) return;
    setLoadingFavs((prev) => [...prev, movieId]);

    try {
      const res = await axios.post(
        "https://warrior.ge/api/favorites",
        { movie_id: movieId },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const favoriteId = res.data.id;

      // add to array
      setFavorites((prev) => [...prev, { movieId, favoriteId }]);
    } catch (err) {
      console.error(err.response?.data || err.message);
      if (alertEnabled) alert("Adding Error");
    } finally {
      setLoadingFavs((prev) => prev.filter((id) => id !== movieId));
    }
  };

  // removeFromFavorites
  const removeFromFavorites = async (favoriteId, e) => {
    e?.stopPropagation();
    if (!token || !favoriteId) return;

    const movie = favorites.find((f) => f.favoriteId === favoriteId);
    if (!movie) return;
    const movieId = movie.movieId;

    if (loadingFavs.includes(movieId)) return;
    setLoadingFavs((prev) => [...prev, movieId]);

    const prevFavorites = [...favorites];

    // optimistic remove UI
    setFavorites((prev) => prev.filter((fav) => fav.favoriteId !== favoriteId));

    try {
      await axios.delete(`https://warrior.ge/api/favorites/${favoriteId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch (err) {
      // rollback
      console.error(err.response?.data || err.message);
      setFavorites(prevFavorites);
      if (alertEnabled) alert("Ошибка при удалении из фаворитов");
    } finally {
      setLoadingFavs((prev) => prev.filter((id) => id !== movieId));
    }
  };

  // isFavorited
  const isFavorited = (movieId) => favorites.some((f) => f.movieId === movieId);

  useEffect(() => {
    if (token) loadFavorites();
  }, [token]);

  return {
    favorites,
    loadingFavs,
    loadFavorites,
    addToFavorites,
    removeFromFavorites,
    isFavorited,
  };
}
