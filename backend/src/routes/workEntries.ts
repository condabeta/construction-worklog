import { Router } from "express";
import { prisma } from "../prisma";

export const workEntriesRouter = Router();

function parseDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

function validatePayload(body: any): { ok: true; data: { date: Date; workTypeId: number; volume: number; executor: string } } | { ok: false; error: string } {
  const date = parseDate(body?.date);
  if (!date) return { ok: false, error: "date is required (YYYY-MM-DD)" };

  const workTypeId = Number(body?.workTypeId);
  if (!Number.isInteger(workTypeId) || workTypeId <= 0) {
    return { ok: false, error: "workTypeId must be a positive integer" };
  }

  const volume = Number(body?.volume);
  if (!Number.isFinite(volume) || volume <= 0) {
    return { ok: false, error: "volume must be a positive number" };
  }

  const executor = typeof body?.executor === "string" ? body.executor.trim() : "";
  if (!executor) return { ok: false, error: "executor is required" };

  return { ok: true, data: { date, workTypeId, volume, executor } };
}

workEntriesRouter.get("/", async (req, res) => {
  const { from, to, sort } = req.query;
  const where: any = {};

  const fromDate = parseDate(from);
  const toDate = parseDate(to);
  if (fromDate || toDate) {
    where.date = {};
    if (fromDate) where.date.gte = fromDate;
    if (toDate) {
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      where.date.lte = end;
    }
  }

  const orderDir = sort === "asc" ? "asc" : "desc";

  const entries = await prisma.workEntry.findMany({
    where,
    include: { workType: true },
    orderBy: { date: orderDir },
  });
  res.json(entries);
});

workEntriesRouter.post("/", async (req, res) => {
  const result = validatePayload(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });

  const workType = await prisma.workType.findUnique({ where: { id: result.data.workTypeId } });
  if (!workType) return res.status(400).json({ error: "workTypeId does not exist" });

  const created = await prisma.workEntry.create({
    data: result.data,
    include: { workType: true },
  });
  res.status(201).json(created);
});

workEntriesRouter.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "invalid id" });

  const result = validatePayload(req.body);
  if (!result.ok) return res.status(400).json({ error: result.error });

  const workType = await prisma.workType.findUnique({ where: { id: result.data.workTypeId } });
  if (!workType) return res.status(400).json({ error: "workTypeId does not exist" });

  try {
    const updated = await prisma.workEntry.update({
      where: { id },
      data: result.data,
      include: { workType: true },
    });
    res.json(updated);
  } catch {
    res.status(404).json({ error: "entry not found" });
  }
});

workEntriesRouter.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return res.status(400).json({ error: "invalid id" });
  try {
    await prisma.workEntry.delete({ where: { id } });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: "entry not found" });
  }
});
