import { StrictMode } from "react"
import { createRoot, hydrateRoot } from "react-dom/client"
import App from "./App"
import { resolvePage } from "./pages"
import "./app.css"

const root = document.getElementById("root")!
const page = resolvePage(window.location.pathname)
const content = <StrictMode><App path={page.path} /></StrictMode>

if (root.hasChildNodes()) {
  hydrateRoot(root, content)
} else {
  document.title = page.title
  document.querySelector('meta[name="description"]')?.setAttribute("content", page.description)
  createRoot(root).render(content)
}
