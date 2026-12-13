import { randomUUID } from "node:crypto";
import { HumanMessage } from "@langchain/core/messages";
import { getChatGraph } from "../services/chatGraph.service.js";
import {
  deductCredits,
  ensureSufficientCredits,
} from "../utils/deductCredits.js";

const CHAT_CREDITS = 5;

export const chatWithAI = async (req, res) => {
  try {
    const { message, threadId } = req.body;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Message is required.",
      });
    }

    if (message.length > 10000) {
      return res.status(400).json({
        success: false,
        message: "Message cannot exceed 10000 characters.",
      });
    }

    if (
      threadId !== undefined &&
      (
        typeof threadId !== "string" ||
        threadId.length < 1 ||
        threadId.length > 100
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid threadId.",
      });
    }

    const conversationId = threadId || randomUUID();

    // Isolate conversation memory by authenticated user.
    const scopedThreadId = `${req.user._id}:${conversationId}`;

    try {
      await ensureSufficientCredits({
        userId: req.user._id,
        credits: CHAT_CREDITS,
      });
    } catch (creditError) {
      return res.status(402).json({
        success: false,
        message:
          creditError.message === "Insufficient credits"
            ? "Insufficient credits. Please buy more credits to continue."
            : creditError.message,
      });
    }

    const graph = await getChatGraph();

    const result = await graph.invoke(
      {
        messages: [
          new HumanMessage(message.trim()),
        ],
      },
      {
        configurable: {
          thread_id: scopedThreadId,
        },
      }
    );

    const creditResult = await deductCredits({
      userId: req.user._id,
      credits: CHAT_CREDITS,
    });
    const lastMessage = result.messages.at(-1);

    return res.status(200).json({
      success: true,
      data: {
        threadId: conversationId,
        reply: lastMessage.content,
        credits: creditResult.remainingCredits,
      },
    });
  } catch (error) {
    console.error("Normal chat error:", error);

    if (error.message === "Insufficient credits") {
      return res.status(402).json({
        success: false,
        message: "Insufficient credits. Please buy more credits to continue.",
      });
    }

    return res.status(502).json({
      success: false,
      message: "Unable to generate an AI response.",
    });
  }
};