import "./App.css";
import { apiRoutes } from "./data/apiRoutes";
import { stressTests } from "./data/stressTests";
import ApiCard from "./components/ApiCard";
import StressTestCard from "./components/StressTestCard";

function App() {
  // Group routes by tag (ungrouped routes go under "Other")
  const grouped = apiRoutes.reduce<Record<string, typeof apiRoutes>>(
    (acc, route) => {
      const tag = route.tag ?? "Other";
      (acc[tag] ??= []).push(route);
      return acc;
    },
    {}
  );

  // Group stress tests by tag
  const stressGrouped = stressTests.reduce<Record<string, typeof stressTests>>(
    (acc, test) => {
      const tag = test.tag ?? "Other";
      (acc[tag] ??= []).push(test);
      return acc;
    },
    {}
  );

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">API Optimization Lab</h1>
        <p className="app__subtitle">
          Compare different data-fetching strategies against a 1 000 000-row table
        </p>
      </header>

      <main className="app__main">
        {/* ── API Routes ── */}
        {Object.entries(grouped).map(([tag, routes]) => (
          <section key={tag} className="app__section">
            <h2 className="app__section-title">{tag}</h2>
            <div className="app__grid">
              {routes.map((route, idx) => (
                <ApiCard key={`${route.route}-${idx}`} route={route} />
              ))}
            </div>
          </section>
        ))}

        {/* ── Stress Tests ── */}
        {Object.keys(stressGrouped).length > 0 && (
          <>
            <div className="app__divider">
              <span className="app__divider-text">Stress Tests</span>
            </div>
            {Object.entries(stressGrouped).map(([tag, tests]) => (
              <section key={`stress-${tag}`} className="app__section">
                <h2 className="app__section-title">⚡ {tag} — Stress Test</h2>
                <div className="app__grid">
                  {tests.map((test, idx) => (
                    <StressTestCard
                      key={`${test.target_path}-${idx}`}
                      test={test}
                    />
                  ))}
                </div>
              </section>
            ))}
          </>
        )}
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

export default App;
