import React from "react";
import ReactDOM from "react-dom/client";
import HomePage from "./HomePage";
import AdminPanel from "./AdminPanel";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {window.location.pathname === "/admin" || window.location.hash === "#/admin"
      ? <AdminPanel />
      : <HomePage />}
  </React.StrictMode>,
);

window.addEventListener("load", () => {
  window.setTimeout(() => {
    window.addEventListener("load", () => {
  window.setTimeout(() => {
    document.getElementById("app-loader")?.classList.add("loaded");
  }, 700);
});

window.setTimeout(() => {
  document.getElementById("app-loader")?.classList.add("loaded");
}, 2400);
  }, 700);
});

window.setTimeout(() => {
  window.addEventListener("load", () => {
  window.setTimeout(() => {
    document.getElementById("app-loader")?.classList.add("loaded");
  }, 700);
});

window.setTimeout(() => {
  document.getElementById("app-loader")?.classList.add("loaded");
}, 2400);
}, 2400);
