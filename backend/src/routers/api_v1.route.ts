import { Router } from "express";
import prisma from "../lib/prisma";
import { performance } from "node:perf_hooks";

const router = Router();

router.get("/indexed/by-value", async (req, res) => {
  try {
    const start = performance.now();

    const test_Indexed = await prisma.test_indexed.findMany({
      where: { value: { gte: 40 } },
    });

    const end = performance.now();
    const duration = Math.round((end - start) * 100) / 100;

    res.json({
      type: "indexed-by-value",
      count: test_Indexed.length,
      durationMs: duration,
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch indexed records by value" });
  }
});

router.get("/non-indexed/by-value", async (req, res) => {
  try {
    const start = performance.now();

    const test_NonIndexed = await prisma.test_unindexed.findMany({
      where: { value: { gte: 40 } },
    });

    const end = performance.now();
    const duration = Math.round((end - start) * 100) / 100;

    res.json({
      type: "non-indexed-by-value",
      count: test_NonIndexed.length,
      durationMs: duration,
    });
  } catch (e) {
    res
      .status(500)
      .json({ error: "Failed to fetch non-indexed records by value" });
  }
});

// With and without Multi Column Index endpoints
router.get("/indexed/by-value-and-active", async (req, res) => {
  try {
    const start = performance.now();

    const test_Indexed = await prisma.test_indexed.findMany({
      select: {
        id: true,
        value: true,
      },
      where: {
        value: { gte: 40 },
        isActive: true,
      },
      take: 50,
    });

    const end = performance.now();
    const duration = Math.round((end - start) * 100) / 100;

    res.json({
      type: "indexed-by-value-and-active",
      count: test_Indexed.length,
      durationMs: duration,
    });
  } catch (e) {
    res
      .status(500)
      .json({ error: "Failed to fetch indexed records by value and active" });
  }
});

router.get("/non-indexed/by-value-and-active", async (req, res) => {
  try {
    const start = performance.now();

    const test_NonIndexed = await prisma.test_unindexed.findMany({
      select: {
        id: true,
        value: true,
      },
      where: {
        value: { gte: 40 },
        isActive: true,
      },
      take: 50,
    });

    const end = performance.now();
    const duration = Math.round((end - start) * 100) / 100;

    res.json({
      type: "non-indexed-by-value-and-active",
      count: test_NonIndexed.length,
      durationMs: duration,
    });
  } catch (e) {
    res.status(500).json({
      error: "Failed to fetch non-indexed records by value and active",
    });
  }
});

export default router;
