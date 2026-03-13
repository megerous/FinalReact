import { useState } from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

export default function Register() {
  const { t } = useTranslation();
  const navigate = useNavigate(); // добавлено

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleRegister() {
    try {
      await axios.post("https://warrior.ge/api/register", {
        name,
        email,
        password,
      });
      setMessage(t("registrationSuccess"));

      // через 1.5 секунды перенаправляем на Login
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      setMessage(t("registrationFailed"));
      console.log(error.response?.data || error.message);
    }
  }
  return (
    <div className="container">
      <div className="register-card">
        <h2 className="title">{t("register")}</h2>

        <input
          className="input"
          type="text"
          placeholder={t("name")}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          className="input"
          type="email"
          placeholder={t("email")}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          className="input"
          type="password"
          placeholder={t("password")}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button className="button" onClick={handleRegister}>
          {t("signUp")}
        </button>

        {message && <p className="message">{message}</p>}
      </div>
    </div>
  );
}
