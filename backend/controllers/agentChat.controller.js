import mongoose from "mongoose";

import {
  runAgentGraph,
  resumeAgentGraph,
} from "../services/agentGraph.service.js";

import Agent from "../models/agent.model.js";
import {
  deductCredits,
  ensureSufficientCredits,
} from "../utils/deductCredits.js";

const AGENT_CHAT_CREDITS = 10;
const AGENT_APPROVAL_CREDITS = 15;

const getScopedThreadId = ({ userId, agentId, threadId }) =>
  [userId.toString(), agentId.toString(), threadId].join(":");

const validateThreadId = (threadId) =>
  typeof threadId === "string" &&
  threadId.trim().length >= 1 &&
  threadId.length <= 100;

const getAuthenticatedUserId = (req) =>
  req.user?._id?.toString();

const formatError = (error) => {
  console.error("Agent controller error:", error.message);
};

export const chatWithAgent = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { agentId, message, threadId } = req.body;

    if (!mongoose.isValidObjectId(agentId)) {
      return res.status(400).json({
        success: false,
        message: "A valid agentId is required.",
      });
    }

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

    if (threadId !== undefined && !validateThreadId(threadId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid threadId.",
      });
    }

    const agent = await Agent.findOne({
      _id: agentId,
      userId,
      isActive: true,
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Active agent not found.",
      });
    }

    try {
      await ensureSufficientCredits({
        userId,
        credits: AGENT_CHAT_CREDITS,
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

    const conversationId =
      threadId || new mongoose.Types.ObjectId().toString();

    const scopedThreadId = getScopedThreadId({
      userId,
      agentId: agent._id,
      threadId: conversationId,
    });

    const result = await runAgentGraph({
      agent,
      message: message.trim(),
      threadId: scopedThreadId,
      userId,
    });

    if (result.interrupted) {
      return res.status(202).json({
        success: true,
        data: {
          agentId: agent._id,
          agentName: agent.name,
          threadId: conversationId,
          requiresApproval: true,
          interrupts: result.interrupts,
        },
      });
    }
    const creditResult = await deductCredits({
      userId,
      credits: AGENT_CHAT_CREDITS,
    });
    return res.status(200).json({
      success: true,
      data: {
        agentId: agent._id,
        agentName: agent.name,
        threadId: conversationId,
        requiresApproval: false,
        reply: result.reply,
        model: result.model,
        credits: creditResult.remainingCredits,
      },
    });
  } catch (error) {
    formatError(error);

    if (error.message === "Insufficient credits") {
      return res.status(402).json({
        success: false,
        message: "Insufficient credits. Please buy more credits to continue.",
      });
    }

    return res.status(502).json({
      success: false,
      message: "Unable to generate an AI response. Please try again.",
    });
  }
};

export const approveEmail = async (req, res) => {
  try {
    const userId = getAuthenticatedUserId(req);

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
    }

    const { agentId, threadId, approved } = req.body;

    if (!mongoose.isValidObjectId(agentId)) {
      return res.status(400).json({
        success: false,
        message: "A valid agentId is required.",
      });
    }

    if (!validateThreadId(threadId)) {
      return res.status(400).json({
        success: false,
        message: "A valid threadId is required.",
      });
    }

    if (typeof approved !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "approved must be a boolean.",
      });
    }

    const agent = await Agent.findOne({
      _id: agentId,
      userId,
      isActive: true,
    });

    if (!agent) {
      return res.status(404).json({
        success: false,
        message: "Active agent not found.",
      });
    }

    if (approved) {
      try {
        await ensureSufficientCredits({
          userId,
          credits: AGENT_APPROVAL_CREDITS,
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
    }

    const scopedThreadId = getScopedThreadId({
      userId,
      agentId: agent._id,
      threadId,
    });

    const result = await resumeAgentGraph({
      agent,
      threadId: scopedThreadId,
      userId,
      approved,
    });

    if (result.interrupted) {
      return res.status(202).json({
        success: true,
        data: {
          agentId: agent._id,
          threadId,
          requiresApproval: true,
          interrupts: result.interrupts,
        },
      });
    }
    const creditResult = approved
      ? await deductCredits({
          userId,
          credits: AGENT_APPROVAL_CREDITS,
        })
      : null;
    return res.status(200).json({
      success: true,
      data: {
        agentId: agent._id,
        threadId,
        requiresApproval: false,
        reply: result.reply,
        model: result.model,
        ...(creditResult ? { credits: creditResult.remainingCredits } : {}),
      },
    });
  } catch (error) {
    formatError(error);

    if (error.message === "Insufficient credits") {
      return res.status(402).json({
        success: false,
        message: "Insufficient credits. Please buy more credits to continue.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to process email approval.",
    });
  }
};