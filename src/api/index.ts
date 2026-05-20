import express from "express";

import bot from "./bot";

const router = express.Router();

router.get("/health", (_, res) => {
  res.json({ status: "ok", service: "nerosdk" });
});

router.use("/bot", bot);

export default router;
