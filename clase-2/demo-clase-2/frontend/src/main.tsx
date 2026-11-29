import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.tsx";
import "./styles/index.css";

const raiz = document.getElementById("root");
if (!raiz) throw new Error('Falta el elemento <div id="root"> en index.html');

createRoot(raiz).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
