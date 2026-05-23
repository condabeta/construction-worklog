import { Router } from "express";
import { prisma } from "../prisma";

export const workTypesRouter = Router();

workTypesRouter.get("/", async (_req, res) => {
  const types = await prisma.workType.findMany({ orderBy: { name: "asc" } });
  res.json(types);
});
