import { useState } from "react";
import type { StressTest } from "../data/stressTests";

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000";

interface StressResult {
  url: string;
  connections: number;
  duration: number;
  requests: {
    total: number;
    average: number;
    mean: number;
    stddev: number;
    min: number;
    max: number;
    p50: number;
    p90: number;
    p99: number;
    sent: number;
  };
  latency: {
    average: number;
    mean: number;
    stddev: number;
    min: number;
    max: number;
    p50: number;
    p90: number;
    p99: number;
  };
  throughput: {
    total: number;
    average: number;
    mean: number;
    min: number;
    max: number;
    p50: number;
    p90: number;
    p99: number;
  };
  errors: number;
  timeouts: number;
  non2xx: number;
  "2xx": number | null;
  "1xx": number | null;
  "3xx": number | null;
  "4xx": number | null;
  "5xx": number | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function StressTestCard({ test }: { test: StressTest }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<StressResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [elapsed, setElapsed] = useState(0);

  async function runTest() {
    setLoading(true);
    setResult(null);
    setError(null);
    setElapsed(0);

    // Countdown timer
    const startTime = Date.now();
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 500);

    try {
      const res = await fetch(`${BASE_URL}/stress-test/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          path: test.target_path,
          connections: test.connections,
          duration: test.duration,
          method: test.method ?? "GET",
        }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => null);
        throw new Error(body?.error ?? `HTTP ${res.status}`);
      }

      const data: StressResult = await res.json();
      setResult(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      clearInterval(timer);
      setLoading(false);
    }
  }

  return (
    <div className="stress-card">
      <div className="stress-card__header">
        <div className="stress-card__title-row">
          <span className="stress-card__icon">⚡</span>
          <h3 className="stress-card__name">{test.test_name}</h3>
          {test.tag && <span className="stress-card__tag">{test.tag}</span>}
        </div>
        <p className="stress-card__desc">{test.description}</p>

        <div className="stress-card__config">
          <span className="stress-card__config-chip">
            <strong>{test.connections}</strong> connections
          </span>
          <span className="stress-card__config-chip">
            <strong>{test.duration}s</strong> duration
          </span>
          <code className="stress-card__target">{test.target_path}</code>
        </div>
      </div>

      <div className="stress-card__actions">
        <button
          className="stress-card__btn"
          onClick={runTest}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="stress-card__spinner" />
              Running… {elapsed}s / {test.duration}s
            </>
          ) : (
            "Run Stress Test"
          )}
        </button>
      </div>

      {/* Progress bar while running */}
      {loading && (
        <div className="stress-card__progress">
          <div
            className="stress-card__progress-bar"
            style={{
              width: `${Math.min((elapsed / test.duration) * 100, 100)}%`,
            }}
          />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="stress-card__result stress-card__result--error">
          <p className="stress-card__error">{error}</p>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="stress-card__result">
          {/* Summary row */}
          <div className="stress-card__summary">
            <div className="stress-card__stat stress-card__stat--highlight">
              <span className="stress-card__stat-value">
                {result.requests.average.toFixed(0)}
              </span>
              <span className="stress-card__stat-label">req/sec (avg)</span>
            </div>
            <div className="stress-card__stat">
              <span className="stress-card__stat-value">
                {result.latency.average.toFixed(2)} ms
              </span>
              <span className="stress-card__stat-label">latency (avg)</span>
            </div>
            <div className="stress-card__stat">
              <span className="stress-card__stat-value">
                {result.requests.total.toLocaleString()}
              </span>
              <span className="stress-card__stat-label">total requests</span>
            </div>
            <div className="stress-card__stat">
              <span className="stress-card__stat-value">
                {formatBytes(result.throughput.average)}/s
              </span>
              <span className="stress-card__stat-label">throughput</span>
            </div>
          </div>

          {/* Latency table */}
          <div className="stress-card__table-wrap">
            <h4 className="stress-card__table-title">Latency (ms)</h4>
            <table className="stress-card__table">
              <thead>
                <tr>
                  <th>Avg</th>
                  <th>Min</th>
                  <th>Max</th>
                  <th>p50</th>
                  <th>p90</th>
                  <th>p99</th>
                  <th>Stddev</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{result.latency.average.toFixed(2)}</td>
                  <td>{result.latency.min}</td>
                  <td>{result.latency.max}</td>
                  <td>{result.latency.p50}</td>
                  <td>{result.latency.p90}</td>
                  <td>{result.latency.p99}</td>
                  <td>{result.latency.stddev.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Requests table */}
          <div className="stress-card__table-wrap">
            <h4 className="stress-card__table-title">Requests/sec</h4>
            <table className="stress-card__table">
              <thead>
                <tr>
                  <th>Avg</th>
                  <th>Min</th>
                  <th>Max</th>
                  <th>p50</th>
                  <th>p90</th>
                  <th>p99</th>
                  <th>Stddev</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>{result.requests.average.toFixed(0)}</td>
                  <td>{result.requests.min}</td>
                  <td>{result.requests.max}</td>
                  <td>{result.requests.p50}</td>
                  <td>{result.requests.p90}</td>
                  <td>{result.requests.p99}</td>
                  <td>{result.requests.stddev.toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Errors / status */}
          <div className="stress-card__status-row">
            {result["2xx"] != null && (
              <span className="stress-card__status stress-card__status--ok">
                2xx: {result["2xx"].toLocaleString()}
              </span>
            )}
            {result.non2xx > 0 && (
              <span className="stress-card__status stress-card__status--warn">
                non-2xx: {result.non2xx}
              </span>
            )}
            {result.errors > 0 && (
              <span className="stress-card__status stress-card__status--err">
                errors: {result.errors}
              </span>
            )}
            {result.timeouts > 0 && (
              <span className="stress-card__status stress-card__status--err">
                timeouts: {result.timeouts}
              </span>
            )}
          </div>

          <details className="stress-card__raw">
            <summary>Raw JSON</summary>
            <pre>{JSON.stringify(result, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
