import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "@mantine/core/styles.css";
import "@mantine/dates/styles.css";
import "@mantine/notifications/styles.css";
import "@mantine/spotlight/styles.css";

import "./styles/reset.css";
import "./styles/global.css";

import App from "./app/App.jsx";
import { reloadOnPreloadError } from "./app/utils/preloadError";

reloadOnPreloadError();

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
