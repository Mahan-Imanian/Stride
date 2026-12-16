import React from "react";
import ReactDOM from "react-dom/client";
import "./fonts.css";
import "./index.css";
import { parseHash } from "./lib/router";
import App, { ErrorBoundary } from "./ui/App";

const root = document.getElementById("root")!;
const app = (
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>
);

// The web build ships the home page as HTML. Other routes start from an empty root.
if (root.firstChild && parseHash(window.location.hash).name === "explore") {
  ReactDOM.hydrateRoot(root, app);
} else {
  root.replaceChildren();
  ReactDOM.createRoot(root).render(app);
}
delete document.documentElement.dataset.booting;
