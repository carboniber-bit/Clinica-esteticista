import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/bodoni-moda";
import "@fontsource-variable/jost";
import "./index.css";
import Clinica from "./Clinica";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Clinica />
  </StrictMode>,
);
