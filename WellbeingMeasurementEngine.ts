
import {
  WellbeingDomain,
  WellbeingProgressIndicator
} from "../domain/WellbeingCore.js";

export interface WellbeingReview {
  residentId: string;
  indicators: WellbeingProgressIndicator[];
  reviewedAt: string;
}

export interface DomainProgressSummary {
  domain: WellbeingDomain;
  status: WellbeingProgressIndicator["status"];
  lastReviewedAt: string;
  residentComment?: string;
}

export class WellbeingMeasurementEngine {
  createReview(
    residentId: string,
    indicators: WellbeingProgressIndicator[]
  ): WellbeingReview {
    if (!residentId.trim()) {
      throw new Error("A resident ID is required.");
    }

    const reviewedAt = new Date().toISOString();

    return {
      residentId,
      indicators: indicators.map((indicator) => ({
        ...indicator,
        lastReviewedAt: reviewedAt
      })),
      reviewedAt
    };
  }

  summarizeByDomain(
    indicators: WellbeingProgressIndicator[]
  ): DomainProgressSummary[] {
    const latestByDomain = new Map<
      WellbeingDomain,
      WellbeingProgressIndicator
    >();

    for (const indicator of indicators) {
      const current = latestByDomain.get(indicator.domain);

      if (!current) {
        latestByDomain.set(indicator.domain, indicator);
        continue;
      }

      const currentTime = Date.parse(current.lastReviewedAt);
      const candidateTime = Date.parse(indicator.lastReviewedAt);

      if (
        Number.isFinite(candidateTime) &&
        (!Number.isFinite(currentTime) || candidateTime > currentTime)
      ) {
        latestByDomain.set(indicator.domain, indicator);
      }
    }

    return Array.from(latestByDomain.values()).map((indicator) => ({
      domain: indicator.domain,
      status: indicator.status,
      lastReviewedAt: indicator.lastReviewedAt,
      residentComment: indicator.residentComment
    }));
  }

  getDomainsNeedingReview(
    indicators: WellbeingProgressIndicator[],
    olderThan: Date
  ): WellbeingDomain[] {
    const latest = this.summarizeByDomain(indicators);

    return latest
      .filter((indicator) => {
        const reviewedAt = Date.parse(indicator.lastReviewedAt);

        return (
          !Number.isFinite(reviewedAt) ||
          reviewedAt < olderThan.getTime()
        );
      })
      .map((indicator) => indicator.domain);
  }

  getProgressForDomain(
    indicators: WellbeingProgressIndicator[],
    domain: WellbeingDomain
  ): WellbeingProgressIndicator | undefined {
    return this.summarizeByDomain(indicators).find(
      (indicator) => indicator.domain === domain
    );
  }
}
