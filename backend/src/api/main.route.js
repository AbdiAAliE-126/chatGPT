import { Router } from "express";
import chatRouter from "./chat/chat.routes.js";

const mainRouter = Router();
//api/chat/*
mainRouter.use("/chat", chatRouter);

export default mainRouter;