
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

console.log("Mounting React App...");
const rootElement = document.getElementById("root");

if (!rootElement) {
  console.error("Failed to find the root element");
} else {
  const root = createRoot(rootElement);
  root.render(<App />);
  console.log("React App mounted successfully");
}
  