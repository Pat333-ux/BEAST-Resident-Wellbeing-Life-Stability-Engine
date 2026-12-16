
export type CrisisSignalCategory =
  | "housing_instability"
  | "utility_disconnection"
  | "income_disruption"
  | "food_insecurity"
  | "caregiving_disruption"
  | "transportation_barrier"
  | "other";

export type CrisisSignalSeverity =
  | "informational"
  | "time_sensitive"
  | "urgent";

export type ReviewStatus =
  | "pending"
  | "reviewed"
  | "resolved"
  | "dismissed";

export interface CrisisSignal {
  id: string;
  residentId: string;
  category: CrisisSignalCategory;
  severity: CrisisSignalSeverity;
  description: string;
  reportedAt: string;
  reviewStatus: ReviewStatus;
  residentReported: boolean;
}

export interface CrisisReview {
  signalId: string;
  status: ReviewStatus;
  reviewerId: string;
  reviewNotes?: string;
  reviewedAt: string;
}

export interface CrisisPreventionAssessment {
  residentId: string;
  signals: CrisisSignal[];
  requiresHumanReview: boolean;
  urgentSignalsPresent: boolean;
  assessedAt: string;
}

export class CrisisPreventionEngine {
  assess(
    residentId: string,
    signals: CrisisSignal[]
  ): CrisisPreventionAssessment {
    if (!residentId.trim()) {
      throw new Error("A resident ID is required.");
    }

    const residentSignals = signals.filter(
      (signal) => signal.residentId === residentId
    );

    const urgentSignalsPresent = residentSignals.some(
      (signal) =>
        signal.severity === "urgent" &&
        signal.reviewStatus === "pending"
    );

    return {
      residentId,
      signals: residentSignals,
      requiresHumanReview: residentSignals.some(
        (signal) => signal.reviewStatus === "pending"
      ),
      urgentSignalsPresent,
      assessedAt: new Date().toISOString()
    };
  }

  recordReview(
    signal: CrisisSignal,
    review: CrisisReview
  ): CrisisSignal {
    if (review.signalId !== signal.id) {
      throw new Error("Review does not match the crisis signal.");
    }

    if (!review.reviewerId.trim()) {
      throw new Error("A reviewer ID is required.");
    }

    if (review.status === "pending") {
      throw new Error("A completed review cannot remain pending.");
    }

    return {
      ...signal,
      reviewStatus: review.status
    };
  }

  getPendingReviews(signals: CrisisSignal[]): CrisisSignal[] {
    return signals.filter(
      (signal) => signal.reviewStatus === "pending"
    );
  }
}
