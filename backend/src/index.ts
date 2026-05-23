import express from "express";
import cors from "cors";
import { workEntriesRouter } from "./routes/workEntries";
import { workTypesRouter } from "./routes/workTypes";

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/work-types", workTypesRouter);
app.use("/api/work-entries", workEntriesRouter);

app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "internal server error" });
});

app.listen(PORT, () => {
  console.log(`Backend listening on port ${PORT}`);
});
