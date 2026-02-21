import { Router } from "express";
import autocannon from "autocannon";

const router = Router();

const PORT = process.env.PORT || 3000;

router.post("/run", async (req, res) => {
  try {
    const {
      path,
      connections = 50,
      duration = 20,
      method = "GET",
    } = req.body as {
      path: string;
      connections?: number;
      duration?: number;
      method?: string;
    };

    if (!path) {
      res.status(400).json({ error: "Missing 'path' in request body" });
      return;
    }

    // Cap values to prevent abuse
    const safeConnections = Math.min(Math.max(connections, 1), 200);
    const safeDuration = Math.min(Math.max(duration, 1), 60);

    const url = `http://localhost:${PORT}${path}`;

    const result = await autocannon({
      url,
      connections: safeConnections,
      duration: safeDuration,
      method: method as any,
    });

    // Return a curated subset of autocannon results
    res.json({
      url: result.url,
      connections: result.connections,
      duration: result.duration,
      requests: {
        total: result.requests.total,
        average: result.requests.average,
        mean: result.requests.mean,
        stddev: result.requests.stddev,
        min: result.requests.min,
        max: result.requests.max,
        p50: result.requests.p50,
        p90: result.requests.p90,
        p99: result.requests.p99,
        sent: result.requests.sent,
      },
      latency: {
        average: result.latency.average,
        mean: result.latency.mean,
        stddev: result.latency.stddev,
        min: result.latency.min,
        max: result.latency.max,
        p50: result.latency.p50,
        p90: result.latency.p90,
        p99: result.latency.p99,
      },
      throughput: {
        total: result.throughput.total,
        average: result.throughput.average,
        mean: result.throughput.mean,
        min: result.throughput.min,
        max: result.throughput.max,
        p50: result.throughput.p50,
        p90: result.throughput.p90,
        p99: result.throughput.p99,
      },
      errors: result.errors,
      timeouts: result.timeouts,
      mismatches: result.mismatches,
      non2xx: result.non2xx,
      "2xx": (result as any)["2xx"] ?? null,
      "1xx": (result as any)["1xx"] ?? null,
      "3xx": (result as any)["3xx"] ?? null,
      "4xx": (result as any)["4xx"] ?? null,
      "5xx": (result as any)["5xx"] ?? null,
    });
  } catch (e) {
    console.error("Stress test failed:", e);
    res.status(500).json({ error: "Stress test failed" });
  }
});

export default router;
