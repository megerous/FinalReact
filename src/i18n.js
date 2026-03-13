import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import en from "./locales/en.json";
import ka from "./locales/ka.json";

// Берём язык из localStorage или ставим по умолчанию "ka"
const savedLanguage = localStorage.getItem("lang") || "ka";

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: en },
    ka: { translation: ka },
  },
  lng: savedLanguage, // язык по умолчанию
  fallbackLng: "ka", // если перевод не найден, тоже грузинский
  interpolation: {
    escapeValue: false,
  },
});

export default i18n;
