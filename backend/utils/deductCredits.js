
import User from "../models/user.model.js";

/**
 * Verify that the user exists and has at least `credits` available before running costly AI work.
 */
export const ensureSufficientCredits = async ({ userId, credits }) => {
  if (!userId) {
    throw new Error("User ID is required");
  }

  if (!Number.isInteger(credits) || credits <= 0) {
    throw new Error("Credits must be a positive integer");
  }

  const user = await User.findById(userId).select("credits");

  if (!user) {
    throw new Error("User not found");
  }

  if (user.credits < credits) {
    throw new Error("Insufficient credits");
  }

  return user.credits;
};

export const deductCredits = async ({ userId, credits }) => {
  if (!userId) {
    throw new Error("User ID is required");
  }

  if (!Number.isInteger(credits) || credits <= 0) {
    throw new Error("Credits must be a positive integer");
  }

  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      credits: { $gte: credits },
    },
    {
      $inc: {
        credits: -credits,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    const existingUser = await User.exists({ _id: userId });

    if (!existingUser) {
      throw new Error("User not found");
    }

    throw new Error("Insufficient credits");
  }

  return {
    success: true,
    creditsDeducted: credits,
    remainingCredits: user.credits,
  };
};
