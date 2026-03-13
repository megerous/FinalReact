import React, { Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./i18n";
import "./reset.css";
import "./index.css";
createRoot(document.getElementById("root")).render(<App />);
