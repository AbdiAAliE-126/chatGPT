import db from "../../../../db/db.config.js";
import { GoogleGenAI } from "@google/genai";

const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";

const geminiClient = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

/**
 * Ensure the conversations table exists on startup.
 */
export async function ensureSchema() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS conversations (
      id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
      role ENUM('user', 'assistant') NOT NULL,
      content TEXT NOT NULL,
      token_count INT UNSIGNED NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
}

export async function getRecentConversationRows(limit = 4) {
  const parsedLimit = Number.parseInt(limit, 10);
  const safeLimit =
    Number.isNaN(parsedLimit) || parsedLimit <= 0 ? 4 : parsedLimit;

  const [rows] = await db.query(
    `SELECT id, role, content, created_at FROM conversations ORDER BY id DESC LIMIT ?`,
    [safeLimit],
  );
  rows.reverse();
  return rows;
}

const generateAssistantResponse = async ({ history, question }) => {
  // Gemini expects history as an array of Content objects, not a string.
  const formattedHistory = history.map((row) => ({
    role: row.role === "assistant" ? "model" : "user",
    parts: [{ text: row.content }],
  }));

  // Create a chat with the Gemini model using the formatted history.
  const chat = geminiClient.chats.create({
    model: GEMINI_MODEL,
    config: {
      systemInstruction: `You are a tech-only assistant. Reject all non-technical queries politely but firmly. Only respond to software, hardware, IT, and programming questions.`,
    },
    maxOutputTokens: 1024,
    history: formattedHistory,
  });

  const response = await chat.sendMessage({ message: question });
  return {
    text: response.text,
    totalTokens:
      response.usageMetadata?.totalTokenCount ?? response.totalTokens ?? 0,
  };
};

const getMessageById = async (messageId) => {
  const [rows] = await db.execute(
    `SELECT id, role, content, token_count, created_at FROM conversations WHERE id = ? LIMIT 1`,
    [messageId],
  );

  if (!rows[0]) return null;
  return {
    id: rows[0].id,
    role: rows[0].role,
    content: rows[0].content,
    tokenCount: Number(rows[0].token_count) || 0,
    createdAt: rows[0].created_at,
  };
};

async function createConversationService(question) {
  if (typeof question !== "string" || question.trim().length === 0) {
    const error = new Error("question is required");
    error.status = 400;
    throw error;
  }

  const trimmedQuestion = question.trim();

  // Fetch the last 4 conversation rows for context
  const history = await getRecentConversationRows(4);

  // Insert the user's question into the database
  const [userQuestionRow] = await db.execute(
    "INSERT INTO conversations (content, role) VALUES (?, ?)",
    [trimmedQuestion, "user"],
  );

  const { text, totalTokens } = await generateAssistantResponse({
    history,
    question: trimmedQuestion,
  });

  const [createAssistantMessageResult] = await db.execute(
    "INSERT INTO conversations (content, role, token_count) VALUES (?, ?, ?)",
    [text, "assistant", totalTokens],
  );

  const userConversation = await getMessageById(userQuestionRow.insertId);
  const assistantConversation = await getMessageById(
    createAssistantMessageResult.insertId,
  );

  return {
    userConversation,
    assistantConversation,
  };
}

async function deleteConversationMessageService(messageId) {
  const parsedId = Number.parseInt(messageId, 10);
  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    const error = new Error("valid message id is required");
    error.status = 400;
    throw error;
  }

  const [result] = await db.execute(
    `DELETE FROM conversations WHERE id = ?`,
    [parsedId],
  );

  if (result.affectedRows === 0) {
    const error = new Error("message not found");
    error.status = 404;
    throw error;
  }

  return { id: parsedId };
}

export { createConversationService, deleteConversationMessageService };
