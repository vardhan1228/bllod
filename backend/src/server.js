require("dotenv").config();

const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const donorsRouter = require("./routes/donors");
const createRequestsRouter = require("./routes/requests");
const authRouter = require("./routes/auth");
const { setupWebSockets, findMatchingDonorIds, notifyDonors } = require("./ws");

const app = express();

const corsOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",").map((o) => o.trim())
  : ["http://localhost:5173"];

app.use(helmet());
app.use(cors({ origin: corsOrigins, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/api/auth", authRouter);
app.use("/api/donors", donorsRouter);
app.use(
  "/api/requests",
  createRequestsRouter(async (request) => {
    const donorIds = await findMatchingDonorIds(request.blood_group, request.city || null);
    if (donorIds.length > 0) {
      notifyDonors(donorIds, {
        type: "blood_request_alert",
        request_id: request.id,
        blood_group: request.blood_group,
        hospital: request.hospital,
        city: request.city,
        urgency: request.urgency || "urgent",
        notes: request.notes,
      });
    }
  })
);

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const server = http.createServer(app);
setupWebSockets(server);

const PORT = Number(process.env.PORT || 8000);
server.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`);
});
