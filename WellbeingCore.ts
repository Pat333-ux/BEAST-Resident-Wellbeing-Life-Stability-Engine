
export type WellbeingDomain =
  | "housing"
  | "food"
  | "utilities"
  | "income"
  | "employment"
  | "transportation"
  | "childcare"
  | "education"
  | "healthcare_access"
  | "family_continuity"
  | "personal_development";

export type GoalStatus =
  | "not_started"
  | "in_progress"
  | "achieved"
  | "paused"
  | "withdrawn";

export type ConsentStatus =
  | "granted"
  | "revoked"
  | "expired";

export type PriorityLevel =
  | "resident_defined"
  | "time_sensitive"
  | "urgent";

export interface ResidentGoal {
  id: string;
  residentId: string;
  domain: WellbeingDomain;
  title: string;
  description?: string;
  status: GoalStatus;
  priority: PriorityLevel;
  targetDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HouseholdStabilityNeed {
  id: string;
  householdId: string;
  domain: WellbeingDomain;
  description: string;
  residentReported: boolean;
  requiresFollowUp: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceConsent {
  id: string;
  residentId: string;
  providerId: string;
  purpose: string;
  status: ConsentStatus;
  grantedAt?: string;
  expiresAt?: string;
  revokedAt?: string;
}

export interface WellbeingProgressIndicator {
  domain: WellbeingDomain;
  status: "not_assessed" | "needs_support" | "improving" | "stable";
  residentComment?: string;
  lastReviewedAt: string;
}

export interface ResidentWellbeingProfile {
  residentId: string;
  goals: ResidentGoal[];
  stabilityNeeds: HouseholdStabilityNeed[];
  progress: WellbeingProgressIndicator[];
  updatedAt: string;
}

export function isConsentActive(
  consent: ServiceConsent,
  at: Date = new Date()
): boolean {
  if (consent.status !== "granted" || !consent.grantedAt) {
    return false;
  }

  const grantedAt = Date.parse(consent.grantedAt);

  if (!Number.isFinite(grantedAt) || grantedAt > at.getTime()) {
    return false;
  }

  if (!consent.expiresAt) {
    return true;
  }

  const expiresAt = Date.parse(consent.expiresAt);

  return Number.isFinite(expiresAt) && expiresAt > at.getTime();
}

export function createEmptyWellbeingProfile(
  residentId: string
): ResidentWellbeingProfile {
  if (!residentId.trim()) {
    throw new Error("A resident ID is required.");
  }

  return {
    residentId,
    goals: [],
    stabilityNeeds: [],
    progress: [],
    updatedAt: new Date().toISOString()
  };
}
