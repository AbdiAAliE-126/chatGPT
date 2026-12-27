import { Router } from "express";
import {
  createConversation,
  deleteConversationMessage,
  getConversation,
} from "./controller/chat.controller.js";

const chatRouter = Router();

chatRouter.get("/conversations", getConversation);
chatRouter.post("/conversations", createConversation);
chatRouter.delete("/conversations/:id", deleteConversationMessage);

export default chatRouter;
