import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useTranslation } from "react-i18next";

export default function AddMovies() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [year, setYear] = useState("");
  const [genre, setGenre] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      const timer = setTimeout(() => {
        navigate("/login");
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [token, navigate]);

  if (!token) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px" }}>
        <p>{t("noAuthorized")}</p>
        <p>{t("Redirecting to login ...")}</p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();

    // is empty
    if (!title.trim() || !description.trim() || !year || !genre.trim()) {
      alert(t("fillFields"));
      return;
    }
    //  year
    const numericYear = Number(year);
    const currentYear = new Date().getFullYear();
    if (
      !Number.isInteger(numericYear) ||
      numericYear < 1888 ||
      numericYear > currentYear + 1
    ) {
      alert(t("invalidYear"));
      return;
    }

    if (!window.confirm(t("productAdd"))) return;

    try {
      setLoading(true);

      await axios.post(
        "https://warrior.ge/api/movies",
        {
          title,
          description,
          year: year ? Number(year) : null,
          genre,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      navigate("/");
    } catch (err) {
      console.error(err.response?.data || err.message);
      alert(t("Error adding movie"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="addmovie-card">
        <h2 className="title">{t("productAdd")}</h2>

        <form onSubmit={handleSubmit} className="addmovie-form">
          <input
            type="text"
            placeholder={t("name")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="add-input"
          />

          <textarea
            placeholder={t("description")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="add-textarea"
          />

          <input
            type="number"
            placeholder={t("year")}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="add-input"
          />

          <input
            type="text"
            placeholder={t("genre")}
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            className="add-input"
          />

          <button className="addmovie-btn" disabled={loading}>
            {loading ? t("Loading") : t("Add")}
          </button>
        </form>
      </div>
    </div>
  );
}
