import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import "./Navbar.css";
import { useTranslation } from "react-i18next";

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const currentLang = i18n.language;

  const token = localStorage.getItem("token");

  const changeLanguage = (lng) => {
    i18n.changeLanguage(lng);
    localStorage.setItem("lang", lng);
  };

  const handleAuthButton = () => {
    if (token) {
      localStorage.removeItem("token");
      navigate("/login");
    } else {
      navigate("/login");
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="nav-menu">
          <NavLink
            to="/"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {t("MovieList")}
          </NavLink>
          <NavLink
            to="/moviesadd"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {t("productAdd")}
          </NavLink>
          <NavLink
            to="/favorites"
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {t("favorites")}
          </NavLink>
        </div>

        <div className="lang-login-container">
          <div className="lang-switch">
            <button
              onClick={() => changeLanguage("en")}
              className={
                currentLang === "en" ? "lang-btn active-lang" : "lang-btn"
              }
            >
              <img
                src="https://cdnjs.cloudflare.com/ajax/libs/flag-icon-css/6.6.6/flags/4x3/gb.svg"
                alt="English"
                width="24"
              />
            </button>

            <button
              onClick={() => changeLanguage("ka")}
              className={
                currentLang === "ka" ? "lang-btn active-lang" : "lang-btn"
              }
            >
              <img
                src="https://cdnjs.cloudflare.com/ajax/libs/flag-icon-css/6.6.6/flags/4x3/ge.svg"
                alt="Georgian"
                width="24"
              />
            </button>
          </div>

          <button
            className={`login-btn ${token ? "logged-in-btn" : ""}`}
            onClick={handleAuthButton}
          >
            {token ? t("logout") || "Logout" : t("login-register")}
          </button>
        </div>
      </div>
    </nav>
  );
}
