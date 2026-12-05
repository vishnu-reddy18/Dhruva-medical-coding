import express from "express";
import cors from "cors";

import adminRoutes from "./modules/admin/admin.routes";
import userRoutes from "./modules/users/user.routes";
import authRoutes from "./modules/auth/auth.routes";
import dashboardRoutes from "./modules/dashboard/dashboard.routes";
import materialsRoutes from "./modules/materials/materials.routes";
import resourceLinksRoutes from "./modules/resource-links/resource-links.routes";

const app = express();

/* ============================================================
   ALLOWED FRONTEND ORIGINS
   ============================================================

   Local development:
   - Vite may run on port 5173 or 5174

   Production:
   - FRONTEND_URL will contain the Cloudflare Pages URL
   - Later it can be changed to the final custom domain

   ============================================================ */

const productionFrontendUrl = process.env.FRONTEND_URL;

const allowedOrigins: string[] = [
  "http://localhost:5173",
  "http://localhost:5174",

  ...(productionFrontendUrl ? [productionFrontendUrl] : []),
];

/* ============================================================
   CORS
   ============================================================ */

app.use(
  cors({
    origin: (origin, callback) => {
      /*
       * Requests without an Origin header can occur for:
       * - Server-to-server requests
       * - Health checks
       * - Some development tools
       */

      if (!origin) {
        return callback(null, true);
      }

      /*
       * Allow only explicitly configured frontend origins.
       */

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      /*
       * Reject unknown frontend origins.
       */

      return callback(new Error("Not allowed by CORS"));
    },

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: ["Content-Type", "Authorization"],

    credentials: true,
  }),
);

/* ============================================================
   JSON BODY PARSER
   ============================================================ */

app.use(express.json());

/* ============================================================
   ROOT
   ============================================================ */

app.get("/", (_req, res) => {
  res.send("🚀 Secure Access Portal API Running");
});

/* ============================================================
   HEALTH CHECK
   ============================================================ */

app.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "Server is healthy",
  });
});

/* ============================================================
   API ROUTES
   ============================================================ */

app.use("/api/v1/admin", adminRoutes);

app.use("/api/v1/users", userRoutes);

app.use("/api/v1/auth", authRoutes);

app.use("/api/v1/dashboard", dashboardRoutes);

app.use("/api/v1/materials", materialsRoutes);

/* ============================================================
   RESOURCE LINKS
   ============================================================

   Standalone links/resources.

   These are NOT associated with CourseMaterial.

   ============================================================ */

app.use("/api/v1/resource-links", resourceLinksRoutes);

/* ============================================================
   EXPORT
   ============================================================ */

export default app;
