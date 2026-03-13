import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Login() {
  const { t } = useTranslation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleLogin(e) {
    e.preventDefault();

    if (!email || !password) {
      alert(t("fillFields") || "Please fill all fields");
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      const response = await axios.post("https://warrior.ge/api/login", {
        email,
        password,
      });

      localStorage.setItem("token", response.data.token);
      navigate("/");
    } catch (error) {
      const serverMessage =
        error.response?.data?.error || error.response?.data?.message;

      alert(serverMessage || t("loginFailed") || "Login failed");

      console.error("Login error:", error.response?.data || error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <form className="register-card" onSubmit={handleLogin} noValidate>
        <h2 className="title">{t("login")}</h2>

        <input
          className="input"
          type="email"
          required
          placeholder={t("email") || "Email"}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="input"
          type="password"
          required
          placeholder={t("password") || "Password"}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="button" type="submit" disabled={loading}>
          {loading ? t("Loading") || "Loading..." : t("logIn") || "Log In"}
        </button>

        <p style={{ textAlign: "center", marginTop: "10px" }}>
          {t("noAccount")}{" "}
          <Link
            to="/register"
            style={{
              color: "#646cff",
              textDecoration: "none",
              fontWeight: "500",
            }}
          >
            {t("register")}
          </Link>
        </p>
      </form>
    </div>
  );
}
