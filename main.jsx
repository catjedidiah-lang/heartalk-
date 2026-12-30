import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import Heartalk from "./App";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Heartalk />
  </StrictMode>
);
