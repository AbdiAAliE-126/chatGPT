import { Router } from "express";
import chatRouter from "./chat/chat.routes.js";

const mainRouter = Router();

mainRouter.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "ok",
  });
});

//api/chat/*
mainRouter.use("/chat", chatRouter);

export default mainRouter;