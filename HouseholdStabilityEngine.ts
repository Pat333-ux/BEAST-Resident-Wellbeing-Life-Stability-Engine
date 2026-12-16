
import {
  HouseholdStabilityNeed,
  ResidentGoal,
  WellbeingDomain
} from "../domain/WellbeingCore.js";

export interface HouseholdStabilityPlan {
  householdId: string;
  needs: HouseholdStabilityNeed[];
  goals: ResidentGoal[];
  identifiedDomains: WellbeingDomain[];
  followUpRequired: boolean;
  generatedAt: string;
}

export interface StabilityPlanInput {
  householdId: string;
  needs: HouseholdStabilityNeed[];
  goals: ResidentGoal[];
}

export class HouseholdStabilityEngine {
  createPlan(input: StabilityPlanInput): HouseholdStabilityPlan {
    if (!input.householdId.trim()) {
      throw new Error("A household ID is required.");
    }

    for (const need of input.needs) {
      if (need.householdId !== input.householdId) {
        throw new Error(
          "Every stability need must belong to the requested household."
        );
      }
    }

    const identifiedDomains = Array.from(
      new Set([
        ...input.needs.map((need) => need.domain),
        ...input.goals.map((goal) => goal.domain)
      ])
    );

    return {
      householdId: input.householdId,
      needs: [...input.needs],
      goals: [...input.goals],
      identifiedDomains,
      followUpRequired: input.needs.some(
        (need) => need.requiresFollowUp
      ),
      generatedAt: new Date().toISOString()
    };
  }

  getNeedsRequiringFollowUp(
    needs: HouseholdStabilityNeed[]
  ): HouseholdStabilityNeed[] {
    return needs.filter((need) => need.requiresFollowUp);
  }

  getGoalsByDomain(
    goals: ResidentGoal[],
    domain: WellbeingDomain
  ): ResidentGoal[] {
    return goals.filter((goal) => goal.domain === domain);
  }
}
