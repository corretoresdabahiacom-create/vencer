import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { readAll, writeAll } from "./api/client.js";
import { removeDemo } from "./api/removeDemo.js";

const clean = removeDemo(readAll());
if (clean) writeAll(clean);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// Registra o service worker (PWA: instalar no Android/iOS e abrir mais
// rápido). Falha silenciosamente em navegadores/contextos sem suporte.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
