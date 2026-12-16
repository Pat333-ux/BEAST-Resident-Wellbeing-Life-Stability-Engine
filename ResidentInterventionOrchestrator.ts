
import {
  CrisisPreventionAssessment,
  CrisisSignal
} from "./CrisisPreventionEngine.js";

import {
  HouseholdStabilityPlan
} from "./HouseholdStabilityEngine.js";

import {
  AdvancementPathway
} from "./PersonalAdvancementEngine.js";

export type RecommendedActionType =
  | "human_crisis_review"
  | "household_follow_up"
  | "advancement_support"
  | "routine_check_in";

export interface RecommendedResidentAction {
  id: string;
  residentId: string;
  type: RecommendedActionType;
  description: string;
  reason: string;
  requiresHumanReview: boolean;
  createdAt: string;
}

export interface ResidentInterventionInput {
  residentId: string;
  stabilityPlan?: HouseholdStabilityPlan;
  crisisAssessment?: CrisisPreventionAssessment;
  advancementPathways?: AdvancementPathway[];
}

export interface ResidentInterventionOverview {
  residentId: string;
  actions: RecommendedResidentAction[];
  humanReviewRequired: boolean;
  generatedAt: string;
}

export class ResidentInterventionOrchestrator {
  createOverview(
    input: ResidentInterventionInput
  ): ResidentInterventionOverview {
    if (!input.residentId.trim()) {
      throw new Error("A resident ID is required.");
    }

    const actions: RecommendedResidentAction[] = [];
    const now = new Date().toISOString();

    if (
      input.crisisAssessment?.residentId === input.residentId &&
      input.crisisAssessment.requiresHumanReview
    ) {
      actions.push(
        this.createAction(
          input.residentId,
          "human_crisis_review",
          "Review reported circumstances requiring human attention.",
          "One or more crisis signals are awaiting review.",
          true,
          now
        )
      );
    }

    if (
      input.stabilityPlan?.followUpRequired &&
      input.stabilityPlan.needs.some(
        (need) => need.requiresFollowUp
      )
    ) {
      actions.push(
        this.createAction(
          input.residentId,
          "household_follow_up",
          "Review household needs marked for follow-up.",
          "The household stability plan contains follow-up needs.",
          true,
          now
        )
      );
    }

    const activePathways = (
      input.advancementPathways ?? []
    ).filter(
      (pathway) =>
        pathway.residentId === input.residentId &&
        pathway.status === "in_progress"
    );

    if (activePathways.length > 0) {
      actions.push(
        this.createAction(
          input.residentId,
          "advancement_support",
          "Check whether the resident wants assistance with an active advancement pathway.",
          `${activePathways.length} advancement pathway(s) are in progress.`,
          false,
          now
        )
      );
    }

    if (actions.length === 0) {
      actions.push(
        this.createAction(
          input.residentId,
          "routine_check_in",
          "Offer the resident an optional wellbeing check-in.",
          "No pending coordination actions were identified.",
          false,
          now
        )
      );
    }

    return {
      residentId: input.residentId,
      actions,
      humanReviewRequired: actions.some(
        (action) => action.requiresHumanReview
      ),
      generatedAt: now
    };
  }

  private createAction(
    residentId: string,
    type: RecommendedActionType,
    description: string,
    reason: string,
    requiresHumanReview: boolean,
    createdAt: string
  ): RecommendedResidentAction {
    return {
      id: crypto.randomUUID(),
      residentId,
      type,
      description,
      reason,
      requiresHumanReview,
      createdAt
    };
  }
}
