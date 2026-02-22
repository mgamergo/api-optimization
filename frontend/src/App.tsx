import "./App.css";
import { Routes, Route, Navigate, NavLink, Outlet } from "react-router-dom";
import V1Page from "./pages/V1Page";

function Layout() {
  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">API Optimization Lab</h1>
        <p className="app__subtitle">
          Compare different data-fetching strategies against a 10k and 1 mil-row tables
        </p>
        <nav className="app__nav">
          <NavLink to="/v1" className={({ isActive }) => `app__nav-link${isActive ? " app__nav-link--active" : ""}`}>
            V1 — Prisma
          </NavLink>
          <NavLink to="/v2" className={({ isActive }) => `app__nav-link${isActive ? " app__nav-link--active" : ""}`}>
            V2 — Redis & More
          </NavLink>
        </nav>
      </header>

      <main className="app__main">
        <Outlet />
      </main>

      <footer className="app__footer">
        <p>
          Add new endpoints in{" "}
          <code>src/data/apiRoutes.ts</code> · Add stress tests in{" "}
          <code>src/data/stressTests.ts</code>
        </p>
      </footer>
    </div>
  );
}

function V2Placeholder() {
  return (
    <section className="app__section">
      <h2 className="app__section-title">Coming Soon</h2>
      <p style={{ color: "var(--text-muted)" }}>
        Redis caching, query optimization, and more will live here.
      </p>
    </section>
  );
}

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/v1" element={<V1Page />} />
        <Route path="/v2" element={<V2Placeholder />} />
        <Route path="*" element={<Navigate to="/v1" replace />} />
      </Route>
    </Routes>
  );
}

export default App;
