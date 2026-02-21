import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

const TARGET_COUNT_RECORD = 500000;
const TARGET_COUNT_TEST_INDEXED = 10000;
const TARGET_COUNT_TEST_UNINDEXED = 10000;
const BATCH_SIZE = 1000;

function generateRandomRecord() {
  return {
    title: `Title ${Math.random().toString(36).substring(7)}`,
    description: `Description ${Math.random().toString(36).substring(7)}`,
    category: ["A", "B", "C", "D"][Math.floor(Math.random() * 4)],
    status: ["active", "inactive", "pending"][Math.floor(Math.random() * 3)],
    score: Math.floor(Math.random() * 1000),
    score_un_indexed: Math.floor(Math.random() * 1000),
    price: Math.random() * 1000,
    isActive: Math.random() > 0.5,
  };
}

router.post("/ensure-target", async (req, res) => {

  try {
    const currentCount = await prisma.record.count();

    if (currentCount >= TARGET_COUNT_RECORD) {
      return res.json({
        message: "Already at or above 10k records",
        currentCount,
      });
    }

    const remaining = TARGET_COUNT_RECORD - currentCount;

    let inserted = 0;

    while (inserted < remaining) {
      const batchSize = Math.min(BATCH_SIZE, remaining - inserted);

      const data = Array.from({ length: batchSize }, generateRandomRecord);

      await prisma.record.createMany({
        data,
        skipDuplicates: true,
      });

      inserted += batchSize;
    }

    const finalCount = await prisma.record.count();

    return res.json({
      message: "Seeding complete",
      previousCount: currentCount,
      inserted,
      finalCount,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

router.delete("/clear-all", async (req, res) => {
  try {
    await prisma.record.deleteMany({});
    return res.json({ message: "All records cleared" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

router.post("/populate-test-indexed", async (req, res) => {
  try {
    const data = Array.from({ length: TARGET_COUNT_TEST_INDEXED }, () => ({
      name: `Name ${Math.random().toString(36).substring(7)}`,
      value: Math.floor(Math.random() * 1000),
      isActive: Math.random() > 0.5,
    }));

    await prisma.test_indexed.createMany({
      data,
      skipDuplicates: true,
    });

    return res.json({ message: "Test indexed records populated" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

router.post("/populate-test-unindexed", async (req, res) => {
  try {
    const data = Array.from({ length: TARGET_COUNT_TEST_UNINDEXED }, () => ({
      name: `Name ${Math.random().toString(36).substring(7)}`,
      value: Math.floor(Math.random() * 1000),
      isActive: Math.random() > 0.5,
    }));

    await prisma.test_unindexed.createMany({
      data,
      skipDuplicates: true,
    });

    return res.json({ message: "Test unindexed records populated" });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "Internal Server Error",
    });
  }
});

export default router;
