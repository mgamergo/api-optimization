export interface StressTest {
  /** Display name for the test */
  test_name: string;
  /** Short description of what this test demonstrates */
  description: string;
  /** The backend route path to stress test (e.g. "/get/indexed?score=950") */
  target_path: string;
  /** HTTP method to use */
  method?: "GET" | "POST" | "PUT" | "DELETE";
  /** Number of concurrent connections */
  connections: number;
  /** Duration of the test in seconds */
  duration: number;
  /** Optional tag/category for grouping */
  tag?: string;
}

/**
 * ─── ADD NEW STRESS TESTS HERE ─────────────────────────────────────────
 * Append a new object and the UI will pick it up automatically.
 * The backend will run autocannon against `target_path` with the
 * specified connections & duration.
 * ───────────────────────────────────────────────────────────────────────
 */
export const stressTests: StressTest[] = [
  {
    test_name: "Indexed Field (score > 950)",
    description:
      "Stress tests the indexed endpoint — should handle high concurrency efficiently thanks to the B-tree index.",
    target_path: "/get/indexed?score=950",
    connections: 50,
    duration: 20,
    tag: "Indexing",
  },
  {
    test_name: "Non-Indexed Field (score_un_indexed > 950)",
    description:
      "Stress tests the non-indexed endpoint — full table scans under load reveal the cost of missing indexes.",
    target_path: "/get/unindexed?score_un_indexed=950",
    connections: 50,
    duration: 20,
    tag: "Indexing",
  },
];
