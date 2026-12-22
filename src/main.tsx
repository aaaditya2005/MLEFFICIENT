import React from "react";
import ReactDOM from "react-dom/client";
import HomePage from "./HomePage";
import AdminPanel from "./AdminPanel";
import { playPreloader } from "./preloader";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    {window.location.pathname === "/admin" || window.location.hash === "#/admin"
      ? <AdminPanel />
      : <HomePage />}
  </React.StrictMode>,
);

playPreloader();
