import {
  createConversationService,
  deleteConversationMessageService,
  getRecentConversationRows,
} from "../service/chat.service.js";

async function createConversation(req, res, next) {
  try {
    const { question } = req.body ?? {};

    const result = await createConversationService(question);
    return res.status(200).json({
      success: true,
      message: "conversation posted successfully ",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getConversation(req, res, next) {
  try {
    const result = await getRecentConversationRows(100);
    res.status(200).json({
      success: true,
      message: "conversation fetched successfully ",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteConversationMessage(req, res, next) {
  try {
    const result = await deleteConversationMessageService(req.params.id);
    res.status(200).json({
      success: true,
      message: "message deleted successfully",
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

export { createConversation, deleteConversationMessage, getConversation };
