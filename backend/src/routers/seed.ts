import { Router } from "express";
import prisma from "../lib/prisma";

const router = Router();

const TARGET_COUNT = 500000;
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

    if (currentCount >= TARGET_COUNT) {
      return res.json({
        message: "Already at or above 10k records",
        currentCount,
      });
    }

    const remaining = TARGET_COUNT - currentCount;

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

export default router;
