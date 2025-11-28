import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import App from "./App";

console.log("main.tsx loaded");

const container = document.getElementById("root");

console.log("Container element:", container);

const root = createRoot(container!);

console.log("Creating root and rendering App");

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
