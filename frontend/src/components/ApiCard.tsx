import { useState } from "react";
import type { ApiRoute } from "../data/apiRoutes";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

interface ApiResponse {
  [key: string]: unknown;
  durationMs?: number;
  count?: number;
  error?: string;
}

const METHOD_COLORS: Record<string, string> = {
  GET: "#10b981",
  POST: "#3b82f6",
  PUT: "#f59e0b",
  PATCH: "#8b5cf6",
  DELETE: "#ef4444",
};

function buildUrl(route: ApiRoute): string {
  let path = route.route;

  // Replace path params
  if (route.path_params) {
    for (const p of route.path_params) {
      path = path.replace(`:${p.key}`, encodeURIComponent(p.value));
    }
  }

  // Append query params
  if (route.query_params && route.query_params.length > 0) {
    const qs = route.query_params
      .map((q) => `${encodeURIComponent(q.key)}=${encodeURIComponent(q.value)}`)
      .join("&");
    path += `?${qs}`;
  }

  return `${BASE_URL}${path}`;
}

export default function ApiCard({ route }: { route: ApiRoute }) {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [networkMs, setNetworkMs] = useState<number | null>(null);

  const url = buildUrl(route);

  async function callApi() {
    setLoading(true);
    setResponse(null);
    setError(null);
    setNetworkMs(null);

    const networkStart = performance.now();

    try {
      const res = await fetch(url, { method: route.method });
      const networkEnd = performance.now();
      setNetworkMs(Math.round((networkEnd - networkStart) * 100) / 100);

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? `HTTP ${res.status}`);
      }

      const data: ApiResponse = await res.json();
      setResponse(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }

  const methodColor = METHOD_COLORS[route.method] ?? "#6b7280";

  return (
    <div className="api-card">
      <div className="api-card__header">
        <div className="api-card__title-row">
          <span
            className="api-card__method"
            style={{ backgroundColor: methodColor }}
          >
            {route.method}
          </span>
          <h3 className="api-card__name">{route.api_name}</h3>
          {route.tag && <span className="api-card__tag">{route.tag}</span>}
        </div>
        <p className="api-card__desc">{route.description}</p>
        <code className="api-card__url">{url}</code>
      </div>

      {/* Params preview */}
      {(route.path_params || route.query_params) && (
        <div className="api-card__params">
          {route.path_params && route.path_params.length > 0 && (
            <div className="api-card__param-group">
              <span className="api-card__param-label">Path</span>
              {route.path_params.map((p) => (
                <span key={p.key} className="api-card__param-chip">
                  {p.key}=<strong>{p.value}</strong>
                </span>
              ))}
            </div>
          )}
          {route.query_params && route.query_params.length > 0 && (
            <div className="api-card__param-group">
              <span className="api-card__param-label">Query</span>
              {route.query_params.map((p) => (
                <span key={p.key} className="api-card__param-chip">
                  {p.key}=<strong>{p.value}</strong>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="api-card__actions">
        <button
          className="api-card__btn"
          onClick={callApi}
          disabled={loading}
          style={{ borderColor: methodColor }}
        >
          {loading ? (
            <span className="api-card__spinner" />
          ) : (
            "Send Request"
          )}
        </button>
      </div>

      {/* Response / Error */}
      {(response || error) && (
        <div className={`api-card__result ${error ? "api-card__result--error" : ""}`}>
          {error ? (
            <p className="api-card__error">{error}</p>
          ) : (
            <>
              <div className="api-card__metrics">
                {response?.durationMs != null && (
                  <div className="api-card__metric">
                    <span className="api-card__metric-label">DB Query</span>
                    <span className="api-card__metric-value">
                      {Number(response.durationMs).toFixed(2)} ms
                    </span>
                  </div>
                )}
                {networkMs != null && (
                  <div className="api-card__metric">
                    <span className="api-card__metric-label">Network (round-trip)</span>
                    <span className="api-card__metric-value">
                      {networkMs.toFixed(2)} ms
                    </span>
                  </div>
                )}
                {response?.count != null && (
                  <div className="api-card__metric">
                    <span className="api-card__metric-label">Records</span>
                    <span className="api-card__metric-value">
                      {String(response.count)}
                    </span>
                  </div>
                )}
              </div>
              <details className="api-card__raw">
                <summary>Raw JSON</summary>
                <pre>{JSON.stringify(response, null, 2)}</pre>
              </details>
            </>
          )}
        </div>
      )}
    </div>
  );
}
