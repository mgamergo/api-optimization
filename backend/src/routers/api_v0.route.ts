import { Router } from "express";
import prisma from "../lib/prisma";
import { performance } from "node:perf_hooks";

const router = Router();

const TARGET_COUNT = 1000000;
const BATCH_SIZE = 1000;

// Fetch TARGET_COUNT records without pagination
router.get("/all", async (req, res) => {
    try {
        const start = performance.now();

        const records = await prisma.record.findMany({
            take: TARGET_COUNT
        });

        const end = performance.now();

        res.json({
            type: "all",
            count: records.length,
            durationMs: end-start,
        })

    } catch(e) {
        res.status(500).json({ error: "Failed to fetch all records" });
    }
})

// Fetch Paginated records with BATCH_SIZE amount in each page
router.get('/paginated', async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const skip = (page-1)*BATCH_SIZE;
        
        const start = performance.now();

        const records = await prisma.record.findMany({
            skip,
            take: BATCH_SIZE,
            orderBy: {
                createdAt: "desc"
            }
        })

        const end = performance.now();

        res.json({
            type: "paginated",
            page,
            limit: BATCH_SIZE,
            count: records.length,
            durationMs: end-start
        })
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch all records" });
    }
})

// Query the DB on field without index to demonstrate worst-case performance
router.get('/unindexed', async (req, res) => {
    try {
        const start = performance.now();

        const records = await prisma.record.findMany({
            where: {
                score_un_indexed: { gt: 950 } // Score is an un-indexed field, so this will require a full table scan
            }
        })

        const end = performance.now();

        res.json({
            type: "unindexed",
            count: records.length,
            durationMs: end-start
        })
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch all records" });
    }
})

// Query the DB on indexed field to demonstrate best-case performance
router.get('/indexed', async (req, res) => {
    try {
        const start = performance.now();

        const records = await prisma.record.findMany({
            where: {
                score: { gt: 950 } // Score is an indexed field, so this should be fast
            }
        })

        const end = performance.now();

        res.json({
            type: "indexed",
            count: records.length,
            durationMs: end-start
        })
    } catch (e) {
        res.status(500).json({ error: "Failed to fetch all records" });
    }
})

export default router;